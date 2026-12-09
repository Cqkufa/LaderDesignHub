'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { HButton, sx, useCopiar } from '@/components/ui';
import { nombreMes, resumenPiezas } from '@/lib/meses';
import type { CalendarioComentario, CalendarioCompleto, CalendarioPieza } from '@/lib/types';
import { Comentarios } from './comentarios';
import { VistaFeed } from './feed';
import { AccesoCtx, borrarPieza, EditorPieza, Lapiz, useAcceso, type Accion, type Modo } from './edicion';

// Presentación del calendario para el cliente, con la identidad de Lader:
// portada oscura, piezas sobre crema, cada pieza con su visor y su copy.

const OSCURO = '#1D1825';
const TIPOS: { tipo: CalendarioPieza['tipo']; titulo: string; singular: string; ratio: string }[] = [
  { tipo: 'carrusel', titulo: 'Carruseles', singular: 'Carrusel', ratio: '4 / 5' },
  { tipo: 'post', titulo: 'Posteos', singular: 'Posteo', ratio: '4 / 5' },
  { tipo: 'reel', titulo: 'Reels', singular: 'Reel', ratio: '9 / 16' },
  { tipo: 'historia', titulo: 'Historias', singular: 'Historia', ratio: '9 / 16' }
];

export interface Lightbox { imagenes: string[]; i: number; titulo: string }

export function Presentacion({ cal, modo = 'cliente', token = null }: { cal: CalendarioCompleto; modo?: Modo; token?: string | null }) {
  const editor = modo !== 'cliente';
  const [lb, setLb] = useState<Lightbox | null>(null);
  const mes = nombreMes(cal.mes);
  const publicaciones = cal.piezas.filter((p) => p.tipo !== 'historia' && (p.imagenes.length || p.video_url)).length;
  const secciones = TIPOS.map((t) => ({ ...t, piezas: cal.piezas.filter((p) => p.tipo === t.tipo) })).filter((s) => s.piezas.length);

  return (
    <AccesoCtx.Provider value={{ calId: cal.id, token, modo }}>
    <div style={sx('background: #FFF6F2; color: #221F26; min-height: 100vh;')}>
      <Portada cal={cal} mes={mes} primera={secciones[0]?.tipo ?? 'carrusel'} />
      <Navegacion mes={mes} anio={cal.anio} secciones={[...(publicaciones >= 2 ? [['feed', 'Feed'] as [string, string]] : []), ...secciones.map((s): [string, string] => [s.tipo, s.titulo])]} />

      {publicaciones >= 2 && (
        <section id="feed" className="cal-sec" style={sx('padding: 88px 56px 0; max-width: 1180px; margin: 0 auto; scroll-margin-top: 70px;')}>
          <EncabezadoSeccion titulo="Feed" dato={`${publicaciones} publicaciones`} />
          <VistaFeed cal={cal} abrir={setLb} />
        </section>
      )}

      {secciones.map((s) => (
        <section key={s.tipo} id={s.tipo} className="cal-sec" style={sx('padding: 88px 56px 0; max-width: 1180px; margin: 0 auto; scroll-margin-top: 70px;')}>
          <EncabezadoSeccion titulo={s.titulo} dato={`${s.piezas.length} ${s.piezas.length === 1 ? s.singular.toLowerCase() : s.titulo.toLowerCase()}`} />
          {s.tipo === 'historia' ? (
            <Historias piezas={s.piezas} abrir={setLb} editor={editor} calId={cal.id} comentarios={cal.comentarios} marca={cal.marca} />
          ) : (
            <div style={sx('display: flex; flex-direction: column; gap: 28px;')}>
              {s.piezas.map((p, i) => <Pieza key={p.id} p={p} n={i + 1} etiqueta={s.singular} ratio={s.ratio} abrir={setLb} calId={cal.id} comentarios={cal.comentarios} editor={editor} />)}
            </div>
          )}
        </section>
      ))}

      <Cierre />
      {lb && <VisorGrande lb={lb} setLb={setLb} />}
      {modo === 'cm' && (
        <div style={sx('position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 60; display: flex; align-items: center; gap: 8px; padding: 9px 16px; border-radius: 100px; background: #221F26; color: #FFF6F2; font-size: 12.5px; font-weight: 500; box-shadow: 0 16px 34px -14px rgba(20,16,26,.6); white-space: nowrap;')}>
          <span style={sx('width: 8px; height: 8px; border-radius: 100px; background: #C9E265;')} />
          Link de CM · podés editar y ves los comentarios internos
        </div>
      )}
    </div>
    </AccesoCtx.Provider>
  );
}

export function LogoLader({ alto, claro }: { alto: number; claro?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/lader-logo-violeta.png" alt="Lader" width={605} height={138} style={sx(`display: block; width: auto; height: ${alto}px;${claro ? ' filter: brightness(0) invert(1);' : ''}`)} />;
}

function Portada({ cal, mes, primera }: { cal: CalendarioCompleto; mes: string; primera: string }) {
  return (
    <header style={sx(`position: relative; overflow: hidden; min-height: 92vh; display: flex; flex-direction: column; padding: 34px 56px 56px; background: ${OSCURO}; color: #FFF6F2;`)} className="cal-sec">
      <div style={sx('position: absolute; inset: 0; pointer-events: none; background-repeat: no-repeat; background-image: radial-gradient(42% 40% at 82% 18%, rgba(122,43,255,.38), rgba(122,43,255,0) 70%), radial-gradient(38% 36% at 12% 88%, rgba(229,30,155,.26), rgba(229,30,155,0) 70%), radial-gradient(30% 30% at 60% 100%, rgba(201,226,101,.12), rgba(201,226,101,0) 70%); animation: drift 34s ease-in-out infinite;')} />
      <div style={sx('position: relative; flex: 1; display: flex; flex-direction: column; width: 100%; max-width: 1068px; margin: 0 auto;')}>
      <div style={sx('position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px;')}>
        <LogoLader alto={26} claro />
        <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .22em; color: rgba(255,246,242,.6);')}>CALENDARIO DE CONTENIDOS</span>
      </div>

      <div style={sx('position: relative; flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 60px 0 20px;')}>
        <div style={sx('display: inline-flex; align-self: flex-start; align-items: center; gap: 12px; padding: 7px 16px 7px 7px; border-radius: 100px; background: rgba(255,246,242,.08); border: 1px solid rgba(255,246,242,.14);')}>
          {cal.marca.logo_url && <span style={sx(`width: 36px; height: 36px; border-radius: 100px; background: #FFFFFF center / contain no-repeat url("${cal.marca.logo_url}");`)} />}
          <span style={sx('font-size: 13px; color: rgba(255,246,242,.75);')}>Cliente · <strong style={sx('color: #FFF6F2; font-weight: 500;')}>{cal.marca.nombre}</strong></span>
        </div>
        <h1 style={sx('margin: 28px 0 0; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 6px 26px; line-height: .9;')}>
          <span style={sx('font-size: clamp(60px, 12vw, 176px); font-weight: 600; letter-spacing: -.05em; background: linear-gradient(100deg, #A27BFF 10%, #E51E9B 90%); -webkit-background-clip: text; background-clip: text; color: transparent; padding: 0 .1em .06em 0; margin-right: -.1em;')}>{mes}</span>
          <span style={sx('font-size: clamp(28px, 4vw, 56px); font-weight: 300; letter-spacing: -.02em; color: rgba(255,246,242,.85); padding-bottom: .18em;')}>{cal.anio}</span>
        </h1>
        <p style={sx('margin: 26px 0 0; font-size: 17px; line-height: 1.6; color: rgba(255,246,242,.7); max-width: 52ch;')}>
          {cal.nota || 'Estas son las piezas que preparamos para este mes. Recorrelas con calma: cada una tiene su copy y podés ver todas las placas.'}
        </p>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 34px;')}>
          <span style={sx('font-size: 13px; font-weight: 500; color: #C9E265;')}>{resumenPiezas(cal.piezas)}</span>
          <a href={`#${primera}`} style={sx('display: inline-flex; align-items: center; gap: 8px; padding: 13px 22px; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 13px; font-weight: 500;')}>Ver el calendario ↓</a>
        </div>
      </div>
      </div>
    </header>
  );
}

function Navegacion({ mes, anio, secciones }: { mes: string; anio: number; secciones: [string, string][] }) {
  return (
    <nav style={sx('position: sticky; top: 0; z-index: 20; background: rgba(255,246,242,.9); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(34,31,38,.08);')}>
      <div className="cal-sec" style={sx('display: flex; align-items: center; gap: 18px; max-width: 1180px; margin: 0 auto; padding: 13px 56px;')}>
        <LogoLader alto={19} />
        <span style={sx('font-size: 12.5px; color: #6E6873;')}>{mes} {anio}</span>
        <span style={sx('flex: 1;')} />
        <span className="cal-nav-links" style={sx('display: flex; gap: 4px;')}>
          {secciones.map(([id, label]) => (
            <a key={id} href={`#${id}`} style={sx('padding: 7px 13px; border-radius: 100px; font-size: 12.5px; font-weight: 500; color: #6E6873;')}>{label}</a>
          ))}
        </span>
      </div>
    </nav>
  );
}

function EncabezadoSeccion({ titulo, dato }: { titulo: string; dato: string }) {
  return (
    <div style={sx('display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 10px; padding-bottom: 18px; margin-bottom: 28px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
      <h2 style={sx('margin: 0; font-size: clamp(32px, 4.4vw, 52px); font-weight: 600; letter-spacing: -.035em;')}>{titulo}</h2>
      <span style={sx('font-size: 11.5px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>{dato.toUpperCase()}</span>
    </div>
  );
}

function Pieza({ p: inicial, n, etiqueta, ratio, abrir, calId, comentarios, editor }: { p: CalendarioPieza; n: number; etiqueta: string; ratio: string; abrir: (lb: Lightbox) => void; calId: string; comentarios: CalendarioComentario[]; editor: boolean }) {
  const vertical = ratio === '9 / 16';
  const acc = useAcceso();
  const [p, setP] = useState(inicial);
  const [placa, setPlaca] = useState(0);
  const [editando, setEditando] = useState(false);
  const [eliminada, setEliminada] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const nombrePlaca = p.tipo === 'reel' ? 'imagen' : 'placa';
  const actual = Math.min(placa, Math.max(0, p.imagenes.length - 1));

  async function eliminar() {
    if (!confirm(`¿Eliminar ${etiqueta.toLowerCase()} ${String(n).padStart(2, '0')} completo? También se borran sus comentarios. No se puede deshacer.`)) return;
    setError(''); setOcupado(true);
    try { await borrarPieza(acc, p.id); setEliminada(true); } catch (e) { setError((e as Error).message); setOcupado(false); }
  }
  const acciones: Accion[] = [
    { label: `Editar ${etiqueta.toLowerCase()}`, onClick: () => setEditando(true) },
    { label: `Eliminar ${etiqueta.toLowerCase()}`, peligro: true, onClick: eliminar }
  ];
  if (eliminada) return null;

  return (
    <article className="cal-pieza" style={sx(`position: relative; display: grid; grid-template-columns: ${vertical ? 'minmax(0, 340px)' : 'minmax(0, 460px)'} minmax(0, 1fr); gap: 44px; align-items: start; padding: 26px; border-radius: 28px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.07); box-shadow: 0 30px 60px -48px rgba(34,31,38,.45);`)}>
      {editor && <div style={sx('position: absolute; top: 18px; right: 18px; z-index: 5;')}><Lapiz acciones={acciones} ocupado={ocupado} /></div>}
      <Visor key={p.imagenes.join('|')} p={p} ratio={ratio} etiquetaPrimera={p.tipo === 'reel' && !p.video_url && p.imagenes.length > 1 ? 'PORTADA' : undefined} abrir={abrir} onPlaca={setPlaca} />
      <div style={sx(`display: flex; flex-direction: column; gap: 14px; padding: 8px ${editor ? '48px' : '4px'} 8px 4px; min-width: 0;`)}>
        <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>{etiqueta.toUpperCase()} {String(n).padStart(2, '0')}{p.fecha ? ` · ${p.fecha}` : ''}{p.imagenes.length > 1 && p.tipo !== 'reel' ? ` · ${p.imagenes.length} PLACAS` : ''}</span>
        {error && <span style={sx('font-size: 12.5px; font-weight: 500; color: #C8156F;')}>{error}</span>}
        {p.titulo && <h3 style={sx('margin: 0; font-size: clamp(22px, 2.4vw, 30px); line-height: 1.15; font-weight: 600; letter-spacing: -.025em; text-wrap: balance;')}>{p.titulo}</h3>}
        <Copy texto={p.copy} />
        <div style={sx('margin-top: 10px; padding-top: 20px; border-top: 1px solid rgba(34,31,38,.08);')}>
          <Comentarios calId={calId} piezas={[{ id: p.id, etiqueta: p.titulo }]} iniciales={comentarios} placa={p.imagenes.length > 1 && !p.video_url ? actual + 1 : null} etiquetaPlaca={p.tipo === 'reel' ? 'Imagen' : 'Placa'} />
        </div>
      </div>
      {editando && <EditorPieza pieza={p} nombre={etiqueta} nombrePlaca={nombrePlaca} onCerrar={() => setEditando(false)}
        onGuardado={(nueva) => { setP(nueva); setPlaca(0); setEditando(false); }} onEliminado={() => setEliminada(true)} />}
    </article>
  );
}

export function Copy({ texto }: { texto: string }) {
  const { copiado, copiar } = useCopiar();
  if (!texto.trim()) {
    return <p style={sx('margin: 6px 0 0; padding: 16px 18px; border-radius: 14px; border: 1px dashed rgba(34,31,38,.18); font-size: 13.5px; color: #A8A2AE;')}>El copy de esta pieza se suma en breve.</p>;
  }
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 14px; margin-top: 4px;')}>
      <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .16em; color: #A8A2AE;')}>COPY</span>
      <p style={sx('margin: 0; font-size: 15px; line-height: 1.7; color: #3B3640; white-space: pre-line;')}>
        {texto.split(/(#[\p{L}\p{N}_]+)/u).map((parte, i) => (parte.startsWith('#') ? <span key={i} style={sx('color: #5B10E8; font-weight: 500;')}>{parte}</span> : parte))}
      </p>
      <HButton onClick={() => copiar(texto, 'c')} s="align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: transparent; font-size: 12px; font-weight: 500; color: #221F26; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">{copiado === 'c' ? '✓ Copy copiado' : 'Copiar copy'}</HButton>
    </div>
  );
}

/** Carrusel deslizable de las placas. Los controles van debajo, para no tapar el diseño. */
function Visor({ p, ratio, etiquetaPrimera, abrir, onPlaca }: { p: CalendarioPieza; ratio: string; etiquetaPrimera?: string; abrir: (lb: Lightbox) => void; onPlaca?: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const total = p.imagenes.length;
  const ir = (n: number) => { const el = ref.current; if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' }); };

  if (p.video_url) {
    return (
      <div style={sx(`position: relative; aspect-ratio: ${ratio}; border-radius: 20px; overflow: hidden; background: #221F26;`)}>
        <video src={p.video_url} poster={p.imagenes[0]} controls playsInline style={sx('width: 100%; height: 100%; object-fit: cover;')} />
      </div>
    );
  }
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 12px;')}>
      <div style={sx(`position: relative; aspect-ratio: ${ratio}; border-radius: 20px; overflow: hidden; background: #F3ECE8;`)}>
        <div ref={ref} className="sin-barra" onScroll={(e) => { const n = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); setI(n); onPlaca?.(n); }} style={sx('display: flex; width: 100%; height: 100%; overflow-x: auto; scroll-snap-type: x mandatory;')}>
          {p.imagenes.map((src, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`${p.titulo} — ${k + 1}`} loading={k === 0 ? 'eager' : 'lazy'} onClick={() => abrir({ imagenes: p.imagenes, i: k, titulo: p.titulo })} style={sx('flex: 0 0 100%; width: 100%; height: 100%; object-fit: cover; scroll-snap-align: start; cursor: zoom-in;')} />
          ))}
        </div>
      </div>
      {total > 1 && (
        <div style={sx('display: flex; align-items: center; justify-content: space-between; gap: 10px;')}>
          <BotonFlecha dir="izq" deshabilitado={i === 0} onClick={() => ir(i - 1)} />
          <span style={sx('display: flex; align-items: center; gap: 10px;')}>
            <span style={sx('display: flex; gap: 6px;')}>
              {p.imagenes.map((src, k) => (
                <button key={src} type="button" aria-label={`Ir a la placa ${k + 1}`} onClick={() => ir(k)} style={sx(`width: ${k === i ? 20 : 7}px; height: 7px; padding: 0; border: 0; border-radius: 100px; background: ${k === i ? '#5B10E8' : 'rgba(34,31,38,.18)'}; cursor: pointer; transition: width .2s ease;`)} />
              ))}
            </span>
            <span style={sx('min-width: 34px; font-size: 11.5px; font-weight: 600; color: #A8A2AE;')}>{etiquetaPrimera && i === 0 ? etiquetaPrimera : `${i + 1}/${total}`}</span>
          </span>
          <BotonFlecha dir="der" deshabilitado={i === total - 1} onClick={() => ir(i + 1)} />
        </div>
      )}
    </div>
  );
}

export function Chevron({ dir, tam = 16 }: { dir: 'izq' | 'der'; tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === 'izq' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  );
}

function BotonFlecha({ dir, deshabilitado, onClick }: { dir: 'izq' | 'der'; deshabilitado: boolean; onClick: () => void }) {
  return (
    <HButton onClick={deshabilitado ? undefined : onClick} title={dir === 'izq' ? 'Anterior' : 'Siguiente'}
      s={`width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; color: #221F26; cursor: ${deshabilitado ? 'default' : 'pointer'}; opacity: ${deshabilitado ? '.3' : '1'}; transition: opacity .15s ease;`}
      h={deshabilitado ? '' : 'border-color: #5B10E8; color: #5B10E8;'}>
      <Chevron dir={dir} />
    </HButton>
  );
}

/** Historias tipo Instagram: burbujas arriba, una historia grande y sus comentarios al lado. */
function Historias({ piezas: iniciales, abrir, editor, calId, comentarios, marca }: { piezas: CalendarioPieza[]; abrir: (lb: Lightbox) => void; editor: boolean; calId: string; comentarios: CalendarioComentario[]; marca: CalendarioCompleto['marca'] }) {
  const acc = useAcceso();
  const [responder, setResponder] = useState({ id: '', n: 0 });
  const usuario = marca.nombre.toLowerCase().normalize('NFD').replace(/[^a-z0-9._]/g, '');
  const [piezas, setPiezas] = useState(() => iniciales.filter((p) => p.imagenes.length));
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const burbujas = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; left: number; movio: boolean } | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const actual = piezas[Math.min(h, piezas.length - 1)];
  const pantalla = actual ? Math.min(k, actual.imagenes.length - 1) : 0;
  const num = (n: number) => String(n + 1).padStart(2, '0');

  const elegir = (n: number, pant = 0) => {
    setH(n); setK(pant); setError('');
    const b = burbujas.current?.children[n] as HTMLElement | undefined;
    b?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  };
  const avanzar = (d: number) => {
    if (!actual) return;
    const sig = pantalla + d;
    if (sig >= 0 && sig < actual.imagenes.length) return setK(sig);
    if (d > 0 && h < piezas.length - 1) return elegir(h + 1);
    if (d < 0 && h > 0) return elegir(h - 1, piezas[h - 1].imagenes.length - 1);
  };

  const [editando, setEditando] = useState(false);
  const quitar = (id: string) => { const resto = piezas.filter((x) => x.id !== id); setPiezas(resto); setH(Math.max(0, Math.min(h, resto.length - 1))); setK(0); };
  async function eliminar() {
    if (!actual || !confirm(`¿Eliminar la historia ${num(h)} completa? También se borran sus comentarios. No se puede deshacer.`)) return;
    setError(''); setOcupado(true);
    try { await borrarPieza(acc, actual.id); quitar(actual.id); } catch (e) { setError((e as Error).message); }
    setOcupado(false);
  }
  const acciones: Accion[] = [
    { label: 'Editar historia', onClick: () => setEditando(true) },
    { label: 'Eliminar historia', peligro: true, onClick: eliminar }
  ];

  if (!actual) return null;
  const cuenta = (id: string) => comentarios.filter((c) => c.pieza_id === id && !c.resuelto).length;
  const FLECHA = 'position: absolute; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; display: grid; place-items: center; padding: 0; border: 1px solid rgba(34,31,38,.1); border-radius: 100px; background: #FFFFFF; color: #221F26; cursor: pointer; box-shadow: 0 10px 24px -12px rgba(34,31,38,.4); z-index: 3;';
  const primera = h === 0 && pantalla === 0;
  const ultima = h === piezas.length - 1 && pantalla === actual.imagenes.length - 1;

  return (
    <>
      <div ref={burbujas} className="sin-barra"
        onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; arrastre.current = { x: e.clientX, left: e.currentTarget.scrollLeft, movio: false }; }}
        onPointerMove={(e) => {
          const a = arrastre.current; if (!a) return;
          const dx = e.clientX - a.x;
          if (!a.movio && Math.abs(dx) > 5) { a.movio = true; setArrastrando(true); e.currentTarget.setPointerCapture(e.pointerId); }
          if (a.movio) e.currentTarget.scrollLeft = a.left - dx;
        }}
        onPointerUp={() => { setArrastrando(false); setTimeout(() => { arrastre.current = null; }); }}
        onPointerCancel={() => { arrastre.current = null; setArrastrando(false); }}
        onClickCapture={(e) => { if (arrastre.current?.movio) { e.preventDefault(); e.stopPropagation(); } arrastre.current = null; }}
        onDragStart={(e) => e.preventDefault()}
        style={sx(`display: flex; gap: 18px; overflow-x: auto; padding: 4px 60px 14px 4px; margin: 0 -4px 22px; cursor: ${arrastrando ? 'grabbing' : 'grab'}; user-select: none; -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 60px), transparent); mask-image: linear-gradient(90deg, #000 calc(100% - 60px), transparent);`)}>
        {piezas.map((p, n) => {
          const activa = n === h;
          const c = cuenta(p.id);
          return (
            <button key={p.id} type="button" onClick={() => elegir(n)} aria-label={`Historia ${num(n)}`} style={sx('flex: none; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 0; border: 0; background: transparent; cursor: pointer;')}>
              <span style={sx(`position: relative; width: 84px; height: 84px; padding: 3px; border-radius: 100px; background: ${activa ? 'linear-gradient(135deg, #7A2BFF, #E51E9B)' : 'rgba(34,31,38,.12)'}; transition: transform .15s ease; transform: scale(${activa ? 1.04 : 1});`)}>
                <span style={sx('display: block; width: 100%; height: 100%; padding: 3px; border-radius: 100px; background: #FFF6F2;')}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imagenes[0]} alt="" loading="lazy" style={sx('display: block; width: 100%; height: 100%; border-radius: 100px; object-fit: cover; object-position: top;')} />
                </span>
                {c > 0 && <span style={sx('position: absolute; top: -2px; right: -2px; min-width: 22px; height: 22px; padding: 0 6px; display: grid; place-items: center; border-radius: 100px; background: #5B10E8; border: 2px solid #FFF6F2; color: #FFFFFF; font-size: 11px; font-weight: 600;')}>{c}</span>}
              </span>
              <span style={sx(`font-size: 12px; font-weight: 600; color: ${activa ? '#5B10E8' : '#8A8490'};`)}>{num(n)}{p.imagenes.length > 1 ? ` · ${p.imagenes.length}` : ''}</span>
            </button>
          );
        })}
      </div>

      <article className="cal-pieza" style={sx('position: relative; display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 44px; align-items: start; padding: 26px; border-radius: 28px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.07); box-shadow: 0 30px 60px -48px rgba(34,31,38,.45);')}>
        {editor && <div style={sx('position: absolute; top: 18px; right: 18px; z-index: 5;')}><Lapiz acciones={acciones} ocupado={ocupado} /></div>}
        <div style={sx('position: relative; width: 100%; max-width: 340px; margin: 0 auto;')}>
          <div style={sx('position: relative; aspect-ratio: 9 / 16; border-radius: 20px; overflow: hidden; background: #F3ECE8;')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={actual.imagenes[pantalla]} src={actual.imagenes[pantalla]} alt={`Historia ${num(h)} — pantalla ${pantalla + 1}`} style={sx('display: block; width: 100%; height: 100%; object-fit: cover; animation: fade .2s ease;')} />
            <div style={sx('position: absolute; inset: 0 0 auto; height: 22%; background: linear-gradient(rgba(0,0,0,.38), rgba(0,0,0,0)); pointer-events: none;')} />
            <div style={sx('position: absolute; inset: auto 0 0; height: 20%; background: linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.4)); pointer-events: none;')} />
            <div style={sx('position: absolute; top: 10px; left: 14px; right: 14px; display: flex; gap: 4px; z-index: 2; pointer-events: none;')}>
              {actual.imagenes.map((src, j) => <span key={src + j} style={sx(`flex: 1; height: 2px; border-radius: 100px; background: ${j <= pantalla ? '#FFFFFF' : 'rgba(255,255,255,.35)'};`)} />)}
            </div>
            <div style={sx('position: absolute; top: 18px; left: 12px; right: 10px; display: flex; align-items: center; gap: 9px; z-index: 3; color: #FFFFFF; pointer-events: none;')}>
              <span style={sx(`flex: none; width: 30px; height: 30px; border-radius: 100px; background: #FFFFFF ${marca.logo_url ? `center / 78% no-repeat url("${marca.logo_url}")` : ''}; box-shadow: 0 0 0 1px rgba(255,255,255,.3);`)} />
              <span style={sx('font-size: 13px; font-weight: 600; text-shadow: 0 1px 3px rgba(0,0,0,.35);')}>{usuario}</span>
              {actual.fecha && <span style={sx('font-size: 13px; color: rgba(255,255,255,.7); text-shadow: 0 1px 3px rgba(0,0,0,.35);')}>{actual.fecha}</span>}
              <button type="button" aria-label="Ver en grande" title="Ver en grande" onClick={() => abrir({ imagenes: actual.imagenes, i: pantalla, titulo: actual.titulo })} style={sx('margin-left: auto; width: 30px; height: 30px; display: grid; place-items: center; padding: 0; border: 0; background: transparent; color: #FFFFFF; cursor: zoom-in; pointer-events: auto; filter: drop-shadow(0 1px 2px rgba(0,0,0,.4));')}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
              </button>
            </div>
            <button type="button" aria-label="Ver en grande" onClick={() => abrir({ imagenes: actual.imagenes, i: pantalla, titulo: actual.titulo })} style={sx('position: absolute; inset: 0; border: 0; background: transparent; cursor: zoom-in;')} />
            <div style={sx('position: absolute; left: 10px; right: 12px; bottom: 12px; display: flex; align-items: center; gap: 14px; z-index: 3; color: #FFFFFF;')}>
              <button type="button" onClick={() => setResponder((r) => ({ id: actual.id, n: r.n + 1 }))} style={sx('flex: 1; min-width: 0; height: 40px; padding: 0 16px; border: 1px solid rgba(255,255,255,.75); border-radius: 100px; background: transparent; color: #FFFFFF; font: inherit; font-size: 13px; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: text;')}>Respondé a {usuario}…</button>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M12 20.5s-8-4.6-8-10.6A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.9c0 6-8 10.6-8 10.6z" /></svg>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d="M21.5 3.5 2.5 9.8l7.3 3.1 3.1 7.6z" /><path d="m9.8 12.9 11.7-9.4" /></svg>
            </div>
          </div>
          {!primera && <button type="button" aria-label="Anterior" onClick={() => avanzar(-1)} className="cal-flecha izq" style={sx(FLECHA + ' left: -20px;')}><Chevron dir="izq" /></button>}
          {!ultima && <button type="button" aria-label="Siguiente" onClick={() => avanzar(1)} className="cal-flecha der" style={sx(FLECHA + ' right: -20px;')}><Chevron dir="der" /></button>}
        </div>

        <div style={sx(`display: flex; flex-direction: column; gap: 14px; padding: 8px ${editor ? '48px' : '4px'} 8px 4px; min-width: 0;`)}>
          <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>HISTORIA {num(h)} DE {piezas.length}{actual.imagenes.length > 1 ? ` · PANTALLA ${pantalla + 1} DE ${actual.imagenes.length}` : ''}{actual.fecha ? ` · ${actual.fecha}` : ''}</span>
          <p style={sx('margin: 0; font-size: 15px; line-height: 1.6; color: #6E6873;')}>Pasá de pantalla con las flechas. Tocá la historia para verla en grande.</p>
          {error && <span style={sx('font-size: 12.5px; font-weight: 500; color: #C8156F;')}>{error}</span>}
          <div style={sx('margin-top: 6px; padding-top: 20px; border-top: 1px solid rgba(34,31,38,.08);')}>
            {/* Una instancia por historia, ocultas las demás, para no perder lo recién comentado al cambiar. */}
            {piezas.map((p, n) => (
              <div key={p.id} style={sx(n === h ? '' : 'display: none;')}>
                <Comentarios calId={calId} piezas={[{ id: p.id, etiqueta: `Historia ${num(n)}` }]} iniciales={comentarios} placa={p.imagenes.length > 1 ? (n === h ? pantalla + 1 : 1) : null} etiquetaPlaca="Pantalla" nombrePieza="historia" abrirCon={responder.id === p.id ? responder.n : 0} />
              </div>
            ))}
          </div>
        </div>
        {editando && <EditorPieza pieza={actual} nombre="Historia" nombrePlaca="pantalla" conCopy={false} onCerrar={() => setEditando(false)}
          onGuardado={(nueva) => { setPiezas(piezas.map((x) => (x.id === nueva.id ? nueva : x))); setK(0); setEditando(false); }}
          onEliminado={() => { setEditando(false); quitar(actual.id); }} />}
      </article>
    </>
  );
}

/** Vista a pantalla completa de una placa, con flechas y Esc para cerrar. */
export function VisorGrande({ lb, setLb }: { lb: Lightbox; setLb: (lb: Lightbox | null) => void }) {
  const mover = useCallback((d: number) => setLb({ ...lb, i: Math.min(lb.imagenes.length - 1, Math.max(0, lb.i + d)) }), [lb, setLb]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLb(null);
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
    };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [mover, setLb]);
  const BTN = 'width: 46px; height: 46px; display: grid; place-items: center; border: 0; border-radius: 100px; background: rgba(255,255,255,.12); color: #FFFFFF; font-size: 18px; cursor: pointer;';
  return (
    <div onClick={() => setLb(null)} style={sx('position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 24px; background: rgba(20,16,26,.92); backdrop-filter: blur(6px); animation: fade .16s ease;')}>
      <button type="button" aria-label="Anterior" onClick={(e) => { e.stopPropagation(); mover(-1); }} style={sx(BTN + (lb.i === 0 ? ' visibility: hidden;' : ''))}><Chevron dir="izq" tam={20} /></button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={lb.imagenes[lb.i]} alt={lb.titulo} onClick={(e) => e.stopPropagation()} style={sx('max-width: min(86vw, 900px); max-height: 88vh; border-radius: 16px; object-fit: contain; box-shadow: 0 40px 90px -30px rgba(0,0,0,.6); animation: pop .18s ease;')} />
      <button type="button" aria-label="Siguiente" onClick={(e) => { e.stopPropagation(); mover(1); }} style={sx(BTN + (lb.i === lb.imagenes.length - 1 ? ' visibility: hidden;' : ''))}><Chevron dir="der" tam={20} /></button>
      <span style={sx('position: fixed; top: 20px; left: 50%; transform: translateX(-50%); font-size: 12px; font-weight: 600; color: rgba(255,255,255,.75);')}>{lb.i + 1} / {lb.imagenes.length}</span>
      <button type="button" aria-label="Cerrar" onClick={() => setLb(null)} style={sx(BTN + ' position: fixed; top: 16px; right: 16px; width: 40px; height: 40px; font-size: 15px;')}>✕</button>
    </div>
  );
}

export function Cierre() {
  return (
    <footer style={sx(`position: relative; overflow: hidden; margin-top: 110px; padding: 110px 56px 46px; background: ${OSCURO}; color: #FFF6F2;`)} className="cal-sec">
      <div style={sx('position: absolute; inset: 0; pointer-events: none; background-repeat: no-repeat; background-image: radial-gradient(40% 50% at 85% 20%, rgba(122,43,255,.32), rgba(122,43,255,0) 70%), radial-gradient(35% 45% at 10% 90%, rgba(229,30,155,.22), rgba(229,30,155,0) 70%);')} />
      <div style={sx('position: relative; max-width: 1180px; margin: 0 auto;')}>
        <h2 style={sx('margin: 0; font-size: clamp(54px, 10vw, 140px); line-height: .92; font-weight: 600; letter-spacing: -.05em;')}>¡Muchas<br /><span style={sx('background: linear-gradient(100deg, #A27BFF 10%, #E51E9B 90%); -webkit-background-clip: text; background-clip: text; color: transparent;')}>gracias!</span></h2>
        <p style={sx('margin: 26px 0 0; font-size: 16px; line-height: 1.6; color: rgba(255,246,242,.7); max-width: 46ch;')}>Cualquier comentario, mandalo todo junto en un solo mensaje y lo vemos.</p>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; margin-top: 90px; padding-top: 22px; border-top: 1px solid rgba(255,246,242,.12);')}>
          <LogoLader alto={22} claro />
          <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .2em; color: rgba(255,246,242,.5);')}>EQUIPO LADER · CALENDARIO DE CONTENIDOS</span>
        </div>
      </div>
    </footer>
  );
}
