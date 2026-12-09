'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { HButton, HLink, sx, useCopiar } from '@/components/ui';
import { MESES, nombreMes, resumenPiezas } from '@/lib/meses';
import type { Calendario, CalendarioPieza } from '@/lib/types';
import { borrar, guardar, ordenar } from '../../actions';
import { Aviso, Boton, BTN_MINI, Grilla, Panel, Subir, SubirVarias } from '../../ui';

const TIPOS: [CalendarioPieza['tipo'], string][] = [['carrusel', 'Carrusel'], ['reel', 'Reel'], ['historia', 'Historias'], ['post', 'Posteo']];
const RATIO: Record<string, string> = { carrusel: '4 / 5', post: '4 / 5', reel: '9 / 16', historia: '9 / 16' };

export function EditorCalendario({ cal, marca, piezas: iniciales }: { cal: Calendario; marca: { id: string; nombre: string }; piezas: CalendarioPieza[] }) {
  const router = useRouter();
  const { copiado, copiar } = useCopiar();
  const [d, setD] = useState({ mes: cal.mes, anio: cal.anio, nota: cal.nota ?? '', publicado: cal.publicado, vista: cal.vista ?? 'fila' });
  const [piezas, setPiezas] = useState(iniciales);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [msg, setMsg] = useState({ texto: '', tipo: 'ok' as 'ok' | 'error' });
  const [guardando, setGuardando] = useState(false);
  const link = `/calendario/${cal.id}`;
  const hoy = new Date().getFullYear();

  async function guardarDatos() {
    setGuardando(true);
    const r = await guardar('calendarios', { mes: d.mes, anio: d.anio, nota: d.nota.trim() || null, publicado: d.publicado, vista: d.vista }, cal.id);
    setGuardando(false);
    setMsg(r.error ? { texto: r.error, tipo: 'error' } : { texto: '✓ Guardado', tipo: 'ok' });
    router.refresh();
  }

  async function agregar(tipo: CalendarioPieza['tipo']) {
    const r = await guardar('calendario_piezas', { calendario_id: cal.id, tipo, titulo: '', copy: '', imagenes: [], orden: piezas.length });
    if (!r.id) return setMsg({ texto: r.error ?? 'No se pudo agregar.', tipo: 'error' });
    setPiezas([...piezas, { id: r.id, calendario_id: cal.id, tipo, titulo: '', copy: '', fecha: null, imagenes: [], video_url: null, orden: piezas.length }]);
    setAbierta(r.id);
  }

  async function mover(i: number, delta: number) {
    const j = i + delta;
    if (j < 0 || j >= piezas.length) return;
    const n = [...piezas];
    [n[i], n[j]] = [n[j], n[i]];
    setPiezas(n);
    const r = await ordenar('calendario_piezas', n.map((p) => p.id));
    if (r.error) setMsg({ texto: r.error, tipo: 'error' });
  }

  async function eliminarCalendario() {
    if (!confirm(`¿Borrar el calendario de ${nombreMes(cal.mes)} ${cal.anio} con todas sus piezas?`)) return;
    const r = await borrar('calendarios', cal.id);
    if (r.error) return setMsg({ texto: r.error, tipo: 'error' });
    router.replace('/admin/calendarios');
    router.refresh();
  }

  return (
    <>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px;')}>
        <div>
          <HLink href="/admin/calendarios" s="font-size: 12px; font-weight: 500; color: #A8A2AE;" h="color: #5B10E8;">← Calendarios · {marca.nombre}</HLink>
          <h1 style={sx('margin: 8px 0 0; font-size: 36px; font-weight: 600; letter-spacing: -.03em;')}>{nombreMes(d.mes)} {d.anio}</h1>
          <p style={sx('margin: 6px 0 0; font-size: 13.5px; color: #6E6873;')}>{resumenPiezas(piezas) || 'Sin piezas todavía'}</p>
        </div>
        <span style={sx('display: flex; flex-wrap: wrap; gap: 8px;')}>
          <HButton onClick={() => copiar(`${window.location.origin}${link}`, 'link')} s="padding: 11px 18px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; font-size: 13px; font-weight: 500; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">{copiado === 'link' ? '✓ Link copiado' : 'Copiar link para el cliente'}</HButton>
          <a href={link} target="_blank" rel="noopener noreferrer" style={sx('padding: 11px 18px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13px; font-weight: 500;')}>Ver presentación ↗</a>
        </span>
      </div>

      <Panel titulo="DATOS DEL CALENDARIO">
        <Grilla min={180}>
          <label>Mes<select value={d.mes} onChange={(e) => setD({ ...d, mes: Number(e.target.value) })}>{MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></label>
          <label>Año<select value={d.anio} onChange={(e) => setD({ ...d, anio: Number(e.target.value) })}>{[hoy - 1, hoy, hoy + 1].map((a) => <option key={a} value={a}>{a}</option>)}</select></label>
          <label>Diseño de la presentación<select value={d.vista} onChange={(e) => setD({ ...d, vista: e.target.value as 'fila' | 'instagram' })}><option value="fila">Piezas en fila</option><option value="instagram">Feed de Instagram</option></select></label>
          <label style={sx('flex-direction: row; align-items: center; gap: 8px; align-self: end; padding-bottom: 10px; cursor: pointer;')}>
            <input type="checkbox" checked={d.publicado} onChange={(e) => setD({ ...d, publicado: e.target.checked })} /> Visible por link
          </label>
        </Grilla>
        <div style={sx('margin-top: 14px;')}>
          <label>Mensaje para el cliente (opcional)<textarea rows={2} value={d.nota} onChange={(e) => setD({ ...d, nota: e.target.value })} placeholder="Estas son las piezas que preparamos para este mes…" /><span className="ayuda">Aparece en la portada. Si lo dejás vacío se usa un texto por defecto.</span></label>
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px;')}>
          <Boton onClick={guardarDatos} cargando={guardando}>Guardar</Boton>
          <Aviso texto={msg.texto} tipo={msg.tipo} />
          <span style={sx('flex: 1;')} />
          <Boton peligro onClick={eliminarCalendario}>Borrar calendario</Boton>
        </div>
      </Panel>

      <Panel titulo="PIEZAS DEL MES" ayuda="En la presentación se agrupan por tipo (carruseles, posteos, reels, historias), en este orden.">
        <div style={sx('display: flex; flex-direction: column; gap: 10px;')}>
          {piezas.map((p, i) => (
            <PiezaEditor key={p.id} p={p} calId={cal.id} abierta={abierta === p.id} abrir={() => setAbierta(abierta === p.id ? null : p.id)}
              subir={() => mover(i, -1)} bajar={() => mover(i, 1)} primera={i === 0} ultima={i === piezas.length - 1}
              cambio={(np) => setPiezas(piezas.map((x) => (x.id === np.id ? np : x)))}
              quitar={() => setPiezas(piezas.filter((x) => x.id !== p.id))} />
          ))}
          {piezas.length === 0 && <p style={sx('margin: 0; font-size: 13px; color: #A8A2AE;')}>Todavía no hay piezas.</p>}
          <div style={sx('display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px;')}>
            {TIPOS.map(([t, label]) => <Boton key={t} secundario onClick={() => agregar(t)}>+ {label}</Boton>)}
          </div>
        </div>
      </Panel>
    </>
  );
}

function PiezaEditor({ p, calId, abierta, abrir, subir, bajar, primera, ultima, cambio, quitar }: {
  p: CalendarioPieza; calId: string; abierta: boolean; abrir: () => void; subir: () => void; bajar: () => void; primera: boolean; ultima: boolean;
  cambio: (p: CalendarioPieza) => void; quitar: () => void;
}) {
  const [f, setF] = useState(p);
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState({ texto: '', tipo: 'ok' as 'ok' | 'error' });
  const tipoLabel = TIPOS.find(([t]) => t === f.tipo)?.[1] ?? f.tipo;

  async function enviar() {
    setGuardando(true);
    const datos = { tipo: f.tipo, titulo: f.titulo.trim(), copy: f.copy, fecha: f.fecha?.trim() || null, imagenes: f.imagenes, video_url: f.video_url || null };
    const r = await guardar('calendario_piezas', datos, p.id);
    setGuardando(false);
    if (r.error) return setMsg({ texto: r.error, tipo: 'error' });
    setMsg({ texto: '✓ Guardado', tipo: 'ok' });
    cambio(f);
  }
  async function eliminar() {
    if (!confirm(`¿Borrar esta pieza (${tipoLabel}${f.titulo ? `: ${f.titulo}` : ''})?`)) return;
    const r = await borrar('calendario_piezas', p.id);
    if (r.error) return setMsg({ texto: r.error, tipo: 'error' });
    quitar();
  }

  return (
    <div style={sx(`border: 1px solid ${abierta ? 'rgba(91,16,232,.35)' : 'rgba(34,31,38,.09)'}; border-radius: 16px; background: ${abierta ? 'rgba(91,16,232,.02)' : '#FFFFFF'};`)}>
      <div style={sx('display: flex; align-items: center; gap: 12px; padding: 12px 14px;')}>
        <span style={sx('display: flex; flex-direction: column; gap: 2px;')}>
          <button type="button" onClick={subir} style={sx(BTN_MINI + ' width: 24px; height: 20px; font-size: 9px; border-radius: 6px;' + (primera ? ' opacity: .3;' : ''))} title="Subir">▲</button>
          <button type="button" onClick={bajar} style={sx(BTN_MINI + ' width: 24px; height: 20px; font-size: 9px; border-radius: 6px;' + (ultima ? ' opacity: .3;' : ''))} title="Bajar">▼</button>
        </span>
        <span style={sx(`flex: 0 0 40px; aspect-ratio: ${RATIO[f.tipo]}; border-radius: 6px; border: 1px solid rgba(34,31,38,.1); background: ${f.imagenes[0] ? `#FFFFFF center / cover no-repeat url("${f.imagenes[0]}")` : 'rgba(91,16,232,.07)'};`)} />
        <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px;')}>
          <span style={sx('font-size: 10px; font-weight: 600; letter-spacing: .12em; color: #5B10E8;')}>{tipoLabel.toUpperCase()} · {f.imagenes.length} {f.imagenes.length === 1 ? 'imagen' : 'imágenes'}{f.video_url ? ' · video' : ''}</span>
          <span style={sx('font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')}>{f.titulo || 'Sin título'}</span>
        </span>
        <HButton onClick={abrir} s={BTN_MINI + ' width: auto; padding: 0 12px;'} h="border-color: #5B10E8; color: #5B10E8;">{abierta ? 'Cerrar' : 'Editar'}</HButton>
        <HButton onClick={eliminar} s={BTN_MINI} h="border-color: #E51E9B; color: #E51E9B;" title="Borrar">✕</HButton>
      </div>
      {abierta && (
        <div style={sx('display: flex; flex-direction: column; gap: 14px; padding: 4px 16px 18px; animation: up .2s ease;')}>
          <Grilla min={200}>
            <label>Tipo<select value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value as CalendarioPieza['tipo'] })}>{TIPOS.map(([t, l]) => <option key={t} value={t}>{l}</option>)}</select></label>
            <label style={sx('grid-column: span 2;')}>Título<input value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="La idea de la pieza, en una línea" /></label>
            <label>Fecha (opcional)<input value={f.fecha ?? ''} onChange={(e) => setF({ ...f, fecha: e.target.value })} placeholder="Ej: lun 8" /></label>
          </Grilla>
          <SubirVarias etiqueta={f.tipo === 'reel' ? 'Portada y fotogramas' : 'Placas / imágenes'} valor={f.imagenes} onChange={(imagenes) => setF({ ...f, imagenes })} carpeta={`calendarios/${calId}`} ratio={RATIO[f.tipo]} />
          {f.tipo === 'reel' && <Subir etiqueta="Video del reel (opcional)" vista="archivo" valor={f.video_url} onChange={(v) => setF({ ...f, video_url: v })} carpeta={`calendarios/${calId}`} acepta="video/*" ayuda="Si hay video, se muestra en lugar de las imágenes. La primera imagen queda de portada." />}
          {f.tipo !== 'historia' && (
            <label>Copy<textarea rows={8} value={f.copy} onChange={(e) => setF({ ...f, copy: e.target.value })} placeholder="El texto de la publicación, con sus hashtags" /></label>
          )}
          <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 10px;')}>
            <Boton onClick={enviar} cargando={guardando}>Guardar pieza</Boton>
            <Aviso texto={msg.texto} tipo={msg.tipo} />
          </div>
        </div>
      )}
    </div>
  );
}
