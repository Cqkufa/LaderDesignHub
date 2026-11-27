'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { HA, HButton, sx } from './ui';

/** Para un link de Google Drive/Docs, la URL que se puede embeber dentro del hub. null si no es de Google. */
export function driveEmbed(url: string, vista: 'grid' | 'list' = 'grid'): string | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (u.hostname === 'drive.google.com') {
    const carpeta = u.pathname.match(/\/folders\/([\w-]+)/)?.[1] ?? (u.pathname.startsWith('/drive') || u.pathname === '/open' ? u.searchParams.get('id') : null);
    if (carpeta && !u.pathname.includes('/file/')) return `https://drive.google.com/embeddedfolderview?id=${carpeta}#${vista}`;
    const archivo = u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1];
    if (archivo) return `https://drive.google.com/file/d/${archivo}/preview`;
  }
  if (u.hostname === 'docs.google.com') {
    const m = u.pathname.match(/^\/(document|spreadsheets|presentation)\/d\/([\w-]+)/);
    if (m) return `https://docs.google.com/${m[1]}/d/${m[2]}/preview`;
  }
  return null;
}
export const esCarpetaDrive = (url: string) => /drive\.google\.com\/.*(folders\/|[?&]id=)/.test(url);

interface Abierto { titulo: string; url: string; sub?: string }
const Ctx = createContext<(a: Abierto) => void>(() => {});

/** Abre un link: si es de Drive se ve dentro del hub, si no, en pestaña nueva. */
export function useAbrir() {
  const abrir = useContext(Ctx);
  return useCallback((e: React.MouseEvent, a: Abierto) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // pestaña nueva a pedido
    if (!driveEmbed(a.url)) return; // el <a target=_blank> hace lo suyo
    e.preventDefault();
    abrir(a);
  }, [abrir]);
}

export function DriveProvider({ children }: { children: ReactNode }) {
  const [abierto, setAbierto] = useState<Abierto | null>(null);
  return (
    <Ctx.Provider value={setAbierto}>
      {children}
      {abierto && <VisorDrive {...abierto} cerrar={() => setAbierto(null)} />}
    </Ctx.Provider>
  );
}

function VisorDrive({ titulo, url, sub, cerrar }: Abierto & { cerrar: () => void }) {
  const carpeta = esCarpetaDrive(url);
  const [vista, setVista] = useState<'grid' | 'list'>('grid');
  const src = driveEmbed(url, vista)!;

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [cerrar]);

  const BTN = 'display: inline-flex; align-items: center; gap: 6px; border: 1px solid rgba(34,31,38,.12); background: transparent; border-radius: 100px; padding: 7px 13px; font-size: 12px; font-weight: 500; color: #6E6873; cursor: pointer; white-space: nowrap;';
  const BTN_ON = 'display: inline-flex; align-items: center; gap: 6px; border: 1px solid #5B10E8; background: #5B10E8; border-radius: 100px; padding: 7px 13px; font-size: 12px; font-weight: 500; color: #FFF6F2; cursor: pointer; white-space: nowrap;';

  return (
    <div onClick={cerrar} className="visor-fondo" style={sx('position: fixed; inset: 0; z-index: 95; background: rgba(34,31,38,.42); backdrop-filter: blur(3px); animation: fade .16s ease; display: flex; justify-content: center; align-items: center; padding: 4vh 20px;')}>
      <div onClick={(e) => e.stopPropagation()} className="visor" style={sx('width: 100%; max-width: 1100px; height: 100%; max-height: 860px; display: flex; flex-direction: column; background: #FFFFFF; border-radius: 22px; box-shadow: 0 40px 90px -30px rgba(34,31,38,.55); overflow: hidden; animation: pop .18s ease;')}>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 16px 18px 16px 22px; border-bottom: 1px solid rgba(34,31,38,.08);')}>
          <span style={sx('flex: 0 0 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(34,31,38,.08); background: #FFFFFF center / 62% no-repeat url("/icons/drive.svg");')} />
          <span style={sx('flex: 1 1 200px; min-width: 0; display: flex; flex-direction: column; gap: 2px;')}>
            <span style={sx('font-size: 15px; font-weight: 500; letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')}>{titulo}</span>
            {sub && <span style={sx('font-size: 11.5px; color: #A8A2AE; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')}>{sub}</span>}
          </span>
          {carpeta && (
            <span style={sx('display: inline-flex; gap: 4px;')}>
              <button type="button" onClick={() => setVista('grid')} style={sx(vista === 'grid' ? BTN_ON : BTN)}>▦ Grilla</button>
              <button type="button" onClick={() => setVista('list')} style={sx(vista === 'list' ? BTN_ON : BTN)}>☰ Lista</button>
            </span>
          )}
          <HA href={url} s="display: inline-flex; align-items: center; gap: 6px; padding: 9px 16px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 12.5px; font-weight: 500; white-space: nowrap;" h="background: #E51E9B; color: #FFF6F2;">Abrir en Drive ↗</HA>
          <HButton onClick={cerrar} title="Cerrar (Esc)" s="width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid rgba(34,31,38,.12); border-radius: 100px; background: transparent; font-size: 14px; color: #6E6873; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">✕</HButton>
        </div>
        <iframe key={src} src={src} title={titulo} style={sx('flex: 1; width: 100%; border: 0; background: #FFF6F2;')} allow="autoplay; fullscreen" />
        <p style={sx('margin: 0; padding: 10px 22px; font-size: 11.5px; line-height: 1.5; color: #A8A2AE; border-top: 1px solid rgba(34,31,38,.08);')}>
          {carpeta ? 'Tocá un archivo para abrirlo. ' : ''}¿No ves el contenido? La carpeta tiene que estar compartida con tu cuenta de Google o con “cualquier persona con el enlace”. Si no, usá “Abrir en Drive”.
        </p>
      </div>
    </div>
  );
}
