'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { HButton, sx } from '@/components/ui';
import type { CalendarioCompleto, CalendarioPieza } from '@/lib/types';
import { ordenarPiezas } from './acciones';
import { useAcceso } from './edicion';
import type { Lightbox } from './presentacion';

// Vista previa del perfil de Instagram con las publicaciones del mes (sin historias).
// Se puede arrastrar cada publicación a otro lugar para probar combinaciones; el equipo y la CM
// pueden guardar el orden, el cliente solo lo prueba.

interface Arrastre { id: string; x: number; y: number; activo: boolean; tactil: boolean; timer?: ReturnType<typeof setTimeout> }

export function VistaFeed({ cal, abrir }: { cal: CalendarioCompleto; abrir: (lb: Lightbox) => void }) {
  const acc = useAcceso();
  const router = useRouter();
  const puedeGuardar = acc.modo !== 'cliente';
  // En el feed lo último que se publica queda arriba a la izquierda.
  const original = cal.piezas.filter((p) => p.tipo !== 'historia' && (p.imagenes.length || p.video_url)).reverse();
  const [orden, setOrden] = useState(() => original.map((p) => p.id));
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [fantasma, setFantasma] = useState<{ x: number; y: number } | null>(null);
  const [estado, setEstado] = useState('');
  const drag = useRef<Arrastre | null>(null);
  const porId = new Map(original.map((p) => [p.id, p]));
  // Si se agregan o borran piezas, se respeta el orden probado y lo nuevo va al final.
  const ids = [...orden.filter((id) => porId.has(id)), ...original.filter((p) => !orden.includes(p.id)).map((p) => p.id)];
  const lista = ids.map((id) => porId.get(id)).filter((p): p is CalendarioPieza => !!p);
  const ordenRef = useRef(ids);
  useEffect(() => { ordenRef.current = ids; });
  const cambiado = ids.join() !== original.map((p) => p.id).join();
  const usuario = cal.marca.nombre.toLowerCase().normalize('NFD').replace(/[^a-z0-9._]/g, '');

  useEffect(() => () => { if (drag.current?.timer) clearTimeout(drag.current.timer); }, []);

  function empezar(e: React.PointerEvent, id: string) {
    if (e.button !== 0) return;
    const tactil = e.pointerType !== 'mouse';
    const d: Arrastre = { id, x: e.clientX, y: e.clientY, activo: false, tactil };
    drag.current = d;
    // En el celular se mantiene apretado un momento para arrastrar (así no se pelea con el scroll).
    if (tactil) d.timer = setTimeout(() => { activar(d.x, d.y); navigator.vibrate?.(15); }, 320);

    const mover = (ev: PointerEvent) => {
      const a = drag.current; if (!a) return;
      if (!a.activo) {
        const lejos = Math.hypot(ev.clientX - a.x, ev.clientY - a.y) > 6;
        if (a.tactil) { if (lejos && a.timer) { clearTimeout(a.timer); drag.current = null; quitar(); } return; }
        if (!lejos) return;
        activar(ev.clientX, ev.clientY);
      }
      setFantasma({ x: ev.clientX, y: ev.clientY });
      const sobre = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest('[data-feed]') as HTMLElement | null;
      const destino = sobre?.dataset.feed;
      if (destino && destino !== a.id) {
        const o = [...ordenRef.current];
        const desde = o.indexOf(a.id), hasta = o.indexOf(destino);
        o.splice(desde, 1); o.splice(hasta, 0, a.id);
        setOrden(o);
      }
    };
    const soltar = () => {
      const a = drag.current;
      if (a?.timer) clearTimeout(a.timer);
      if (a && !a.activo) {
        const p = porId.get(a.id);
        if (p) abrir({ imagenes: p.imagenes, i: 0, titulo: p.titulo });
      }
      drag.current = null; setArrastrando(null); setFantasma(null); quitar();
    };
    const sinScroll = (ev: TouchEvent) => { if (drag.current?.activo) ev.preventDefault(); };
    const quitar = () => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', soltar);
      document.removeEventListener('touchmove', sinScroll);
    };
    const activar = (x: number, y: number) => {
      const a = drag.current; if (!a) return;
      a.activo = true; setArrastrando(a.id); setFantasma({ x, y });
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    document.addEventListener('touchmove', sinScroll, { passive: false });
  }

  async function guardar() {
    setEstado('Guardando…');
    // Se guarda en orden de publicación (al revés del feed) y las historias quedan al final.
    const publicaciones = [...ids].reverse();
    const historias = cal.piezas.filter((p) => !publicaciones.includes(p.id)).map((p) => p.id);
    const r = await ordenarPiezas(acc, [...publicaciones, ...historias]);
    if (r.error) return setEstado(r.error);
    setEstado('✓ Orden guardado');
    router.refresh();
  }

  if (lista.length < 2) return null;
  const sel = arrastrando ? porId.get(arrastrando) : null;

  return (
    <div className="cal-feed" style={sx('display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 470px); gap: 56px; align-items: start;')}>
      <div style={sx('display: flex; flex-direction: column; gap: 16px; padding-top: 10px;')}>
        <p style={sx('margin: 0; font-size: 16px; line-height: 1.65; color: #6E6873; max-width: 42ch;')}>
          Así se vería el perfil con las publicaciones del mes. Arriba a la izquierda queda la última que se publica.
        </p>
        <ul style={sx('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; font-size: 14px; color: #3B3640;')}>
          <li style={sx('display: flex; gap: 10px;')}><span style={sx('color: #5B10E8;')}>✥</span><span>Arrastrá una publicación para probarla en otro lugar <span style={sx('color: #A8A2AE;')}>(en el celular, mantené apretado)</span>.</span></li>
          <li style={sx('display: flex; gap: 10px;')}><span style={sx('color: #5B10E8;')}>⤢</span><span>Tocala para verla en grande y pasar las placas.</span></li>
        </ul>
        {cambiado && (
          <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 6px; animation: up .2s ease;')}>
            {puedeGuardar && <HButton onClick={guardar} s="padding: 11px 20px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13px; font-weight: 500; cursor: pointer;" h="background: #E51E9B;">Guardar este orden</HButton>}
            <HButton onClick={() => { setOrden(original.map((p) => p.id)); setEstado(''); }} s="padding: 11px 18px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; font-size: 13px; font-weight: 500; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">Volver al orden original</HButton>
            {!puedeGuardar && <span style={sx('font-size: 12.5px; color: #A8A2AE;')}>Si te gusta más así, dejalo en un comentario.</span>}
          </div>
        )}
        {estado && <span style={sx('font-size: 13px; font-weight: 500; color: #3E9B5C;')}>{estado}</span>}
      </div>

      <div style={sx('padding: 22px 0 0; border-radius: 30px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.08); box-shadow: 0 40px 80px -50px rgba(34,31,38,.55); overflow: hidden;')}>
        <div style={sx('display: flex; align-items: center; gap: 18px; padding: 0 20px 16px;')}>
          <span style={sx('flex: none; width: 74px; height: 74px; padding: 3px; border-radius: 100px; background: linear-gradient(135deg, #FEDA75, #D62976 55%, #4F5BD5);')}>
            <span style={sx(`display: block; width: 100%; height: 100%; border-radius: 100px; border: 3px solid #FFFFFF; background: #FFFFFF ${cal.marca.logo_url ? `center / 80% no-repeat url("${cal.marca.logo_url}")` : ''};`)} />
          </span>
          <span style={sx('display: flex; flex-direction: column; gap: 6px; min-width: 0;')}>
            <span style={sx('font-size: 16px; font-weight: 600; color: #221F26; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')}>{usuario}</span>
            <span style={sx('display: flex; gap: 16px; font-size: 13px; color: #6E6873;')}><span><strong style={sx('color: #221F26;')}>{lista.length}</strong> publicaciones nuevas</span></span>
            <span style={sx('font-size: 13px; color: #221F26; font-weight: 500;')}>{cal.marca.nombre}</span>
          </span>
        </div>
        <div style={sx('display: flex; border-top: 1px solid rgba(34,31,38,.1);')}>
          <span style={sx('flex: 1; display: grid; place-items: center; padding: 10px 0; border-top: 1.5px solid #221F26; margin-top: -1px; color: #221F26;')}><IconoGrilla /></span>
          <span style={sx('flex: 1; display: grid; place-items: center; padding: 10px 0; color: #B5AFBA;')}><IconoReel /></span>
        </div>
        <div style={sx('display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; user-select: none; -webkit-user-select: none;')}>
          {lista.map((p) => {
            const moviendo = p.id === arrastrando;
            return (
              <div key={p.id} data-feed={p.id} onPointerDown={(e) => empezar(e, p.id)} onContextMenu={(e) => e.preventDefault()}
                title={p.titulo || undefined}
                style={sx(`position: relative; aspect-ratio: 3 / 4; overflow: hidden; background: #F3ECE8; cursor: ${arrastrando ? 'grabbing' : 'grab'}; touch-action: manipulation; -webkit-touch-callout: none; transition: opacity .15s ease, transform .15s ease; opacity: ${moviendo ? '.25' : '1'}; outline: ${moviendo ? '2px dashed #5B10E8' : 'none'}; outline-offset: -2px;`)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.imagenes[0]} alt={p.titulo} draggable={false} style={sx('display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none;')} />
                {(p.tipo === 'reel' || (p.imagenes.length > 1 && p.tipo !== 'post')) && (
                  <span style={sx('position: absolute; top: 7px; right: 7px; color: #FFFFFF; filter: drop-shadow(0 1px 2px rgba(0,0,0,.45)); pointer-events: none;')}>{p.tipo === 'reel' ? <IconoReel blanco /> : <IconoCarrusel />}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {sel && fantasma && (
        <div style={sx(`position: fixed; left: ${fantasma.x}px; top: ${fantasma.y}px; z-index: 200; width: 110px; aspect-ratio: 3 / 4; transform: translate(-50%, -50%) rotate(-3deg); border-radius: 10px; overflow: hidden; pointer-events: none; box-shadow: 0 24px 50px -14px rgba(20,16,26,.55); border: 2px solid #FFFFFF;`)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sel.imagenes[0]} alt="" style={sx('width: 100%; height: 100%; object-fit: cover;')} />
        </div>
      )}
    </div>
  );
}

function IconoGrilla() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18M3 9h18M3 15h18" /></svg>;
}
function IconoReel({ blanco }: { blanco?: boolean }) {
  return <svg width={blanco ? 18 : 20} height={blanco ? 18 : 20} viewBox="0 0 24 24" fill={blanco ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">{blanco ? <path d="M7 4.5v15l12-7.5z" /> : <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M3 8h18M8 3l3 5M14 3l3 5" /><path d="M10 11.5v5l4.5-2.5z" fill="currentColor" /></>}</svg>;
}
function IconoCarrusel() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 3h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path d="M4 7v12a2 2 0 0 0 2 2h12" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;
}
