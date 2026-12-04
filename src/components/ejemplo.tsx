'use client';

import { useEffect } from 'react';
import type { Prompt } from '@/lib/types';
import { HButton, sx, useCopiar } from './ui';

/** Pop-up con el ejemplo de un prompt: imagen original (si hay) y video del resultado. */
export function ModalEjemplo({ p, cerrar }: { p: Prompt; cerrar: () => void }) {
  const { copiado, copiar } = useCopiar();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [cerrar]);

  const ETIQ = 'position: absolute; left: 12px; top: 12px; z-index: 1; font-size: 9.5px; font-weight: 600; letter-spacing: .16em; color: #FFFFFF; background: rgba(34,31,38,.55); padding: 5px 10px; border-radius: 100px; pointer-events: none;';
  const MEDIA = 'display: block; width: 100%; height: 100%; max-height: 68vh; object-fit: contain; background: #221F26;';

  return (
    <div onClick={cerrar} className="visor-fondo" style={sx('position: fixed; inset: 0; z-index: 95; background: rgba(34,31,38,.55); backdrop-filter: blur(3px); animation: fade .16s ease; display: flex; justify-content: center; align-items: center; padding: 4vh 20px;')}>
      <div role="dialog" aria-label={`Ejemplo: ${p.nombre}`} onClick={(e) => e.stopPropagation()} className="visor" style={sx('width: 100%; max-width: 980px; max-height: 100%; overflow: auto; display: flex; flex-direction: column; gap: 16px; padding: 20px 22px 22px; background: #FFFFFF; border-radius: 22px; box-shadow: 0 40px 90px -30px rgba(34,31,38,.55); animation: pop .18s ease;')}>
        <div style={sx('display: flex; align-items: center; gap: 12px;')}>
          <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;')}>
            <span style={sx('font-size: 10px; font-weight: 600; letter-spacing: .14em; color: #5B10E8;')}>EJEMPLO · {p.tool.toUpperCase()}</span>
            <span style={sx('font-size: 18px; font-weight: 500; letter-spacing: -.015em;')}>{p.nombre}</span>
          </span>
          <HButton onClick={() => copiar(p.prompt, 'p')} s="padding: 9px 16px; border: 0; border-radius: 100px; background: #221F26; color: #FFF6F2; font-size: 11px; font-weight: 600; letter-spacing: .1em; cursor: pointer; white-space: nowrap;" h="background: #5B10E8;">{copiado === 'p' ? '✓ COPIADO' : 'COPIAR PROMPT'}</HButton>
          <HButton onClick={cerrar} title="Cerrar (Esc)" s="flex: 0 0 34px; width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid rgba(34,31,38,.12); border-radius: 100px; background: transparent; font-size: 14px; color: #6E6873; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">✕</HButton>
        </div>

        <div style={sx(`display: grid; grid-template-columns: ${p.imagen_antes ? 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' : '1fr'}; gap: 10px;`)}>
          {p.imagen_antes && (
            <div style={sx('position: relative; border-radius: 16px; overflow: hidden;')}>
              <span style={sx(ETIQ)}>ANTES · IMAGEN</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.imagen_antes} alt={`${p.nombre}: imagen original`} style={sx(MEDIA)} />
            </div>
          )}
          <div style={sx('position: relative; border-radius: 16px; overflow: hidden;')}>
            <span style={sx(ETIQ)}>DESPUÉS · RESULTADO</span>
            <video src={p.video_despues!} autoPlay muted loop playsInline controls style={sx(MEDIA)} />
          </div>
        </div>

        <p style={sx('margin: 0; padding: 14px 16px; border-radius: 14px; background: #FFF6F2; font-size: 13px; line-height: 1.6; color: #6E6873;')}>{p.prompt}</p>
      </div>
    </div>
  );
}
