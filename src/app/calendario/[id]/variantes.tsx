'use client';

import { useRef, useState } from 'react';
import { HButton, sx } from '@/components/ui';
import { nombreMes, resumenPiezas } from '@/lib/meses';
import type { CalendarioCompleto, CalendarioPieza } from '@/lib/types';
import { Chevron, Cierre, Copy, LogoLader, VisorGrande, type Lightbox } from './presentacion';

// Diagramaciones alternativas del calendario, en prueba (?vista=instagram | visor | slides).

const OSCURO = '#1D1825';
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

/* ───────────── 2 · Visor: todo en una pantalla, lista a la izquierda ───────────── */

export function VistaVisor({ cal }: { cal: CalendarioCompleto }) {
  const lista = numerar(cal.piezas);
  const [sel, setSel] = useState(0);
  const [lb, setLb] = useState<Lightbox | null>(null);
  const actual = lista[sel];
  if (!actual) return null;
  const grupos = ORDEN.map((t) => ({ t, items: lista.map((x, k) => ({ ...x, k })).filter((x) => x.p.tipo === t) })).filter((g) => g.items.length);
  return (
    <div style={sx(`min-height: 100vh; background: ${OSCURO}; color: #FFF6F2; display: flex; flex-direction: column;`)}>
      <header style={sx('display: flex; align-items: center; gap: 18px; padding: 20px 32px; border-bottom: 1px solid rgba(255,246,242,.08);')}>
        <LogoLader alto={20} claro />
        <span style={sx('width: 1px; height: 18px; background: rgba(255,246,242,.15);')} />
        <span style={sx('display: inline-flex; align-items: center; gap: 10px; font-size: 13.5px;')}><LogoMarca url={cal.marca.logo_url} tam={26} />{cal.marca.nombre}</span>
        <span style={sx('flex: 1;')} />
        <span style={sx('font-size: 13.5px; font-weight: 500;')}>{nombreMes(cal.mes)} {cal.anio}</span>
        <span style={sx('font-size: 12px; color: #C9E265;')}>{resumenPiezas(cal.piezas)}</span>
      </header>
      <div className="v-visor" style={sx('flex: 1; display: grid; grid-template-columns: 280px minmax(0, 1fr) 380px; min-height: 0;')}>
        <aside className="sin-barra" style={sx('padding: 22px 16px; border-right: 1px solid rgba(255,246,242,.08); overflow-y: auto; max-height: calc(100vh - 67px); position: sticky; top: 0;')}>
          {grupos.map((g) => (
            <div key={g.t} style={sx('margin-bottom: 22px;')}>
              <span style={sx('display: block; padding: 0 10px 8px; font-size: 10.5px; font-weight: 600; letter-spacing: .18em; color: rgba(255,246,242,.45);')}>{(g.t === 'carrusel' ? 'CARRUSELES' : g.t === 'reel' ? 'REELS' : g.t === 'historia' ? 'HISTORIAS' : 'POSTEOS')}</span>
              {g.items.map(({ p, n, k }) => (
                <HButton key={p.id} onClick={() => setSel(k)} s={`width: 100%; display: flex; align-items: center; gap: 12px; padding: 8px 10px; border: 0; border-radius: 14px; background: ${k === sel ? 'rgba(255,246,242,.1)' : 'transparent'}; color: inherit; text-align: left; cursor: pointer;`} h="background: rgba(255,246,242,.07);">
                  <span style={sx(`flex: none; width: 42px; aspect-ratio: ${vertical(p) ? '9 / 16' : '4 / 5'}; max-height: 58px; border-radius: 8px; background: #3A3342 center / cover no-repeat url("${p.imagenes[0]}");`)} />
                  <span style={sx('display: flex; flex-direction: column; gap: 3px; min-width: 0;')}>
                    <span style={sx(`font-size: 10.5px; font-weight: 600; letter-spacing: .12em; color: ${k === sel ? '#A27BFF' : 'rgba(255,246,242,.45)'};`)}>{dos(n)}</span>
                    <span style={sx(`font-size: 13px; line-height: 1.3; color: ${k === sel ? '#FFF6F2' : 'rgba(255,246,242,.7)'}; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;`)}>{p.titulo}</span>
                  </span>
                </HButton>
              ))}
            </div>
          ))}
        </aside>
        <main style={sx('display: flex; align-items: center; justify-content: center; padding: 34px 40px; background: radial-gradient(60% 60% at 50% 40%, rgba(122,43,255,.16), rgba(122,43,255,0) 70%);')}>
          <div key={actual.p.id} style={sx(`width: 100%; max-width: ${vertical(actual.p) ? 330 : 520}px; animation: fade .25s ease;`)}>
            <Placas p={actual.p} ratio={vertical(actual.p) ? '9 / 16' : '4 / 5'} radio={18} claro abrir={setLb} />
          </div>
        </main>
        <section className="sin-barra" style={sx('padding: 34px 30px; border-left: 1px solid rgba(255,246,242,.08); overflow-y: auto; max-height: calc(100vh - 67px); background: #FFF6F2; color: #221F26; display: flex; flex-direction: column; gap: 14px;')}>
          <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>{actual.etiqueta.toUpperCase()} {dos(actual.n)}{actual.p.imagenes.length > 1 && actual.p.tipo !== 'reel' ? ` · ${actual.p.imagenes.length} PLACAS` : ''}</span>
          <h2 style={sx('margin: 0; font-size: 26px; line-height: 1.15; font-weight: 600; letter-spacing: -.025em; text-wrap: balance;')}>{actual.p.titulo}</h2>
          <Copy texto={actual.p.copy} />
          <div style={sx('flex: 1;')} />
          <div style={sx('display: flex; gap: 10px; padding-top: 18px;')}>
            <HButton onClick={() => setSel(Math.max(0, sel - 1))} s="flex: 1; padding: 12px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: transparent; font-size: 12.5px; font-weight: 500; cursor: pointer; color: #221F26;" h="border-color: #5B10E8; color: #5B10E8;">← Anterior</HButton>
            <HButton onClick={() => setSel(Math.min(lista.length - 1, sel + 1))} s="flex: 1; padding: 12px; border: 0; border-radius: 100px; background: #221F26; color: #FFF6F2; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="background: #5B10E8;">Siguiente →</HButton>
          </div>
        </section>
      </div>
      {lb && <VisorGrande lb={lb} setLb={setLb} />}
    </div>
  );
}

/* ───────────── 3 · Slides: una pieza por pantalla, con los colores de la marca ───────────── */

export function VistaSlides({ cal }: { cal: CalendarioCompleto }) {
  const [lb, setLb] = useState<Lightbox | null>(null);
  const lista = numerar(cal.piezas);
  const paleta = cal.marca.colores.length ? cal.marca.colores : ['#38B2B2', '#EC6155', '#DAFFF3'];
  return (
    <div style={sx('background: #FFF6F2; color: #221F26;')}>
      <section className="cal-sec" style={sx(`min-height: 100vh; display: flex; flex-direction: column; padding: 34px 56px 48px; background: ${OSCURO}; color: #FFF6F2;`)}>
        <div style={sx('display: flex; align-items: center; justify-content: space-between;')}>
          <LogoLader alto={22} claro />
          <span style={sx('display: inline-flex; align-items: center; gap: 10px; font-size: 13px; color: rgba(255,246,242,.75);')}><LogoMarca url={cal.marca.logo_url} tam={30} />{cal.marca.nombre}</span>
        </div>
        <div style={sx('flex: 1; display: flex; flex-direction: column; justify-content: flex-end;')}>
          <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .24em; color: rgba(255,246,242,.5);')}>CALENDARIO DE CONTENIDOS · {cal.anio}</span>
          <h1 style={sx('margin: 18px 0 0; font-size: clamp(80px, 17vw, 260px); line-height: .82; font-weight: 600; letter-spacing: -.06em;')}>{nombreMes(cal.mes)}</h1>
          <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; margin-top: 46px;')}>
            {lista.map(({ p, n, etiqueta }) => (
              <a key={p.id} href={`#s-${p.id}`} style={sx('display: inline-flex; align-items: center; gap: 10px; padding: 6px 16px 6px 6px; border-radius: 100px; background: rgba(255,246,242,.08); border: 1px solid rgba(255,246,242,.12); font-size: 12.5px; color: rgba(255,246,242,.85);')}>
                <span style={sx(`width: 30px; height: 30px; border-radius: 100px; background: #3A3342 center / cover no-repeat url("${p.imagenes[0]}");`)} />{etiqueta} {dos(n)}
              </a>
            ))}
          </div>
        </div>
      </section>

      {lista.map(({ p, n, etiqueta }, k) => {
        // Tono suave del color de la marca, para que la pieza resalte sobre el fondo.
        const fondo = `color-mix(in srgb, ${paleta[k % paleta.length]} 20%, #FFF6F2)`;
        const tinta = '#221F26';
        return (
          <section key={p.id} id={`s-${p.id}`} className="cal-sec v-dos" style={sx(`min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 60px; align-items: center; padding: 70px 56px; background: ${fondo}; color: ${tinta};`)}>
            <div style={sx('display: flex; flex-direction: column; gap: 18px; max-width: 520px; justify-self: end; width: 100%;')}>
              <span style={sx('font-size: clamp(90px, 12vw, 170px); line-height: .8; font-weight: 600; letter-spacing: -.06em; opacity: .25;')}>{dos(k + 1)}</span>
              <span style={sx('font-size: 11.5px; font-weight: 600; letter-spacing: .2em; opacity: .8;')}>{etiqueta.toUpperCase()} {dos(n)}{p.imagenes.length > 1 && p.tipo !== 'reel' ? ` · ${p.imagenes.length} PLACAS` : ''}</span>
              <h2 style={sx('margin: 0; font-size: clamp(30px, 3.6vw, 48px); line-height: 1.05; font-weight: 600; letter-spacing: -.035em; text-wrap: balance;')}>{p.titulo}</h2>
              <div style={sx('margin-top: 8px; padding: 22px 24px; border-radius: 22px; background: #FFFFFF; color: #221F26; max-height: 340px; overflow-y: auto;')} className="sin-barra"><Copy texto={p.copy} /></div>
            </div>
            <div style={sx(`width: 100%; max-width: ${vertical(p) ? 340 : 500}px;`)}>
              <div style={sx('border-radius: 22px; overflow: hidden; box-shadow: 0 50px 90px -40px rgba(0,0,0,.45);')}><Placas p={p} ratio={vertical(p) ? '9 / 16' : '4 / 5'} controles={false} abrir={setLb} /></div>
              {p.imagenes.length > 1 && !p.video_url && (
                <div style={sx('display: flex; gap: 8px; margin-top: 16px; overflow-x: auto;')} className="sin-barra">
                  {p.imagenes.map((src, i) => (
                    <button key={src} type="button" onClick={() => setLb({ imagenes: p.imagenes, i, titulo: p.titulo })} style={sx(`flex: none; width: 52px; aspect-ratio: ${vertical(p) ? '9 / 16' : '4 / 5'}; padding: 0; border: 2px solid ${i === 0 ? tinta : 'transparent'}; border-radius: 9px; background: #FFFFFF center / cover no-repeat url("${src}"); cursor: zoom-in;`)} aria-label={`Placa ${i + 1}`} />
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}
      <Cierre />
      {lb && <VisorGrande lb={lb} setLb={setLb} />}
    </div>
  );
}
