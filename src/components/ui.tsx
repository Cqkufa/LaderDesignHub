'use client';

import Link from 'next/link';
import { useInsertionEffect, useState, type ReactNode } from 'react';
import { CHIP, CHIP_ON, sx } from './sx';

export * from './sx';

type HoverProps = {
  s: string;
  h?: string;
  children?: ReactNode;
  className?: string;
  title?: string;
  onClick?: (e: React.MouseEvent) => void;
};

// El hover se resuelve con CSS (una clase por combinación) y no con estado de React:
// así al salir el mouse el estilo vuelve exacto al original, sin bordes que queden negros.
const clasesCreadas = new Set<string>();
function hash(t: string) {
  let x = 5381;
  for (let i = 0; i < t.length; i++) x = ((x << 5) + x + t.charCodeAt(i)) | 0;
  return (x >>> 0).toString(36);
}
function useHover(s: string, h?: string, className?: string) {
  const clase = h ? `hv-${hash(h)}` : '';
  useInsertionEffect(() => {
    if (!h || clasesCreadas.has(clase)) return;
    clasesCreadas.add(clase);
    const reglas = h.split(';').map((d) => d.trim()).filter(Boolean).map((d) => `${d} !important`).join('; ');
    const el = document.createElement('style');
    el.textContent = `.${clase}:hover { ${reglas}; }`;
    document.head.appendChild(el);
  }, [clase, h]);
  return { style: sx(s), className: [className, clase].filter(Boolean).join(' ') || undefined };
}

/** Elementos con el "style-hover" del diseño. */
export function HButton({ s, h, children, className, title, onClick, type = 'button' }: HoverProps & { type?: 'button' | 'submit' }) {
  return <button type={type} title={title} onClick={onClick} {...useHover(s, h, className)}>{children}</button>;
}
export function HSpan({ s, h, children, className }: HoverProps) {
  return <span {...useHover(s, h, className)}>{children}</span>;
}
export function HDiv({ s, h, children, className, onClick }: HoverProps) {
  return <div onClick={onClick} {...useHover(s, h, className)}>{children}</div>;
}
/** Link interno (navegación del hub). */
export function HLink({ s, h, children, className, href, title }: HoverProps & { href: string }) {
  return <Link href={href} title={title} {...useHover(s, h, className)}>{children}</Link>;
}
/** Link externo: siempre en pestaña nueva. */
export function HA({ s, h, children, className, href, title, onClick }: HoverProps & { href: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" title={title} onClick={onClick} {...useHover(s, h, className)}>{children}</a>;
}

export function Chips({ list, active, set }: { list: string[]; active: string; set: (v: string) => void }) {
  return <>{list.map((label) => <button key={label} type="button" onClick={() => set(label)} style={sx(label === active ? CHIP_ON : CHIP)}>{label}</button>)}</>;
}

const H1 = 'margin: 0; font-size: clamp(36px, 4.6vw, 58px); line-height: 1; font-weight: 600; letter-spacing: -.03em;';
export function Encabezado({ titulo, bajada, ancho }: { titulo: string; bajada: string; ancho: number }) {
  return (
    <>
      <h1 style={sx(H1)}>{titulo}</h1>
      <p style={sx(`margin: 18px 0 0; font-size: 17px; color: #6E6873; max-width: ${ancho}ch; text-wrap: pretty;`)}>{bajada}</p>
    </>
  );
}

const MIGA = 'border: 0; background: transparent; padding: 0; cursor: pointer; color: #A8A2AE; font-size: 11.5px; font-weight: 500;';
export function Migas({ items, actual, mb = 40 }: { items: [string, string][]; actual: string; mb?: number }) {
  return (
    <div style={sx(`display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 11.5px; font-weight: 500; color: #A8A2AE; margin-bottom: ${mb}px;`)}>
      {items.map(([label, href]) => (
        <span key={href} style={{ display: 'contents' }}>
          <HLink href={href} s={MIGA} h="color: #5B10E8;">{label}</HLink>
          <span>/</span>
        </span>
      ))}
      <span style={sx('color: #221F26;')}>{actual}</span>
    </div>
  );
}

export const H2 = 'margin: 0 0 16px; font-size: 11.5px; font-weight: 600; letter-spacing: .18em;';

/** Título de bloque con línea abajo y dato a la derecha. */
export function Bloque({ titulo, dato, children, mb = 18 }: { titulo: string; dato?: ReactNode; children?: ReactNode; mb?: number }) {
  return (
    <div style={sx(`display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: 12px; margin-bottom: ${mb}px; border-bottom: 1px solid rgba(34,31,38,.1);`)}>
      <h3 style={sx('margin: 0; font-size: 11.5px; font-weight: 600; letter-spacing: .18em;')}>{titulo}</h3>
      {dato !== undefined && <span style={sx('font-size: 11.5px; font-weight: 500; color: #A8A2AE;')}>{dato}</span>}
      {children}
    </div>
  );
}

export interface Relacionado { kind: string; titulo: string; sub: string; href: string }
export function Relacionados({ titulo, items, min = 260 }: { titulo: string; items: Relacionado[]; min?: number }) {
  if (!items.length) return null;
  return (
    <div style={sx('margin-top: 56px;')}>
      <h2 style={sx('margin: 0 0 20px; padding-top: 26px; border-top: 1px solid rgba(34,31,38,.1); font-size: 11.5px; font-weight: 600; letter-spacing: .18em;')}>{titulo}</h2>
      <div style={sx(`display: grid; grid-template-columns: repeat(auto-fill, minmax(${min}px, 1fr)); gap: 12px;`)}>
        {items.map((x) => (
          <HLink key={x.kind + x.href} href={x.href} s="display: flex; flex-direction: column; gap: 8px; padding: 20px 22px; border: 1px solid rgba(34,31,38,.09); border-radius: 18px; background: #FFFFFF; color: #221F26; cursor: pointer; text-align: left; transition: transform .18s ease;" h="transform: translateY(-3px); border-color: rgba(91,16,232,.45); color: #221F26;">
            <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>{x.kind}</span>
            <span style={sx('font-size: 15px; font-weight: 500; line-height: 1.3;')}>{x.titulo}</span>
            <span style={sx('font-size: 12px; color: #A8A2AE;')}>{x.sub}</span>
          </HLink>
        ))}
      </div>
    </div>
  );
}

/** Copia al portapapeles y avisa por un rato. */
export function useCopiar() {
  const [copiado, set] = useState('');
  const copiar = (texto: string, clave: string) => {
    navigator.clipboard?.writeText(texto).catch(() => {});
    set(clave);
    window.setTimeout(() => set((c) => (c === clave ? '' : c)), 2200);
  };
  return { copiado, copiar };
}

export const fondo = (url: string | null | undefined, fallback: string) => (url ? `center / cover no-repeat url("${url}")` : fallback);
export const logoFondo = (url: string | null | undefined, size = 'cover') => (url ? `#FFFFFF center / ${size} no-repeat url("${url}")` : '');
