'use client';

import { useRef, useState, type ReactNode } from 'react';
import { HButton, sx } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

export const BTN = 'display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 20px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap;';
export const BTN2 = 'display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 18px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; color: #221F26; font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap;';
export const BTN_MINI = 'display: inline-grid; place-items: center; width: 30px; height: 30px; border: 1px solid rgba(34,31,38,.12); border-radius: 9px; background: #FFFFFF; color: #6E6873; font-size: 12px; cursor: pointer;';

export function Boton({ children, onClick, secundario, peligro, type = 'button', cargando, disabled }: { children: ReactNode; onClick?: () => void; secundario?: boolean; peligro?: boolean; type?: 'button' | 'submit'; cargando?: boolean; disabled?: boolean }) {
  const base = secundario || peligro ? BTN2 : BTN;
  const extra = peligro ? ' color: #C8156F;' : '';
  return (
    <HButton type={type} onClick={disabled || cargando ? undefined : onClick} s={base + extra + (cargando || disabled ? ' opacity: .55; cursor: default;' : '')} h={disabled || cargando ? '' : peligro ? 'border-color: #E51E9B; background: rgba(229,30,155,.06);' : secundario ? 'border-color: #5B10E8; color: #5B10E8;' : 'background: #E51E9B;'}>
      {cargando ? 'Guardando…' : children}
    </HButton>
  );
}

export function Panel({ titulo, ayuda, children, acciones }: { titulo: string; ayuda?: string; children: ReactNode; acciones?: ReactNode }) {
  return (
    <section style={sx('margin-top: 22px; padding: 26px 28px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09); border-radius: 22px;')}>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px;')}>
        <div>
          <h2 style={sx('margin: 0; font-size: 11.5px; font-weight: 600; letter-spacing: .18em;')}>{titulo}</h2>
          {ayuda && <p style={sx('margin: 6px 0 0; font-size: 12.5px; line-height: 1.5; color: #A8A2AE; max-width: 70ch;')}>{ayuda}</p>}
        </div>
        {acciones}
      </div>
      {children}
    </section>
  );
}

export function Grilla({ children, min = 240 }: { children: ReactNode; min?: number }) {
  return <div style={sx(`display: grid; grid-template-columns: repeat(auto-fill, minmax(${min}px, 1fr)); gap: 16px;`)}>{children}</div>;
}

export function Aviso({ texto, tipo = 'error' }: { texto: string; tipo?: 'error' | 'ok' }) {
  if (!texto) return null;
  return <p style={sx(`margin: 0; font-size: 13px; font-weight: 500; color: ${tipo === 'ok' ? '#5B10E8' : '#C8156F'}; animation: fade .2s ease;`)}>{texto}</p>;
}

export const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
export const lineas = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

/** Sube un archivo al bucket "archivos" y devuelve la URL pública. */
export function Subir({ valor, onChange, carpeta, acepta, etiqueta, ayuda, vista = 'imagen' }: { valor: string | null; onChange: (url: string | null) => void; carpeta: string; acepta: string; etiqueta: string; ayuda?: string; vista?: 'imagen' | 'archivo' }) {
  const input = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState('');

  async function subir(f: File) {
    setError('');
    if (f.size > 50 * 1024 * 1024) { setError('El archivo pesa más de 50 MB.'); return; }
    setSubiendo(true);
    const ext = f.name.split('.').pop()?.toLowerCase() || 'bin';
    const path = `${carpeta}/${crypto.randomUUID()}.${ext}`;
    const supabase = createClient();
    const { error } = await supabase.storage.from('archivos').upload(path, f, { contentType: f.type, cacheControl: '31536000' });
    setSubiendo(false);
    if (error) { setError(error.message); return; }
    onChange(supabase.storage.from('archivos').getPublicUrl(path).data.publicUrl);
  }

  return (
    <div style={sx('display: flex; flex-direction: column; gap: 6px;')}>
      <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .1em; color: #6E6873;')}>{etiqueta.toUpperCase()}</span>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) subir(f); }}
        style={sx('display: flex; align-items: center; gap: 14px; padding: 12px; border: 1px dashed rgba(34,31,38,.2); border-radius: 14px; background: #FFF6F2;')}
      >
        {valor && vista === 'imagen' && <span style={sx(`flex: 0 0 64px; height: 64px; border-radius: 10px; border: 1px solid rgba(34,31,38,.08); background: #FFFFFF center / cover no-repeat url("${valor}");`)} />}
        {valor && vista === 'archivo' && <a href={valor} target="_blank" rel="noopener noreferrer" style={sx('flex: 0 0 auto; font-size: 12.5px; font-weight: 500;')}>Ver archivo ↗</a>}
        <span style={sx('flex: 1; min-width: 0; font-size: 12.5px; color: #A8A2AE;')}>{subiendo ? 'Subiendo…' : valor ? 'Arrastrá otro para reemplazar' : 'Arrastrá un archivo o elegilo'}</span>
        <button type="button" onClick={() => input.current?.click()} style={sx(BTN2 + ' padding: 8px 14px; font-size: 12px;')}>Elegir</button>
        {valor && <button type="button" onClick={() => onChange(null)} style={sx(BTN_MINI)} title="Quitar">✕</button>}
        <input ref={input} type="file" accept={acepta} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) subir(f); e.target.value = ''; }} />
      </div>
      {ayuda && <span style={sx('font-size: 11.5px; color: #A8A2AE;')}>{ayuda}</span>}
      <Aviso texto={error} />
    </div>
  );
}
