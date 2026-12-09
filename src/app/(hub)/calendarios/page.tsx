'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useHub } from '@/components/hub';
import { Chips, Encabezado, HA, HButton, HLink, sx, useCopiar } from '@/components/ui';
import { MESES, nombreMes, resumenPiezas } from '@/lib/meses';
import { createClient } from '@/lib/supabase/client';
import type { CalendarioResumen, Marca } from '@/lib/types';
import { guardar } from '../../admin/actions';
import { linkCM } from '../../calendario/[id]/acciones';

type Item = CalendarioResumen & { marca: Marca };

/** Todos los calendarios de contenido, agrupados por mes, con el alta de uno nuevo para el equipo. */
export default function Calendarios() {
  const { marcas, perfil } = useHub();
  const editor = !!perfil && perfil.rol !== 'lector';
  const [cliente, setCliente] = useState('Todos');
  const [creando, setCreando] = useState(false);

  const todos: Item[] = marcas
    .flatMap((m) => (m.calendarios ?? []).map((c) => ({ ...c, marca: m })))
    .filter((c) => editor || c.publicado)
    .sort((a, b) => b.anio - a.anio || b.mes - a.mes || a.marca.nombre.localeCompare(b.marca.nombre));
  const conCal = [...new Set(todos.map((c) => c.marca.nombre))];
  const lista = todos.filter((c) => cliente === 'Todos' || c.marca.nombre === cliente);
  const meses = [...new Set(lista.map((c) => `${c.anio}-${c.mes}`))];

  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 80px; max-width: 1240px;')}>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px;')}>
        <div><Encabezado titulo="Calendarios" bajada="Las presentaciones mensuales de contenido de cada cliente, listas para mandar por link." ancho={52} /></div>
        {editor && !creando && (
          <HButton onClick={() => setCreando(true)} s="padding: 13px 22px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13.5px; font-weight: 500; cursor: pointer;" h="background: #E51E9B;">+ Nuevo calendario</HButton>
        )}
      </div>

      {editor && creando && <NuevoCalendario marcas={marcas} cerrar={() => setCreando(false)} />}

      {conCal.length > 1 && (
        <div style={sx('display: flex; flex-wrap: wrap; gap: 7px; margin-top: 34px; padding-bottom: 24px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
          <Chips list={['Todos', ...conCal]} active={cliente} set={setCliente} />
        </div>
      )}

      {meses.map((k) => {
        const [anio, mes] = k.split('-').map(Number);
        const delMes = lista.filter((c) => c.anio === anio && c.mes === mes);
        return (
          <div key={k} style={sx('margin-top: 40px;')}>
            <p style={sx('margin: 0 0 16px; font-size: 11.5px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>{nombreMes(mes).toUpperCase()} {anio}</p>
            <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px;')}>
              {delMes.map((c) => <Tarjeta key={c.id} c={c} editor={editor} />)}
            </div>
          </div>
        );
      })}

      {lista.length === 0 && (
        <p style={sx('margin: 40px 0 0; font-size: 14px; color: #A8A2AE;')}>{editor ? 'Todavía no hay calendarios. Creá el primero con “Nuevo calendario”.' : 'Todavía no hay calendarios publicados.'}</p>
      )}
    </section>
  );
}

function Tarjeta({ c, editor }: { c: Item; editor: boolean }) {
  const { copiado, copiar } = useCopiar();
  const link = `/calendario/${c.id}`;
  async function copiarCM() {
    const r = await linkCM(c.id);
    if (r.token) copiar(`${window.location.origin}${link}?cm=${r.token}`, `cm-${c.id}`);
    else alert(r.error ?? 'No se pudo generar el link.');
  }
  const [pendientes, setPendientes] = useState(c.calendario_comentarios?.filter((x) => !x.resuelto).length ?? 0);
  return (
    <div style={sx('position: relative; display: flex; flex-direction: column; gap: 18px; padding: 22px; border-radius: 22px; background: #1D1825; color: #FFF6F2;')}>
      <span style={sx('position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background-image: radial-gradient(60% 60% at 100% 0%, rgba(122,43,255,.4), rgba(122,43,255,0) 70%);')} />
      <span style={sx('position: relative; display: flex; align-items: center; gap: 10px;')}>
        <span style={sx(`flex: none; width: 34px; height: 34px; border-radius: 100px; display: grid; place-items: center; font-size: 12px; font-weight: 600; color: #221F26; background: #FFFFFF ${c.marca.logo_url ? `center / 76% no-repeat url("${c.marca.logo_url}")` : ''};`)}>{c.marca.logo_url ? '' : c.marca.nombre.slice(0, 1)}</span>
        <span style={sx('flex: 1; min-width: 0; font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')}>{c.marca.nombre}</span>
        {!c.publicado && <span style={sx('padding: 3px 9px; border-radius: 100px; background: rgba(255,246,242,.12); font-size: 10.5px; font-weight: 600; letter-spacing: .08em; color: rgba(255,246,242,.7);')}>OCULTO</span>}
        {editor && pendientes > 0 && <BurbujaComentarios calId={c.id} cantidad={pendientes} onResuelto={() => setPendientes((n) => n - 1)} />}
      </span>
      <span style={sx('position: relative; display: flex; flex-direction: column; gap: 4px;')}>
        <span style={sx('font-size: 32px; line-height: 1.1; font-weight: 600; letter-spacing: -.035em; background: linear-gradient(100deg, #A27BFF, #E51E9B); -webkit-background-clip: text; background-clip: text; color: transparent; padding-right: .1em;')}>{nombreMes(c.mes)}</span>
        <span style={sx('font-size: 12.5px; color: #C9E265;')}>{resumenPiezas(c.calendario_piezas) || 'Sin piezas todavía'}</span>
      </span>
      <span style={sx('position: relative; display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto;')}>
        <HA href={link} s="display: inline-flex; align-items: center; justify-content: center; height: 38px; box-sizing: border-box; padding: 0 16px; line-height: 1; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 12.5px; font-weight: 500;" h="background: #C9E265; color: #221F26;">Ver ↗</HA>
        <HButton onClick={() => copiar(`${window.location.origin}${link}`, c.id)} title="Para el cliente: solo puede ver y comentar" s="display: inline-flex; align-items: center; justify-content: center; height: 38px; box-sizing: border-box; padding: 0 14px; line-height: 1; border: 1px solid rgba(255,246,242,.25); border-radius: 100px; background: transparent; color: #FFF6F2; font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="border-color: #FFF6F2;">{copiado === c.id ? '✓ Copiado' : editor ? 'Link cliente' : 'Copiar link'}</HButton>
        {editor && <HButton onClick={copiarCM} title="Para la CM: puede editar todo y ve los comentarios internos" s="display: inline-flex; align-items: center; justify-content: center; height: 38px; box-sizing: border-box; padding: 0 14px; line-height: 1; border: 1px solid rgba(255,246,242,.25); border-radius: 100px; background: transparent; color: #FFF6F2; font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="border-color: #FFF6F2;">{copiado === `cm-${c.id}` ? '✓ Copiado' : 'Link CM'}</HButton>}
        {editor && <HLink href={`/admin/calendarios/${c.id}`} s="display: inline-flex; align-items: center; justify-content: center; height: 38px; box-sizing: border-box; padding: 0 16px; line-height: 1; border: 1px solid rgba(255,246,242,.25); border-radius: 100px; color: #FFF6F2; font-size: 12.5px; font-weight: 500;" h="border-color: #C9E265; color: #C9E265;">Editar</HLink>}
      </span>
    </div>
  );
}

interface ComentarioVista { id: string; rol: string; nombre: string; texto: string; placa: number | null; creado: string; calendario_piezas: { titulo: string; tipo: string } | null }
const TIPO_LABEL: Record<string, string> = { carrusel: 'Carrusel', reel: 'Reel', historia: 'Historia', post: 'Posteo' };

function hace(iso: string) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 60) return `hace ${Math.max(1, min)} min`;
  if (min < 60 * 24) return `hace ${Math.round(min / 60)} h`;
  return new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
}

/** Burbuja con los comentarios sin resolver: al tocarla muestra una vista previa y se pueden marcar como resueltos. */
function BurbujaComentarios({ calId, cantidad, onResuelto }: { calId: string; cantidad: number; onResuelto: () => void }) {
  const [abierto, setAbierto] = useState(false);
  const [lista, setLista] = useState<ComentarioVista[] | null>(null);
  const [error, setError] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setAbierto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);

  async function abrir() {
    if (abierto) return setAbierto(false);
    setAbierto(true); setError('');
    const { data, error } = await createClient().from('calendario_comentarios')
      .select('id, rol, nombre, texto, placa, creado, calendario_piezas(titulo, tipo)')
      .eq('calendario_id', calId).eq('resuelto', false).order('creado', { ascending: false });
    if (error) return setError(error.message);
    setLista((data ?? []) as unknown as ComentarioVista[]);
  }
  async function resolver(id: string) {
    const r = await guardar('calendario_comentarios', { resuelto: true }, id);
    if (r.error) return setError(r.error);
    setLista((l) => l?.filter((x) => x.id !== id) ?? null);
    onResuelto();
  }

  return (
    <div ref={ref} style={sx('position: relative; flex: none; z-index: 20;')}>
      <HButton onClick={abrir} title={`${cantidad} ${cantidad === 1 ? 'comentario sin resolver' : 'comentarios sin resolver'}`} s={`display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 11px 0 9px; border: 0; border-radius: 100px 100px 100px 6px; background: ${abierto ? '#FF3FAE' : '#E51E9B'}; color: #FFFFFF; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; box-shadow: 0 8px 18px -8px rgba(229,30,155,.8);`} h="background: #FF3FAE;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
        {cantidad}
      </HButton>
      {abierto && (
        <div style={sx('position: absolute; top: calc(100% + 10px); right: -8px; width: min(360px, calc(100vw - 32px)); max-height: 420px; display: flex; flex-direction: column; border-radius: 18px; background: #FFFFFF; color: #221F26; border: 1px solid rgba(34,31,38,.1); box-shadow: 0 30px 60px -20px rgba(20,16,26,.55); animation: pop .15s ease; overflow: hidden;')}>
          <div style={sx('display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px 10px;')}>
            <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>SIN RESOLVER · {cantidad}</span>
            <HLink href={`/calendario/${calId}`} s="font-size: 12px; font-weight: 500; color: #5B10E8;" h="color: #E51E9B;">Ver en el calendario →</HLink>
          </div>
          <div style={sx('display: flex; flex-direction: column; gap: 8px; padding: 0 12px 12px; overflow-y: auto;')}>
            {!lista && !error && <span style={sx('padding: 18px 4px; font-size: 13px; color: #A8A2AE;')}>Cargando…</span>}
            {error && <span style={sx('padding: 8px 4px; font-size: 13px; color: #C8156F;')}>{error}</span>}
            {lista?.length === 0 && <span style={sx('padding: 18px 4px; font-size: 13px; color: #A8A2AE;')}>No quedan comentarios sin resolver.</span>}
            {lista?.map((x) => {
              const p = x.calendario_piezas;
              const pieza = p ? `${TIPO_LABEL[p.tipo] ?? p.tipo}${p.titulo ? ` · ${p.titulo}` : ''}` : '';
              return (
                <div key={x.id} style={sx('display: flex; gap: 10px; padding: 11px 12px; border-radius: 14px; background: #FBF8FF; border: 1px solid rgba(91,16,232,.1);')}>
                  <span style={sx('flex: none; width: 28px; height: 28px; border-radius: 100px; display: grid; place-items: center; background: #5B10E8; color: #FFF6F2; font-size: 11.5px; font-weight: 600;')}>{x.nombre.trim()[0]?.toUpperCase()}</span>
                  <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;')}>
                    <span style={sx('font-size: 11.5px; color: #A8A2AE;')}><strong style={sx('font-size: 12.5px; font-weight: 600; color: #221F26;')}>{x.nombre}</strong> · {hace(x.creado)}{x.rol === 'cm' ? ' · Interno' : ''}</span>
                    {pieza && <span style={sx('font-size: 11px; font-weight: 500; color: #5B10E8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')}>{pieza}{x.placa ? ` · ${p?.tipo === 'historia' ? 'Pantalla' : 'Placa'} ${x.placa}` : ''}</span>}
                    <span style={sx('font-size: 13px; line-height: 1.5; color: #3B3640; white-space: pre-line; overflow-wrap: anywhere;')}>{x.texto}</span>
                  </span>
                  <HButton onClick={() => resolver(x.id)} title="Marcar como resuelto" s="flex: none; align-self: flex-start; height: 28px; padding: 0 10px; border: 1px solid rgba(34,31,38,.12); border-radius: 100px; background: #FFFFFF; color: #3E9B5C; font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer;" h="border-color: #3E9B5C; background: #EEF6F0;">✓</HButton>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function NuevoCalendario({ marcas, cerrar }: { marcas: Marca[]; cerrar: () => void }) {
  const router = useRouter();
  const hoy = new Date();
  const proximo = hoy.getMonth() + 2 > 12 ? 1 : hoy.getMonth() + 2;
  const [cliente, setCliente] = useState(marcas[0]?.id ?? '');
  const [mes, setMes] = useState(proximo);
  const [anio, setAnio] = useState(proximo === 1 ? hoy.getFullYear() + 1 : hoy.getFullYear());
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const CAMPO = 'width: 100%; padding: 11px 14px; border: 1px solid rgba(34,31,38,.14); border-radius: 12px; background: #FFFFFF; font: inherit; font-size: 14px; color: #221F26;';
  const ETIQ = 'display: flex; flex-direction: column; gap: 6px; font-size: 11px; font-weight: 600; letter-spacing: .1em; color: #A8A2AE;';

  async function crear() {
    if (!cliente) return setError('Elegí un cliente.');
    const existe = marcas.find((m) => m.id === cliente)?.calendarios?.find((c) => c.mes === mes && c.anio === anio);
    if (existe) return router.push(`/admin/calendarios/${existe.id}`);
    setCargando(true); setError('');
    const r = await guardar('calendarios', { marca_id: cliente, mes, anio, titulo: 'Calendario de contenidos' });
    if (!r.id) { setCargando(false); return setError(r.error ?? 'No se pudo crear.'); }
    router.push(`/admin/calendarios/${r.id}`);
  }

  return (
    <div style={sx('margin-top: 30px; padding: 24px; border-radius: 22px; background: #FFFFFF; border: 1px solid rgba(91,16,232,.2); box-shadow: 0 24px 50px -36px rgba(34,31,38,.5); animation: up .2s ease;')}>
      <p style={sx('margin: 0 0 4px; font-size: 18px; font-weight: 600; letter-spacing: -.02em;')}>Nuevo calendario</p>
      <p style={sx('margin: 0 0 18px; font-size: 13px; color: #6E6873;')}>Después lo armás arrastrando las carpetas de los diseños, o pieza por pieza.</p>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px;')}>
        <label style={sx(ETIQ + ' flex: 1 1 240px;')}>CLIENTE
          <select value={cliente} onChange={(e) => setCliente(e.target.value)} style={sx(CAMPO)}>{marcas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}</select>
        </label>
        <label style={sx(ETIQ + ' flex: 0 1 170px;')}>MES
          <select value={mes} onChange={(e) => setMes(Number(e.target.value))} style={sx(CAMPO)}>{MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
        </label>
        <label style={sx(ETIQ + ' flex: 0 1 120px;')}>AÑO
          <select value={anio} onChange={(e) => setAnio(Number(e.target.value))} style={sx(CAMPO)}>{[hoy.getFullYear() - 1, hoy.getFullYear(), hoy.getFullYear() + 1].map((a) => <option key={a} value={a}>{a}</option>)}</select>
        </label>
        <HButton onClick={cargando ? undefined : crear} s={`padding: 12px 22px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13.5px; font-weight: 500; cursor: pointer; opacity: ${cargando ? '.6' : '1'};`} h="background: #E51E9B;">{cargando ? 'Creando…' : 'Crear y cargar piezas →'}</HButton>
        <button type="button" onClick={cerrar} style={sx('padding: 12px 8px; border: 0; background: transparent; font-size: 13px; color: #6E6873; cursor: pointer;')}>Cancelar</button>
      </div>
      {error && <p style={sx('margin: 12px 0 0; font-size: 13px; font-weight: 500; color: #C8156F;')}>{error}</p>}
    </div>
  );
}
