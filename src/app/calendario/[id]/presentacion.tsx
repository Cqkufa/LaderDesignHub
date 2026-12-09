'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { HButton, sx, useCopiar } from '@/components/ui';
import { nombreMes, resumenPiezas } from '@/lib/meses';
import type { CalendarioCompleto, CalendarioPieza } from '@/lib/types';

// Presentación del calendario para el cliente, con la identidad de Lader:
// portada oscura, piezas sobre crema, cada pieza con su visor y su copy.

const OSCURO = '#1D1825';
const TIPOS: { tipo: CalendarioPieza['tipo']; titulo: string; singular: string; ratio: string }[] = [
  { tipo: 'carrusel', titulo: 'Carruseles', singular: 'Carrusel', ratio: '4 / 5' },
  { tipo: 'post', titulo: 'Posteos', singular: 'Posteo', ratio: '4 / 5' },
  { tipo: 'reel', titulo: 'Reels', singular: 'Reel', ratio: '9 / 16' },
  { tipo: 'historia', titulo: 'Historias', singular: 'Historia', ratio: '9 / 16' }
];
const FEEDBACK = [
  'Una sola persona del equipo centraliza y comunica los comentarios.',
  'El feedback se entrega una sola vez, de forma consolidada.',
  'Los ajustes se hacen únicamente sobre los cambios solicitados.',
  'Las rondas siguientes solo intervienen sobre esas mismas modificaciones.',
  'Una vez aprobado, no se modifica.'
];

interface Lightbox { imagenes: string[]; i: number; titulo: string }

export function Presentacion({ cal }: { cal: CalendarioCompleto }) {
  const [lb, setLb] = useState<Lightbox | null>(null);
  const mes = nombreMes(cal.mes);
  const secciones = TIPOS.map((t) => ({ ...t, piezas: cal.piezas.filter((p) => p.tipo === t.tipo) })).filter((s) => s.piezas.length);

  return (
    <div style={sx('background: #FFF6F2; color: #221F26; min-height: 100vh;')}>
      <Portada cal={cal} mes={mes} />
      <Navegacion mes={mes} anio={cal.anio} secciones={secciones.map((s) => [s.tipo, s.titulo])} />
      <Feedback />

      {secciones.map((s) => (
        <section key={s.tipo} id={s.tipo} className="cal-sec" style={sx('padding: 88px 56px 0; max-width: 1180px; margin: 0 auto; scroll-margin-top: 70px;')}>
          <EncabezadoSeccion titulo={s.titulo} dato={`${s.piezas.length} ${s.piezas.length === 1 ? s.singular.toLowerCase() : s.titulo.toLowerCase()}`} />
          {s.tipo === 'historia' ? (
            <Historias piezas={s.piezas} abrir={setLb} />
          ) : (
            <div style={sx('display: flex; flex-direction: column; gap: 28px;')}>
              {s.piezas.map((p, i) => <Pieza key={p.id} p={p} n={i + 1} etiqueta={s.singular} ratio={s.ratio} abrir={setLb} />)}
            </div>
          )}
        </section>
      ))}

      <Cierre />
      {lb && <VisorGrande lb={lb} setLb={setLb} />}
    </div>
  );
}

function LogoLader({ alto, claro }: { alto: number; claro?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/lader-logo-violeta.png" alt="Lader" width={605} height={138} style={sx(`display: block; width: auto; height: ${alto}px;${claro ? ' filter: brightness(0) invert(1);' : ''}`)} />;
}

function Portada({ cal, mes }: { cal: CalendarioCompleto; mes: string }) {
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
          <span style={sx('font-size: clamp(64px, 13vw, 190px); font-weight: 600; letter-spacing: -.05em; background: linear-gradient(100deg, #A27BFF 10%, #E51E9B 90%); -webkit-background-clip: text; background-clip: text; color: transparent; padding-bottom: .06em;')}>{mes}</span>
          <span style={sx('font-size: clamp(28px, 4vw, 56px); font-weight: 300; letter-spacing: -.02em; color: rgba(255,246,242,.85); padding-bottom: .18em;')}>{cal.anio}</span>
        </h1>
        <p style={sx('margin: 26px 0 0; font-size: 17px; line-height: 1.6; color: rgba(255,246,242,.7); max-width: 52ch;')}>
          {cal.nota || 'Estas son las piezas que preparamos para este mes. Recorrelas con calma: cada una tiene su copy y podés ver todas las placas.'}
        </p>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 34px;')}>
          <span style={sx('font-size: 13px; font-weight: 500; color: #C9E265;')}>{resumenPiezas(cal.piezas)}</span>
          <a href="#feedback" style={sx('display: inline-flex; align-items: center; gap: 8px; padding: 13px 22px; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 13px; font-weight: 500;')}>Ver el calendario ↓</a>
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
          {[['feedback', 'Feedback'], ...secciones].map(([id, label]) => (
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

function Feedback() {
  return (
    <section id="feedback" className="cal-sec" style={sx('padding: 84px 56px 0; max-width: 1180px; margin: 0 auto; scroll-margin-top: 70px;')}>
      <EncabezadoSeccion titulo="Dinámica de feedback" dato="Antes de revisar" />
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 10px;')}>
        {FEEDBACK.map((t, i) => (
          <div key={t} style={sx('display: flex; flex-direction: column; gap: 14px; padding: 20px; border-radius: 18px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.08);')}>
            <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .12em; color: #5B10E8;')}>{String(i + 1).padStart(2, '0')}</span>
            <span style={sx('font-size: 14.5px; line-height: 1.5;')}>{t}</span>
          </div>
        ))}
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 10px; margin-top: 10px;')}>
        <p style={sx('margin: 0; padding: 20px 22px; border-radius: 18px; background: rgba(91,16,232,.06); border: 1px solid rgba(91,16,232,.15); font-size: 14.5px; line-height: 1.6;')}>Esto evita que se acumulen cambios y agiliza los tiempos de diseño.</p>
        <p style={sx('margin: 0; padding: 20px 22px; border-radius: 18px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.08); font-size: 14.5px; line-height: 1.6; color: #6E6873;')}><strong style={sx('color: #221F26; font-weight: 500;')}>Recomendación:</strong> dedicarle al feedback el tiempo que merece garantiza mejores resultados. Te invitamos a estar abierto a las sugerencias del equipo: su experiencia está al servicio de tu marca.</p>
      </div>
    </section>
  );
}

function Pieza({ p, n, etiqueta, ratio, abrir }: { p: CalendarioPieza; n: number; etiqueta: string; ratio: string; abrir: (lb: Lightbox) => void }) {
  const vertical = ratio === '9 / 16';
  return (
    <article className="cal-pieza" style={sx(`display: grid; grid-template-columns: ${vertical ? 'minmax(0, 340px)' : 'minmax(0, 460px)'} minmax(0, 1fr); gap: 44px; align-items: start; padding: 26px; border-radius: 28px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.07); box-shadow: 0 30px 60px -48px rgba(34,31,38,.45);`)}>
      <Visor p={p} ratio={ratio} etiquetaPrimera={p.tipo === 'reel' && !p.video_url && p.imagenes.length > 1 ? 'PORTADA' : undefined} abrir={abrir} />
      <div style={sx('display: flex; flex-direction: column; gap: 14px; padding: 8px 4px; min-width: 0;')}>
        <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>{etiqueta.toUpperCase()} {String(n).padStart(2, '0')}{p.fecha ? ` · ${p.fecha}` : ''}{p.imagenes.length > 1 && p.tipo !== 'reel' ? ` · ${p.imagenes.length} PLACAS` : ''}</span>
        {p.titulo && <h3 style={sx('margin: 0; font-size: clamp(22px, 2.4vw, 30px); line-height: 1.15; font-weight: 600; letter-spacing: -.025em; text-wrap: balance;')}>{p.titulo}</h3>}
        <Copy texto={p.copy} />
      </div>
    </article>
  );
}

function Copy({ texto }: { texto: string }) {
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

/** Carrusel deslizable de las placas, con flechas, contador y puntos. */
function Visor({ p, ratio, etiquetaPrimera, abrir }: { p: CalendarioPieza; ratio: string; etiquetaPrimera?: string; abrir: (lb: Lightbox) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const total = p.imagenes.length;
  const ir = (n: number) => { const el = ref.current; if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' }); };
  const FLECHA = 'position: absolute; top: 50%; transform: translateY(-50%); width: 38px; height: 38px; display: grid; place-items: center; border: 0; border-radius: 100px; background: rgba(255,255,255,.92); color: #221F26; font-size: 15px; cursor: pointer; box-shadow: 0 6px 18px -8px rgba(0,0,0,.4);';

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
        <div ref={ref} className="sin-barra" onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} style={sx('display: flex; width: 100%; height: 100%; overflow-x: auto; scroll-snap-type: x mandatory;')}>
          {p.imagenes.map((src, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`${p.titulo} — ${k + 1}`} loading={k === 0 ? 'eager' : 'lazy'} onClick={() => abrir({ imagenes: p.imagenes, i: k, titulo: p.titulo })} style={sx('flex: 0 0 100%; width: 100%; height: 100%; object-fit: cover; scroll-snap-align: start; cursor: zoom-in;')} />
          ))}
        </div>
        {etiquetaPrimera && i === 0 && <span style={sx('position: absolute; left: 14px; top: 14px; font-size: 9.5px; font-weight: 600; letter-spacing: .16em; color: #FFFFFF; background: rgba(34,31,38,.55); padding: 5px 10px; border-radius: 100px;')}>{etiquetaPrimera}</span>}
        {total > 1 && (
          <>
            <span style={sx('position: absolute; right: 14px; top: 14px; font-size: 11px; font-weight: 600; color: #FFFFFF; background: rgba(34,31,38,.55); padding: 5px 10px; border-radius: 100px;')}>{i + 1} / {total}</span>
            {i > 0 && <button type="button" aria-label="Anterior" onClick={() => ir(i - 1)} style={sx(FLECHA + ' left: 12px;')}>←</button>}
            {i < total - 1 && <button type="button" aria-label="Siguiente" onClick={() => ir(i + 1)} style={sx(FLECHA + ' right: 12px;')}>→</button>}
          </>
        )}
      </div>
      {total > 1 && (
        <div style={sx('display: flex; justify-content: center; gap: 6px;')}>
          {p.imagenes.map((src, k) => (
            <button key={src} type="button" aria-label={`Ir a la placa ${k + 1}`} onClick={() => ir(k)} style={sx(`width: ${k === i ? 20 : 7}px; height: 7px; padding: 0; border: 0; border-radius: 100px; background: ${k === i ? '#5B10E8' : 'rgba(34,31,38,.18)'}; cursor: pointer; transition: width .2s ease;`)} />
          ))}
        </div>
      )}
    </div>
  );
}

function Historias({ piezas, abrir }: { piezas: CalendarioPieza[]; abrir: (lb: Lightbox) => void }) {
  const todas = piezas.flatMap((p) => p.imagenes.map((src) => ({ src, titulo: p.titulo })));
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 28px;')}>
      {piezas.map((p, n) => (
        <div key={p.id} style={sx('display: flex; flex-direction: column; gap: 14px;')}>
          {piezas.length > 1 && (
            <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>HISTORIA {String(n + 1).padStart(2, '0')}{p.titulo ? <span style={sx('color: #6E6873; letter-spacing: 0; font-weight: 500; font-size: 13px;')}> · {p.titulo}</span> : null}</span>
          )}
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(min(46%, 200px), 1fr)); gap: 14px;')}>
            {p.imagenes.map((src) => (
              <Tarjeta key={src} onClick={() => abrir({ imagenes: todas.map((t) => t.src), i: todas.findIndex((t) => t.src === src), titulo: p.titulo })}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={p.titulo || 'Historia'} loading="lazy" style={sx('display: block; width: 100%; aspect-ratio: 9 / 16; object-fit: cover;')} />
              </Tarjeta>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Tarjeta({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <HButton onClick={onClick} s="display: block; padding: 0; border: 0; border-radius: 18px; overflow: hidden; background: #FFFFFF; cursor: zoom-in; box-shadow: 0 20px 40px -30px rgba(34,31,38,.5); transition: transform .2s ease;" h="transform: translateY(-4px);">{children}</HButton>
  );
}

/** Vista a pantalla completa de una placa, con flechas y Esc para cerrar. */
function VisorGrande({ lb, setLb }: { lb: Lightbox; setLb: (lb: Lightbox | null) => void }) {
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
      <button type="button" aria-label="Anterior" onClick={(e) => { e.stopPropagation(); mover(-1); }} style={sx(BTN + (lb.i === 0 ? ' visibility: hidden;' : ''))}>←</button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={lb.imagenes[lb.i]} alt={lb.titulo} onClick={(e) => e.stopPropagation()} style={sx('max-width: min(86vw, 900px); max-height: 88vh; border-radius: 16px; object-fit: contain; box-shadow: 0 40px 90px -30px rgba(0,0,0,.6); animation: pop .18s ease;')} />
      <button type="button" aria-label="Siguiente" onClick={(e) => { e.stopPropagation(); mover(1); }} style={sx(BTN + (lb.i === lb.imagenes.length - 1 ? ' visibility: hidden;' : ''))}>→</button>
      <span style={sx('position: fixed; top: 20px; left: 50%; transform: translateX(-50%); font-size: 12px; font-weight: 600; color: rgba(255,255,255,.75);')}>{lb.i + 1} / {lb.imagenes.length}</span>
      <button type="button" aria-label="Cerrar" onClick={() => setLb(null)} style={sx(BTN + ' position: fixed; top: 16px; right: 16px; width: 40px; height: 40px; font-size: 15px;')}>✕</button>
    </div>
  );
}

function Cierre() {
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
