import type { CSSProperties } from 'react';

/** Convierte un string CSS del diseño ("display: flex; gap: 8px") en un objeto de estilo de React. */
export function sx(css: string): CSSProperties {
  const out: Record<string, string> = {};
  let depth = 0, quote = '', start = 0;
  const push = (decl: string) => {
    const i = decl.indexOf(':');
    if (i < 0) return;
    const prop = decl.slice(0, i).trim();
    const val = decl.slice(i + 1).trim();
    if (!prop || !val) return;
    const key = prop.startsWith('--') ? prop : prop.replace(/^-(webkit|moz|ms)-/, (_, v) => v[0].toUpperCase() + v.slice(1) + '-').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[key] = val;
  };
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (quote) { if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ';' && depth === 0) { push(css.slice(start, i)); start = i + 1; }
  }
  push(css.slice(start));
  return out as CSSProperties;
}

export const norm = (s: string | null | undefined) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const iniciales = (n: string) => {
  const w = n.split(' ');
  return w.filter((x) => x.length > 2 || w.length === 1).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
};

export const CHIP = 'border: 1px solid rgba(34,31,38,.12); background: transparent; color: #6E6873; border-radius: 100px; padding: 7px 14px; font-size: 12.5px; font-weight: 400; cursor: pointer; font-family: Poppins, sans-serif;';
export const CHIP_ON = 'border: 1px solid #5B10E8; background: #5B10E8; color: #FFF6F2; border-radius: 100px; padding: 7px 14px; font-size: 12.5px; font-weight: 500; cursor: pointer; font-family: Poppins, sans-serif;';
export const TAB = 'display: flex; align-items: center; gap: 7px; border: 0; background: transparent; padding: 9px 14px; border-radius: 10px; font-size: 13.5px; font-weight: 400; color: #6E6873; cursor: pointer; white-space: nowrap; font-family: Poppins, sans-serif;';
export const TAB_ON = 'display: flex; align-items: center; gap: 7px; border: 0; background: rgba(91,16,232,.08); padding: 9px 14px; border-radius: 10px; font-size: 13.5px; font-weight: 500; color: #5B10E8; cursor: pointer; white-space: nowrap; font-family: Poppins, sans-serif;';

