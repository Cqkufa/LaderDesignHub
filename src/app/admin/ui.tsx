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

/** Varias imágenes en orden (placas de un carrusel, historias): subir, reordenar y quitar. */
export function SubirVarias({ valor, onChange, carpeta, etiqueta, ayuda, ratio = '4 / 5' }: { valor: string[]; onChange: (urls: string[]) => void; carpeta: string; etiqueta: string; ayuda?: string; ratio?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState('');
  const [error, setError] = useState('');

  async function subir(lista: FileList | File[]) {
    // Se ordenan por nombre para respetar 01, 02, 03… al subir varias juntas.
    const archivos = [...lista].filter((f) => f.type.startsWith('image/')).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!archivos.length) return;
    setError('');
    const supabase = createClient();
    const nuevas: string[] = [];
    for (const [k, f] of archivos.entries()) {
      setSubiendo(`Subiendo ${k + 1} de ${archivos.length}…`);
      const ext = f.name.split('.').pop()?.toLowerCase() || 'png';
      const path = `${carpeta}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('archivos').upload(path, f, { contentType: f.type, cacheControl: '31536000' });
      if (error) { setError(`${f.name}: ${error.message}`); break; }
      nuevas.push(supabase.storage.from('archivos').getPublicUrl(path).data.publicUrl);
    }
    setSubiendo('');
    onChange([...valor, ...nuevas]);
  }
  const mover = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= valor.length) return;
    const n = [...valor];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };

  return (
    <div style={sx('display: flex; flex-direction: column; gap: 8px;')}>
      <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .1em; color: #6E6873;')}>{etiqueta.toUpperCase()} · {valor.length}</span>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); subir(e.dataTransfer.files); }}
        style={sx('display: flex; flex-wrap: wrap; gap: 10px; padding: 12px; border: 1px dashed rgba(34,31,38,.2); border-radius: 14px; background: #FFF6F2;')}
      >
        {valor.map((src, i) => (
          <div key={src} style={sx('display: flex; flex-direction: column; gap: 4px; width: 92px;')}>
            <span style={sx(`position: relative; display: block; width: 92px; aspect-ratio: ${ratio}; border-radius: 8px; border: 1px solid rgba(34,31,38,.1); background: #FFFFFF center / cover no-repeat url("${src}");`)}>
              <span style={sx('position: absolute; left: 4px; top: 4px; font-size: 10px; font-weight: 600; color: #FFFFFF; background: rgba(34,31,38,.6); border-radius: 6px; padding: 1px 5px;')}>{i + 1}</span>
            </span>
            <span style={sx('display: flex; justify-content: space-between;')}>
              <button type="button" title="Mover antes" onClick={() => mover(i, -1)} style={sx(BTN_MINI + ' width: 26px; height: 24px; font-size: 10px;' + (i === 0 ? ' opacity: .3;' : ''))}>◀</button>
              <button type="button" title="Quitar" onClick={() => onChange(valor.filter((_, k) => k !== i))} style={sx(BTN_MINI + ' width: 26px; height: 24px; font-size: 10px;')}>✕</button>
              <button type="button" title="Mover después" onClick={() => mover(i, 1)} style={sx(BTN_MINI + ' width: 26px; height: 24px; font-size: 10px;' + (i === valor.length - 1 ? ' opacity: .3;' : ''))}>▶</button>
            </span>
          </div>
        ))}
        <button type="button" onClick={() => input.current?.click()} style={sx(`width: 92px; aspect-ratio: ${ratio}; display: grid; place-items: center; border: 1px dashed rgba(91,16,232,.4); border-radius: 8px; background: #FFFFFF; color: #5B10E8; font-size: 12px; font-weight: 500; cursor: pointer; text-align: center; padding: 6px;`)}>{subiendo || '+ Sumar imágenes'}</button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) subir(e.target.files); e.target.value = ''; }} />
      </div>
      <span style={sx('font-size: 11.5px; color: #A8A2AE;')}>{ayuda ?? 'Arrastrá varias juntas: se ordenan por nombre de archivo (01, 02, 03…).'}</span>
      <Aviso texto={error} />
    </div>
  );
}
