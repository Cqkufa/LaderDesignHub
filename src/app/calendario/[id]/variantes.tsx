'use client';

import { useRef, useState } from 'react';
import { HButton, sx } from '@/components/ui';
import { nombreMes, resumenPiezas } from '@/lib/meses';
import type { CalendarioCompleto, CalendarioPieza } from '@/lib/types';
import { Chevron, Cierre, Copy, LogoLader, VisorGrande, type Lightbox } from './presentacion';

// Versión alternativa del calendario: el mes como se ve en el perfil de Instagram (?vista=instagram).

const ETIQUETA: Record<CalendarioPieza['tipo'], string> = { carrusel: 'Carrusel', reel: 'Reel', historia: 'Historia', post: 'Posteo' };
const ORDEN: CalendarioPieza['tipo'][] = ['carrusel', 'post', 'reel', 'historia'];

function numerar(piezas: CalendarioPieza[]) {
  const cuenta: Record<string, number> = {};
  return [...piezas]
    .sort((a, b) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo) || a.orden - b.orden)
    .map((p) => ({ p, n: (cuenta[p.tipo] = (cuenta[p.tipo] ?? 0) + 1), etiqueta: ETIQUETA[p.tipo] }));
}
const dos = (n: number) => String(n).padStart(2, '0');
const vertical = (p: CalendarioPieza) => p.tipo === 'reel' || p.tipo === 'historia';

/** Placas deslizables con controles opcionales debajo. */
function Placas({ p, ratio, radio = 0, controles = true, claro = false, abrir }: { p: CalendarioPieza; ratio: string; radio?: number; controles?: boolean; claro?: boolean; abrir?: (lb: Lightbox) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const total = p.imagenes.length;
  const ir = (n: number) => { const el = ref.current; if (el) el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' }); };
  const tinta = claro ? 'rgba(255,246,242,' : 'rgba(34,31,38,';
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 12px; width: 100%;')}>
      <div style={sx(`position: relative; aspect-ratio: ${ratio}; border-radius: ${radio}px; overflow: hidden; background: #EDE6E2;`)}>
        {p.video_url ? (
          <video src={p.video_url} poster={p.imagenes[0]} controls playsInline style={sx('width: 100%; height: 100%; object-fit: cover;')} />
        ) : (
          <div ref={ref} className="sin-barra" onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} style={sx('display: flex; width: 100%; height: 100%; overflow-x: auto; scroll-snap-type: x mandatory;')}>
            {p.imagenes.map((src, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt={`${p.titulo} — ${k + 1}`} loading={k === 0 ? 'eager' : 'lazy'} onClick={abrir ? () => abrir({ imagenes: p.imagenes, i: k, titulo: p.titulo }) : undefined} style={sx(`flex: 0 0 100%; width: 100%; height: 100%; object-fit: cover; scroll-snap-align: start;${abrir ? ' cursor: zoom-in;' : ''}`)} />
            ))}
          </div>
        )}
      </div>
      {controles && total > 1 && !p.video_url && (
        <div style={sx('display: flex; align-items: center; justify-content: center; gap: 14px;')}>
          <Flecha dir="izq" off={i === 0} claro={claro} onClick={() => ir(i - 1)} />
          <span style={sx('display: flex; gap: 5px;')}>
            {p.imagenes.map((src, k) => <button key={src} type="button" aria-label={`Placa ${k + 1}`} onClick={() => ir(k)} style={sx(`width: ${k === i ? 18 : 6}px; height: 6px; padding: 0; border: 0; border-radius: 100px; background: ${k === i ? (claro ? '#FFF6F2' : '#5B10E8') : tinta + '.2)'}; cursor: pointer; transition: width .2s ease;`)} />)}
          </span>
          <Flecha dir="der" off={i === total - 1} claro={claro} onClick={() => ir(i + 1)} />
        </div>
      )}
    </div>
  );
}

function Flecha({ dir, off, claro, onClick }: { dir: 'izq' | 'der'; off: boolean; claro?: boolean; onClick: () => void }) {
  return (
    <HButton onClick={off ? undefined : onClick} title={dir === 'izq' ? 'Anterior' : 'Siguiente'}
      s={`width: 34px; height: 34px; display: grid; place-items: center; padding: 0; border: 1px solid ${claro ? 'rgba(255,246,242,.22)' : 'rgba(34,31,38,.14)'}; border-radius: 100px; background: transparent; color: ${claro ? '#FFF6F2' : '#221F26'}; cursor: ${off ? 'default' : 'pointer'}; opacity: ${off ? '.3' : '1'};`}
      h={off ? '' : 'border-color: #A27BFF; color: #A27BFF;'}>
      <Chevron dir={dir} tam={15} />
    </HButton>
  );
}

function LogoMarca({ url, tam }: { url: string | null; tam: number }) {
  return <span style={sx(`flex: none; width: ${tam}px; height: ${tam}px; border-radius: 100px; background: #FFFFFF ${url ? `center / 78% no-repeat url("${url}")` : ''}; border: 1px solid rgba(34,31,38,.08);`)} />;
}

/* ───────────── 1 · Instagram: el mes como se va a ver en el perfil ───────────── */

export function VistaInstagram({ cal }: { cal: CalendarioCompleto }) {
  const [lb, setLb] = useState<Lightbox | null>(null);
  const lista = numerar(cal.piezas);
  const usuario = cal.marca.nombre.toLowerCase().replace(/psicóloga\s*/i, '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '.');
  return (
    <div style={sx('background: #FFF6F2; color: #221F26; min-height: 100vh;')}>
      <header className="cal-sec" style={sx('max-width: 1180px; margin: 0 auto; padding: 34px 56px 0; display: flex; align-items: center; justify-content: space-between;')}>
        <LogoLader alto={22} />
        <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .22em; color: #A8A2AE;')}>CALENDARIO DE CONTENIDOS</span>
      </header>

      <section className="cal-sec v-dos" style={sx('max-width: 1180px; margin: 0 auto; padding: 70px 56px 40px; display: grid; grid-template-columns: minmax(0, 1fr) 390px; gap: 70px; align-items: center;')}>
        <div>
          <span style={sx('display: inline-flex; align-items: center; gap: 10px; font-size: 13.5px; color: #6E6873;')}><LogoMarca url={cal.marca.logo_url} tam={30} />{cal.marca.nombre}</span>
          <h1 style={sx('margin: 22px 0 0; font-size: clamp(60px, 9vw, 128px); line-height: .9; font-weight: 600; letter-spacing: -.05em;')}>{nombreMes(cal.mes)}<br /><span style={sx('font-weight: 300; color: #A8A2AE;')}>{cal.anio}</span></h1>
          <p style={sx('margin: 28px 0 0; font-size: 17px; line-height: 1.6; color: #6E6873; max-width: 40ch;')}>Así se va a ver tu perfil este mes. Abajo está cada pieza tal cual se publica, con su copy.</p>
          <p style={sx('margin: 22px 0 0; font-size: 13px; font-weight: 600; color: #5B10E8;')}>{resumenPiezas(cal.piezas)}</p>
        </div>
        <Telefono>
          <div style={sx('padding: 14px 14px 10px; display: flex; align-items: center; gap: 14px;')}>
            <LogoMarca url={cal.marca.logo_url} tam={62} />
            <div style={sx('display: flex; flex-direction: column; gap: 3px; min-width: 0;')}>
              <strong style={sx('font-size: 14px; font-weight: 600;')}>{usuario}</strong>
              <span style={sx('font-size: 12px; color: #6E6873;')}>{cal.marca.nombre}</span>
            </div>
          </div>
          <div style={sx('display: flex; border-top: 1px solid rgba(34,31,38,.08); margin-top: 6px;')}>
            {['▦', '▶', '◎'].map((s, k) => <span key={s} style={sx(`flex: 1; text-align: center; padding: 9px 0; font-size: 12px; color: ${k === 0 ? '#221F26' : '#C9C3CC'}; border-bottom: 1.5px solid ${k === 0 ? '#221F26' : 'transparent'};`)}>{s}</span>)}
          </div>
          <div style={sx('display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px;')}>
            {lista.filter(({ p }) => p.tipo !== 'historia').map(({ p }) => (
              <a key={p.id} href={`#p-${p.id}`} style={sx(`position: relative; display: block; aspect-ratio: 3 / 4; background: #EDE6E2 center / cover no-repeat url("${p.imagenes[0]}");`)}>
                <span style={sx('position: absolute; top: 6px; right: 7px; font-size: 10px; color: #FFFFFF; text-shadow: 0 1px 4px rgba(0,0,0,.5);')}>{p.tipo === 'reel' ? '▶' : p.imagenes.length > 1 ? '❐' : ''}</span>
              </a>
            ))}
          </div>
        </Telefono>
      </section>

      <div className="cal-sec" style={sx('max-width: 1180px; margin: 0 auto; padding: 60px 56px 0; display: flex; flex-direction: column; gap: 90px;')}>
        {lista.map(({ p, n, etiqueta }, k) => (
          <article key={p.id} id={`p-${p.id}`} className="v-dos" style={sx(`display: grid; grid-template-columns: ${k % 2 ? 'minmax(0, 1fr) 390px' : '390px minmax(0, 1fr)'}; gap: 70px; align-items: center; scroll-margin-top: 30px;`)}>
            <div style={sx(`order: ${k % 2 ? 2 : 0};`)}>
              <Telefono>
                <div style={sx('display: flex; align-items: center; gap: 9px; padding: 10px 12px;')}>
                  <LogoMarca url={cal.marca.logo_url} tam={26} />
                  <strong style={sx('font-size: 12.5px; font-weight: 600;')}>{usuario}</strong>
                </div>
                <Placas p={p} ratio={vertical(p) ? '9 / 16' : '4 / 5'} abrir={setLb} />
                <div style={sx('padding: 4px 12px 16px; display: flex; gap: 14px; font-size: 17px; color: #221F26;')}>♡ <span>◯</span> <span>➤</span></div>
              </Telefono>
            </div>
            <div style={sx('display: flex; flex-direction: column; gap: 14px; min-width: 0;')}>
              <span style={sx('font-size: clamp(60px, 8vw, 110px); line-height: .8; font-weight: 600; letter-spacing: -.05em; color: rgba(91,16,232,.14);')}>{dos(k + 1)}</span>
              <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>{etiqueta.toUpperCase()} {dos(n)}{p.imagenes.length > 1 && p.tipo !== 'reel' ? ` · ${p.imagenes.length} PLACAS` : ''}</span>
              <h2 style={sx('margin: 0; font-size: clamp(24px, 2.6vw, 34px); line-height: 1.12; font-weight: 600; letter-spacing: -.03em; text-wrap: balance;')}>{p.titulo}</h2>
              <Copy texto={p.copy} />
            </div>
          </article>
        ))}
      </div>
      <Cierre />
      {lb && <VisorGrande lb={lb} setLb={setLb} />}
    </div>
  );
}

function Telefono({ children }: { children: React.ReactNode }) {
  return (
    <div style={sx('width: 100%; max-width: 390px; margin: 0 auto; padding: 12px; border-radius: 46px; background: #221F26; box-shadow: 0 50px 90px -50px rgba(34,31,38,.7);')}>
      <div style={sx('border-radius: 36px; overflow: hidden; background: #FFFFFF; padding-top: 26px; position: relative;')}>
        <span style={sx('position: absolute; top: 9px; left: 50%; transform: translateX(-50%); width: 86px; height: 22px; border-radius: 100px; background: #221F26;')} />
        {children}
      </div>
    </div>
  );
}
