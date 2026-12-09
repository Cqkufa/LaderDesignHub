'use client';

import { useEffect, useRef, useState } from 'react';
import { HButton, sx } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { CalendarioPieza } from '@/lib/types';
import { guardar } from '../../admin/actions';

// Edición rápida desde la presentación. Solo se muestra a quien está logueado en el hub
// (los permisos reales los aplica Supabase: un visitante no puede guardar nada).

export async function subirImagen(f: File, carpeta: string): Promise<string> {
  if (!f.type.startsWith('image/')) throw new Error('Elegí una imagen.');
  if (f.size > 50 * 1024 * 1024) throw new Error('La imagen pesa más de 50 MB.');
  const ext = f.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${carpeta}/${crypto.randomUUID()}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from('archivos').upload(path, f, { contentType: f.type, cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return supabase.storage.from('archivos').getPublicUrl(path).data.publicUrl;
}

export async function guardarPieza(id: string, cambios: Partial<Pick<CalendarioPieza, 'imagenes' | 'titulo' | 'copy'>>) {
  const r = await guardar('calendario_piezas', cambios, id);
  if (r.error) throw new Error(r.error);
}

export interface Accion { label: string; onClick: () => void; peligro?: boolean }

/** Botón con un lápiz que abre un menú de acciones. */
export function Lapiz({ acciones, ocupado, chico, titulo = 'Editar' }: { acciones: Accion[]; ocupado?: boolean; chico?: boolean; titulo?: string }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);
  const tam = chico ? 32 : 40;
  return (
    <div ref={ref} style={sx('position: relative; z-index: 5;')}>
      <HButton onClick={() => !ocupado && setAbierto(!abierto)} title={titulo}
        s={`width: ${tam}px; height: ${tam}px; display: grid; place-items: center; padding: 0; border: 1px solid rgba(34,31,38,.12); border-radius: 100px; background: ${abierto ? '#5B10E8' : '#FFFFFF'}; color: ${abierto ? '#FFF6F2' : '#221F26'}; cursor: pointer; box-shadow: 0 6px 18px -8px rgba(34,31,38,.35);`}
        h="border-color: #5B10E8; color: #5B10E8;">
        {ocupado ? <span style={sx('width: 14px; height: 14px; border-radius: 100px; border: 2px solid rgba(91,16,232,.25); border-top-color: #5B10E8; animation: girar .8s linear infinite;')} /> : <IconoLapiz tam={chico ? 14 : 16} />}
      </HButton>
      {abierto && (
        <div style={sx('position: absolute; top: calc(100% + 8px); right: 0; min-width: 210px; padding: 6px; border-radius: 16px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); box-shadow: 0 24px 50px -20px rgba(34,31,38,.45); animation: pop .15s ease;')}>
          {acciones.map((a) => (
            <HButton key={a.label} onClick={() => { setAbierto(false); a.onClick(); }}
              s={`width: 100%; display: block; padding: 10px 12px; border: 0; border-radius: 10px; background: transparent; text-align: left; font-size: 13px; font-weight: 500; color: ${a.peligro ? '#C8156F' : '#221F26'}; cursor: pointer; white-space: nowrap;`}
              h={a.peligro ? 'background: #FDE7F2;' : 'background: #F1EAFE; color: #5B10E8;'}>{a.label}</HButton>
          ))}
        </div>
      )}
    </div>
  );
}

/** Abre el selector de archivos y devuelve la imagen elegida. */
export function elegirImagen(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
}

/** Formulario para editar el título y el copy de una pieza. */
export function EditorCopy({ titulo, copy, conCopy = true, onGuardar, onCancelar }: { titulo: string; copy: string; conCopy?: boolean; onGuardar: (titulo: string, copy: string) => Promise<void>; onCancelar: () => void }) {
  const [t, setT] = useState(titulo);
  const [c, setC] = useState(copy);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const CAMPO = 'width: 100%; padding: 11px 14px; border: 1px solid rgba(34,31,38,.14); border-radius: 12px; background: #FFFFFF; font: inherit; color: #221F26; outline: none;';
  async function enviar() {
    setGuardando(true); setError('');
    try { await onGuardar(t.trim(), c); } catch (e) { setError((e as Error).message); setGuardando(false); }
  }
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 18px; background: #FBF8FF; border: 1px solid rgba(91,16,232,.18); animation: up .2s ease;')}>
      <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>EDITANDO</span>
      <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Título" style={sx(CAMPO + ' font-size: 16px; font-weight: 600;')} />
      {conCopy && <textarea value={c} onChange={(e) => setC(e.target.value)} rows={10} placeholder="Copy de la publicación, con sus hashtags" style={sx(CAMPO + ' font-size: 14px; line-height: 1.6; resize: vertical;')} />}
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 8px;')}>
        <HButton onClick={guardando ? undefined : enviar} s={`padding: 10px 20px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 12.5px; font-weight: 500; cursor: pointer; opacity: ${guardando ? '.6' : '1'};`} h="background: #E51E9B;">{guardando ? 'Guardando…' : 'Guardar'}</HButton>
        <button type="button" onClick={onCancelar} style={sx('padding: 10px 8px; border: 0; background: transparent; font-size: 12.5px; color: #6E6873; cursor: pointer;')}>Cancelar</button>
        {error && <span style={sx('font-size: 12.5px; font-weight: 500; color: #C8156F;')}>{error}</span>}
      </div>
    </div>
  );
}

function IconoLapiz({ tam }: { tam: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  );
}
