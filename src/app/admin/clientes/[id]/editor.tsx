'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { driveEmbed } from '@/components/drive';
import { HLink, sx } from '@/components/ui';
import type { Manual, Marca } from '@/lib/types';
import { borrar, guardar } from '../../actions';
import { PanelCalendarios } from '../../calendarios/panel';
import { ListaHijos, type Campo } from '../../hijos';
import { Aviso, Boton, Grilla, lineas, Panel, slug, Subir } from '../../ui';

const ORIGENES = ['Drive', 'Canva', 'Dropbox', 'Link'];
const TIPOS_LINK = ['fotos', 'identidad', 'comercial', 'graficos', 'templates', 'crudos', 'otros'];
const TIPO_LABEL: Record<string, string> = { fotos: 'Fotos y videos', identidad: 'Identidad / logos', comercial: 'Comercial / pauta', graficos: 'Gráficos', templates: 'Editable / template', crudos: 'Crudos', otros: 'Otros' };

/** Detecta el origen a partir del link pegado. */
function origenDe(url: string) {
  if (/drive\.google|docs\.google/.test(url)) return 'Drive';
  if (/canva\.(com|link)/.test(url)) return 'Canva';
  if (/dropbox\.com/.test(url)) return 'Dropbox';
  return 'Link';
}

export function EditorMarca({ marca, recursosIa }: { marca: Marca | null; recursosIa: { id: string; nombre: string }[] }) {
  const router = useRouter();
  const nueva = !marca;
  const [d, setD] = useState({
    id: marca?.id ?? '',
    nombre: marca?.nombre ?? '',
    iniciales: marca?.iniciales ?? '',
    sector: marca?.sector ?? '',
    estado: marca?.estado ?? 'Activa',
    desde: marca?.desde ?? '',
    responsable: marca?.responsable ?? '',
    descripcion: marca?.descripcion ?? '',
    colores: marca?.colores?.length ? [...marca.colores, '#E51E9B', '#C9E265'].slice(0, 3) : ['#5B10E8', '#E51E9B', '#C9E265'],
    logo_url: marca?.logo_url ?? null,
    banner_url: marca?.banner_url ?? null
  });
  const [conManual, setConManual] = useState(!!marca?.manual);
  const [manual, setManual] = useState<Manual>(marca?.manual ?? { tipo: 'pdf', titulo: '', formato: '', version: '', actualizado: '', url: '', incluye: [] });
  const [incluye, setIncluye] = useState((marca?.manual?.incluye ?? []).join('\n'));
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState({ texto: '', tipo: 'ok' as 'ok' | 'error' });
  const [slugTocado, setSlugTocado] = useState(!nueva);
  const set = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => setD((p) => ({ ...p, [k]: v }));
  const carpeta = `marcas/${d.id || 'nueva'}`;

  async function guardarDatos(e: React.FormEvent) {
    e.preventDefault();
    if (!d.id) return setMsg({ texto: 'Falta el identificador.', tipo: 'error' });
    setGuardando(true);
    const fila = {
      ...d,
      iniciales: d.iniciales || null, desde: d.desde || null, responsable: d.responsable || null,
      manual: conManual && manual.url ? {
        ...manual,
        titulo: manual.titulo || `Manual de marca ${d.nombre}`,
        etiqueta: manual.tipo === 'identidad' ? 'IDENTIDAD VISUAL' : undefined,
        cta: manual.tipo === 'identidad' ? 'Ver carpeta' : undefined,
        incluye: lineas(incluye)
      } : null
    };
    const r = await guardar('marcas', fila, marca?.id);
    setGuardando(false);
    if (r.error) return setMsg({ texto: r.error, tipo: 'error' });
    setMsg({ texto: '✓ Cambios guardados', tipo: 'ok' });
    if (nueva || d.id !== marca?.id) router.replace(`/admin/clientes/${d.id}`);
    router.refresh();
  }

  async function eliminar() {
    if (!marca || !confirm(`¿Borrar el cliente “${marca.nombre}” con todas sus carpetas, referencias y piezas? No se puede deshacer.`)) return;
    const r = await borrar('marcas', marca.id);
    if (r.error) return setMsg({ texto: r.error, tipo: 'error' });
    router.replace('/admin/clientes');
    router.refresh();
  }

  return (
    <>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;')}>
        <div>
          <HLink href="/admin/clientes" s="font-size: 12px; font-weight: 500; color: #A8A2AE;" h="color: #5B10E8;">← Clientes</HLink>
          <h1 style={sx('margin: 8px 0 0; font-size: 36px; font-weight: 600; letter-spacing: -.03em;')}>{nueva ? 'Nuevo cliente' : d.nombre || 'Cliente'}</h1>
        </div>
        {!nueva && <HLink href={`/clientes/${marca.id}`} s="font-size: 13px; font-weight: 500; color: #5B10E8;" h="color: #E51E9B;">Ver en el hub ↗</HLink>}
      </div>

      <form onSubmit={guardarDatos}>
        <Panel titulo="DATOS DEL CLIENTE">
          <Grilla>
            <label>Nombre<input required value={d.nombre} onChange={(e) => { set('nombre', e.target.value); if (!slugTocado) set('id', slug(e.target.value)); }} /></label>
            <label>Identificador
              <input required pattern="[a-z0-9-]+" value={d.id} onChange={(e) => { setSlugTocado(true); set('id', slug(e.target.value)); }} />
              <span className="ayuda">Va en la dirección: /clientes/{d.id || '…'}</span>
            </label>
            <label>Sector<input value={d.sector} onChange={(e) => set('sector', e.target.value)} placeholder="Medicina estética" /></label>
            <label>Estado
              <select value={d.estado} onChange={(e) => set('estado', e.target.value as Marca['estado'])}>
                <option>Activa</option><option>Onboarding</option><option>En pausa</option>
              </select>
            </label>
            <label>Cliente desde<input value={d.desde} onChange={(e) => set('desde', e.target.value)} placeholder="2024" /></label>
            <label>Responsable<input value={d.responsable} onChange={(e) => set('responsable', e.target.value)} placeholder="Nombre" /></label>
            <label>Iniciales<input value={d.iniciales} maxLength={3} onChange={(e) => set('iniciales', e.target.value.toUpperCase())} /><span className="ayuda">Se muestran si no hay logo</span></label>
            <div style={sx('display: flex; flex-direction: column; gap: 6px;')}>
              <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .1em; color: #6E6873;')}>PALETA</span>
              <div style={sx('display: flex; gap: 8px;')}>
                {d.colores.map((c, i) => (
                  <input key={i} type="color" value={c} title={c} onChange={(e) => set('colores', d.colores.map((x, k) => (k === i ? e.target.value.toUpperCase() : x)))} />
                ))}
              </div>
            </div>
          </Grilla>
          <div style={sx('margin-top: 16px;')}>
            <label>Descripción<textarea rows={3} value={d.descripcion} onChange={(e) => set('descripcion', e.target.value)} /></label>
          </div>
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-top: 16px;')}>
            <Subir etiqueta="Logo" valor={d.logo_url} onChange={(v) => set('logo_url', v)} carpeta={carpeta} acepta="image/*" ayuda="Cuadrado, fondo blanco o transparente." />
            <Subir etiqueta="Banner / portada" valor={d.banner_url} onChange={(v) => set('banner_url', v)} carpeta={carpeta} acepta="image/*" ayuda="Horizontal, 1600 × 500 aprox. Si no hay, se usa un degradado con la paleta." />
          </div>
        </Panel>

        <Panel titulo="MANUAL DE MARCA" ayuda="Subí el PDF del manual o, si la identidad está en una carpeta de Drive, pegá el link." acciones={
          <label style={sx('flex-direction: row; align-items: center; gap: 8px; cursor: pointer;')}>
            <input type="checkbox" checked={conManual} onChange={(e) => setConManual(e.target.checked)} /> Tiene manual
          </label>
        }>
          {conManual && (
            <>
              <Grilla>
                <label>Tipo
                  <select value={manual.tipo ?? 'pdf'} onChange={(e) => setManual({ ...manual, tipo: e.target.value as Manual['tipo'] })}>
                    <option value="pdf">Manual (PDF o link)</option>
                    <option value="identidad">Carpeta de identidad en Drive</option>
                  </select>
                </label>
                <label>Título<input value={manual.titulo} onChange={(e) => setManual({ ...manual, titulo: e.target.value })} placeholder={`Manual de marca ${d.nombre}`} /></label>
                <label>Formato<input value={manual.formato ?? ''} onChange={(e) => setManual({ ...manual, formato: e.target.value })} placeholder="PDF · 12 páginas" /></label>
                <label>Versión<input value={manual.version ?? ''} onChange={(e) => setManual({ ...manual, version: e.target.value })} placeholder="v1" /></label>
                <label>Actualizado<input value={manual.actualizado ?? ''} onChange={(e) => setManual({ ...manual, actualizado: e.target.value })} placeholder="30 sep 2026" /></label>
              </Grilla>
              <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-top: 16px;')}>
                {manual.tipo !== 'identidad' && (
                  <Subir etiqueta="Archivo PDF" vista="archivo" valor={manual.url && !/^https?:\/\/(drive|docs)\.google/.test(manual.url) ? manual.url : null} onChange={(v) => setManual({ ...manual, url: v ?? '' })} carpeta={carpeta} acepta="application/pdf" ayuda="Hasta 50 MB." />
                )}
                <label>{manual.tipo === 'identidad' ? 'Link de la carpeta' : 'O link (Drive, Dropbox…)'}
                  <input type="url" value={manual.url} onChange={(e) => setManual({ ...manual, url: e.target.value })} placeholder="https://drive.google.com/drive/folders/…" />
                  {manual.url && <span className="ayuda">{driveEmbed(manual.url) ? '✓ Se va a poder ver dentro del hub' : 'Se abre en una pestaña nueva'}</span>}
                </label>
              </div>
              {manual.tipo !== 'identidad' && (
                <div style={sx('margin-top: 16px;')}>
                  <label>Qué incluye<textarea rows={5} value={incluye} onChange={(e) => setIncluye(e.target.value)} placeholder={'Logo y versiones\nPaleta de colores\nTipografías'} /><span className="ayuda">Un ítem por línea</span></label>
                </div>
              )}
            </>
          )}
        </Panel>

        <div style={sx('position: sticky; bottom: 16px; z-index: 10; display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 22px; padding: 14px 18px; background: rgba(255,255,255,.96); backdrop-filter: blur(8px); border: 1px solid rgba(34,31,38,.1); border-radius: 18px; box-shadow: 0 20px 40px -28px rgba(34,31,38,.5);')}>
          <Boton type="submit" cargando={guardando}>{nueva ? 'Crear cliente' : 'Guardar cambios'}</Boton>
          <Aviso texto={msg.texto} tipo={msg.tipo} />
          <span style={sx('flex: 1;')} />
          {!nueva && <Boton peligro onClick={eliminar}>Borrar cliente</Boton>}
        </div>
      </form>

      {nueva ? (
        <p style={sx('margin: 26px 4px 0; font-size: 13.5px; color: #A8A2AE;')}>Después de crear el cliente vas a poder cargar sus carpetas de Drive, IAs, referencias y piezas.</p>
      ) : (
        <Hijos marca={marca} recursosIa={recursosIa} />
      )}
    </>
  );
}

function Hijos({ marca, recursosIa }: { marca: Marca; recursosIa: { id: string; nombre: string }[] }) {
  const carpeta = `marcas/${marca.id}`;
  const camposLink: Campo[] = [
    { name: 'titulo', label: 'Título', tipo: 'text', requerido: true },
    { name: 'url', label: 'Link', tipo: 'url', requerido: true, ayuda: 'Carpeta de Drive, diseño de Canva, Dropbox…' },
    { name: 'tipo', label: 'Tipo', tipo: 'select', opciones: TIPOS_LINK, ayuda: '“templates” va a la sección Editables' },
    { name: 'origen', label: 'Origen', tipo: 'select', opciones: ORIGENES },
    { name: 'detalle', label: 'Detalle', tipo: 'text', ancho: true },
    { name: 'contenido', label: 'Qué contiene', tipo: 'lines', ayuda: 'Opcional. Un ítem por línea: se muestra al pasar el mouse sobre la carpeta.' }
  ];
  const camposIa: Campo[] = [
    { name: 'nombre', label: 'Herramienta', tipo: 'text', requerido: true },
    { name: 'recurso_id', label: 'Recurso del hub', tipo: 'select', opciones: ['', ...recursosIa.map((r) => r.id)], ayuda: 'Para usar su logo y link' },
    { name: 'uso', label: 'Para qué', tipo: 'text' },
    { name: 'detalle', label: 'Detalle', tipo: 'text' },
    { name: 'url', label: 'Link (opcional)', tipo: 'url' }
  ];
  const camposRef: Campo[] = [
    { name: 'titulo', label: 'Título', tipo: 'text', requerido: true },
    { name: 'tipo', label: 'Tipo', tipo: 'select', opciones: ['Moodboard', 'Aprobada', 'Campaña', 'Estilo'] },
    { name: 'url', label: 'Link', tipo: 'url', requerido: true, ancho: true },
    { name: 'imagen_url', label: 'Imagen de portada', tipo: 'imagen', carpeta, ancho: true }
  ];
  const camposPieza: Campo[] = [
    { name: 'titulo', label: 'Título', tipo: 'text', requerido: true },
    { name: 'canal', label: 'Canal', tipo: 'select', opciones: ['Orgánico', 'Pauta'] },
    { name: 'formato', label: 'Formato', tipo: 'select', opciones: ['Feed', 'Historia', 'Reel', '1:1', 'Story', 'Video'], ayuda: 'Orgánico: Feed, Historia, Reel · Pauta: 1:1, Story, Video' },
    { name: 'fecha', label: 'Fecha', tipo: 'text', ayuda: 'Ej: Sep 2026' },
    { name: 'url', label: 'Link', tipo: 'url', requerido: true, ancho: true },
    { name: 'imagen_url', label: 'Imagen', tipo: 'imagen', carpeta, ancho: true }
  ];
  const conRecurso = (f: Record<string, unknown>) => ({ ...f, recurso_id: f.recurso_id || null, url: f.url || null });

  return (
    <>
      <Panel titulo="CARPETAS Y EDITABLES" ayuda="Pegá el link de cada carpeta de Drive. En el hub se abren dentro de la página, sin salir. Para que se vea el contenido, la carpeta tiene que estar compartida con el equipo o con “cualquier persona con el enlace”.">
        <ListaHijos tabla="marca_links" marcaId={marca.id} filas={marca.marca_links} campos={camposLink} nuevo="Agregar carpeta o link"
          vacio={{ titulo: '', url: '', tipo: 'fotos', origen: 'Drive', detalle: '', contenido: [] }}
          alCambiar={(f, campo) => (campo === 'url' && typeof f.url === 'string' && f.url ? { ...f, origen: origenDe(f.url), tipo: origenDe(f.url) === 'Canva' ? 'templates' : f.tipo } : f)}
          resumen={(f) => ({ titulo: String(f.titulo), sub: `${TIPO_LABEL[String(f.tipo)] ?? f.tipo} · ${f.origen}${f.detalle ? ' · ' + f.detalle : ''}`, url: String(f.url) })} />
      </Panel>
      <Panel titulo="IAS QUE USAMOS">
        <ListaHijos tabla="marca_ia" marcaId={marca.id} filas={marca.marca_ia} campos={camposIa} nuevo="Agregar herramienta"
          vacio={{ nombre: '', recurso_id: '', uso: '', detalle: '', url: '' }} alCambiar={conRecurso}
          resumen={(f) => ({ titulo: String(f.nombre), sub: [f.uso, f.detalle].filter(Boolean).join(' · ') })} />
      </Panel>
      <Panel titulo="REFERENCIAS" ayuda="Moodboards, piezas aprobadas y estilos de referencia.">
        <ListaHijos tabla="marca_referencias" marcaId={marca.id} filas={marca.marca_referencias} campos={camposRef} nuevo="Agregar referencia"
          vacio={{ titulo: '', tipo: 'Moodboard', url: '', imagen_url: null }}
          resumen={(f) => ({ titulo: String(f.titulo), sub: String(f.tipo), url: String(f.url) })} />
      </Panel>
      <Panel titulo="PIEZAS" ayuda="Piezas publicadas, separadas por canal y formato.">
        <ListaHijos tabla="marca_piezas" marcaId={marca.id} filas={marca.marca_piezas} campos={camposPieza} nuevo="Agregar pieza"
          vacio={{ titulo: '', canal: 'Orgánico', formato: 'Feed', fecha: '', url: '', imagen_url: null }}
          resumen={(f) => ({ titulo: String(f.titulo), sub: [f.canal, f.formato, f.fecha].filter(Boolean).join(' · '), url: String(f.url) })} />
      </Panel>
      <PanelCalendarios marca={marca} />
    </>
  );
}

