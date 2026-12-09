'use client';

import { useState } from 'react';
import { HButton, sx } from '@/components/ui';
import { nombreMes, resumenPiezas } from '@/lib/meses';
import type { CalendarioCompleto, CalendarioPieza } from '@/lib/types';
import { Cierre, Copy, LogoLader, VisorGrande, type Lightbox } from './presentacion';

// Vista B (en prueba): portada clara, grilla "el mes de un vistazo" y cada pieza
// como una tira con todas sus placas a la vista; el copy queda en un desplegable.

const ETIQUETA: Record<string, string> = { carrusel: 'Carrusel', post: 'Posteo', reel: 'Reel', historia: 'Historias' };
const ORDEN = ['carrusel', 'post', 'reel', 'historia'];

export function PresentacionB({ cal }: { cal: CalendarioCompleto }) {
  const [lb, setLb] = useState<Lightbox | null>(null);
  const mes = nombreMes(cal.mes);
  const piezas = [...cal.piezas].sort((a, b) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo) || a.orden - b.orden);
  const numero = (p: CalendarioPieza) => piezas.filter((x) => x.tipo === p.tipo).indexOf(p) + 1;
  const deFeed = piezas.filter((p) => p.tipo !== 'historia' && p.imagenes.length);

  return (
    <div style={sx('background: #FFF6F2; color: #221F26; min-height: 100vh;')}>
      <header className="cal-sec" style={sx('position: relative; overflow: hidden; padding: 30px 56px 70px;')}>
        <div style={sx('position: absolute; inset: 0; pointer-events: none; background-repeat: no-repeat; background-image: radial-gradient(40% 50% at 90% 10%, rgba(122,43,255,.14), rgba(122,43,255,0) 70%), radial-gradient(35% 45% at 0% 100%, rgba(229,30,155,.10), rgba(229,30,155,0) 70%);')} />
        <div style={sx('position: relative; max-width: 1180px; margin: 0 auto;')}>
          <div style={sx('display: flex; align-items: center; justify-content: space-between; gap: 16px;')}>
            <LogoLader alto={24} />
            <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .22em; color: #A8A2AE;')}>CALENDARIO DE CONTENIDOS</span>
          </div>
          <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 28px; margin-top: 70px;')}>
            <div>
              <p style={sx('margin: 0 0 14px; display: flex; align-items: center; gap: 10px; font-size: 13.5px; color: #6E6873;')}>
                {cal.marca.logo_url && <span style={sx(`width: 30px; height: 30px; border-radius: 100px; border: 1px solid rgba(34,31,38,.08); background: #FFFFFF center / contain no-repeat url("${cal.marca.logo_url}");`)} />}
                {cal.marca.nombre}
              </p>
              <h1 style={sx('margin: 0; font-size: clamp(56px, 10vw, 140px); line-height: .9; font-weight: 600; letter-spacing: -.05em;')}>
                {mes}<span style={sx('color: #5B10E8;')}>.</span>
              </h1>
            </div>
            <div style={sx('display: flex; flex-direction: column; align-items: flex-end; gap: 6px; text-align: right;')}>
              <span style={sx('font-size: 44px; font-weight: 300; letter-spacing: -.03em; color: #A8A2AE;')}>{cal.anio}</span>
              <span style={sx('font-size: 13px; font-weight: 500; color: #5B10E8;')}>{resumenPiezas(cal.piezas)}</span>
            </div>
          </div>
          {cal.nota && <p style={sx('margin: 28px 0 0; font-size: 16px; line-height: 1.6; color: #6E6873; max-width: 56ch;')}>{cal.nota}</p>}
        </div>
      </header>

      {deFeed.length > 0 && (
        <section className="cal-sec" style={sx('padding: 0 56px;')}>
          <div style={sx('max-width: 1180px; margin: 0 auto; padding: 36px; border-radius: 30px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.07);')}>
            <div style={sx('display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 20px;')}>
              <h2 style={sx('margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -.02em;')}>El mes de un vistazo</h2>
              <span style={sx('font-size: 12px; color: #A8A2AE;')}>Tocá una pieza para verla en detalle</span>
            </div>
            <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(min(30%, 190px), 1fr)); gap: 6px;')}>
              {deFeed.map((p) => (
                <a key={p.id} href={`#p-${p.id}`} style={sx('position: relative; display: block; aspect-ratio: 4 / 5; border-radius: 6px; overflow: hidden; background: #F3ECE8;')}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imagenes[0]} alt={p.titulo} loading="lazy" style={sx('width: 100%; height: 100%; object-fit: cover; display: block;')} />
                  <span style={sx('position: absolute; left: 8px; top: 8px; font-size: 9.5px; font-weight: 600; letter-spacing: .12em; color: #FFFFFF; background: rgba(34,31,38,.55); padding: 4px 8px; border-radius: 100px;')}>
                    {p.tipo === 'reel' ? '▶ ' : ''}{ETIQUETA[p.tipo].toUpperCase()} {String(numero(p)).padStart(2, '0')}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <main className="cal-sec" style={sx('padding: 20px 56px 0;')}>
        <div style={sx('max-width: 1180px; margin: 0 auto; display: flex; flex-direction: column;')}>
          {piezas.map((p) => <Tira key={p.id} p={p} n={numero(p)} abrir={setLb} />)}
        </div>
      </main>

      <Cierre />
      {lb && <VisorGrande lb={lb} setLb={setLb} />}
    </div>
  );
}

function Tira({ p, n, abrir }: { p: CalendarioPieza; n: number; abrir: (lb: Lightbox) => void }) {
  const [verCopy, setVerCopy] = useState(false);
  const vertical = p.tipo === 'reel' || p.tipo === 'historia';
  return (
    <article id={`p-${p.id}`} style={sx('padding: 64px 0 8px; border-bottom: 1px solid rgba(34,31,38,.09); scroll-margin-top: 20px;')}>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 22px;')}>
        <div style={sx('display: flex; align-items: flex-end; gap: 20px; min-width: 0;')}>
          <span style={sx('font-size: clamp(40px, 5vw, 64px); line-height: .85; font-weight: 600; letter-spacing: -.05em; color: rgba(91,16,232,.18);')}>{String(n).padStart(2, '0')}</span>
          <span style={sx('display: flex; flex-direction: column; gap: 6px; min-width: 0;')}>
            <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>{ETIQUETA[p.tipo].toUpperCase()}{p.fecha ? ` · ${p.fecha}` : ''}{p.imagenes.length > 1 && p.tipo !== 'reel' ? ` · ${p.imagenes.length} ${p.tipo === 'historia' ? 'HISTORIAS' : 'PLACAS'}` : ''}</span>
            {p.titulo && <h2 style={sx('margin: 0; font-size: clamp(20px, 2.4vw, 28px); line-height: 1.2; font-weight: 600; letter-spacing: -.02em; max-width: 30ch; text-wrap: balance;')}>{p.titulo}</h2>}
          </span>
        </div>
        {p.copy.trim() && (
          <HButton onClick={() => setVerCopy(!verCopy)} s="display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; font-size: 12.5px; font-weight: 500; color: #221F26; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">
            {verCopy ? 'Ocultar copy' : 'Ver copy'} <span style={sx(`display: inline-block; transition: transform .15s ease; transform: rotate(${verCopy ? 180 : 0}deg);`)}>⌄</span>
          </HButton>
        )}
      </div>

      {p.video_url ? (
        <video src={p.video_url} poster={p.imagenes[0]} controls playsInline style={sx('display: block; height: min(70vh, 560px); max-width: 100%; border-radius: 16px; background: #221F26;')} />
      ) : (
        <div className="sin-barra" style={sx('display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x proximity; padding-bottom: 6px;')}>
          {p.imagenes.map((src, k) => (
            <figure key={src} style={sx('flex: 0 0 auto; margin: 0; display: flex; flex-direction: column; gap: 8px; scroll-snap-align: start;')}>
              <HButton onClick={() => abrir({ imagenes: p.imagenes, i: k, titulo: p.titulo })} s={`display: block; padding: 0; border: 0; border-radius: 14px; overflow: hidden; background: #F3ECE8; cursor: zoom-in; height: ${vertical ? 'clamp(300px, 46vw, 440px)' : 'clamp(260px, 34vw, 360px)'}; aspect-ratio: ${vertical ? '9 / 16' : '4 / 5'}; box-shadow: 0 18px 36px -28px rgba(34,31,38,.5); transition: transform .2s ease;`} h="transform: translateY(-3px);">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${p.titulo} — ${k + 1}`} loading="lazy" style={sx('width: 100%; height: 100%; object-fit: cover; display: block;')} />
              </HButton>
              <figcaption style={sx('font-size: 11px; font-weight: 500; color: #A8A2AE;')}>{p.tipo === 'reel' && k === 0 ? 'Portada' : String(k + 1).padStart(2, '0')}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {verCopy && (
        <div style={sx('margin-top: 18px; padding: 24px 26px; border-radius: 20px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.07); animation: up .2s ease; max-width: 760px;')}>
          <Copy texto={p.copy} />
        </div>
      )}
      {!p.copy.trim() && p.tipo !== 'historia' && <p style={sx('margin: 14px 0 0; font-size: 12.5px; color: #A8A2AE;')}>El copy de esta pieza se suma en breve.</p>}
    </article>
  );
}
