'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { HButton, sx } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { CalendarioPieza } from '@/lib/types';
import { eliminarPieza, editarPieza, urlSubida, type Acceso } from './acciones';

// Edición rápida desde la presentación: para el equipo logueado o la CM con su link privado.
// Los permisos se validan en el servidor (acciones.ts): un visitante no puede guardar nada.

export type Modo = 'cliente' | 'cm' | 'equipo';
export const AccesoCtx = createContext<Acceso & { modo: Modo }>({ calId: '', token: null, modo: 'cliente' });
export const useAcceso = () => useContext(AccesoCtx);

export async function subirImagen(f: File, acc: Acceso): Promise<string> {
  if (!f.type.startsWith('image/')) throw new Error('Elegí una imagen.');
  if (f.size > 50 * 1024 * 1024) throw new Error('La imagen pesa más de 50 MB.');
  const ext = f.name.split('.').pop()?.toLowerCase() || 'jpg';
  const r = await urlSubida(acc, ext);
  if (r.error || !r.path) throw new Error(r.error ?? 'No se pudo subir.');
  const supabase = createClient();
  const { error } = r.token
    ? await supabase.storage.from('archivos').uploadToSignedUrl(r.path, r.token, f, { contentType: f.type, cacheControl: '31536000' })
    : await supabase.storage.from('archivos').upload(r.path, f, { contentType: f.type, cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return r.url ?? supabase.storage.from('archivos').getPublicUrl(r.path).data.publicUrl;
}

export async function guardarPieza(acc: Acceso, id: string, cambios: Partial<Pick<CalendarioPieza, 'imagenes' | 'titulo' | 'copy'>>) {
  const r = await editarPieza(acc, id, cambios);
  if (r.error) throw new Error(r.error);
}

export async function borrarPieza(acc: Acceso, id: string) {
  const r = await eliminarPieza(acc, id);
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
export async function elegirImagen(): Promise<File | null> {
  return (await elegirImagenes(false))[0] ?? null;
}
export function elegirImagenes(varias = true): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = varias;
    input.onchange = () => resolve(Array.from(input.files ?? []));
    input.click();
  });
}

/** Panel único para editar una pieza: título, copy y placas (reordenar, reemplazar, agregar, quitar). */
export function EditorPieza({ pieza, nombre, nombrePlaca, conCopy = true, onGuardado, onEliminado, onCerrar }: {
  pieza: CalendarioPieza; nombre: string; nombrePlaca: string; conCopy?: boolean;
  onGuardado: (p: CalendarioPieza) => void; onEliminado: () => void; onCerrar: () => void;
}) {
  const acc = useAcceso();
  const [titulo, setTitulo] = useState(pieza.titulo);
  const [copy, setCopy] = useState(pieza.copy);
  const [imagenes, setImagenes] = useState(pieza.imagenes);
  const [subiendo, setSubiendo] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const cambios = titulo !== pieza.titulo || copy !== pieza.copy || imagenes.join('|') !== pieza.imagenes.join('|');

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  });

  function cerrar() {
    if (cambios && !confirm('Tenés cambios sin guardar. ¿Cerrar igual?')) return;
    onCerrar();
  }
  async function subir(files: File[], reemplazar?: number) {
    if (!files.length) return;
    setError(''); setSubiendo((n) => n + files.length);
    try {
      const urls = await Promise.all(files.map((f) => subirImagen(f, acc)));
      setImagenes((xs) => (reemplazar === undefined ? [...xs, ...urls] : xs.map((x, j) => (j === reemplazar ? urls[0] : x))));
    } catch (e) { setError((e as Error).message); }
    setSubiendo((n) => n - files.length);
  }
  const mover = (i: number, d: number) => setImagenes((xs) => { const ys = [...xs]; [ys[i], ys[i + d]] = [ys[i + d], ys[i]]; return ys; });
  async function guardarTodo() {
    setGuardando(true); setError('');
    try {
      const c = { titulo: titulo.trim(), copy, imagenes };
      await guardarPieza(acc, pieza.id, c);
      onGuardado({ ...pieza, ...c });
    } catch (e) { setError((e as Error).message); setGuardando(false); }
  }
  async function eliminar() {
    if (!confirm(`¿Eliminar esta pieza completa? También se borran sus comentarios. No se puede deshacer.`)) return;
    setGuardando(true); setError('');
    try { await borrarPieza(acc, pieza.id); onEliminado(); } catch (e) { setError((e as Error).message); setGuardando(false); }
  }

  const CAMPO = 'width: 100%; padding: 11px 14px; border: 1px solid rgba(34,31,38,.14); border-radius: 12px; background: #FFFFFF; font: inherit; color: #221F26; outline: none;';
  const ETIQ = 'font-size: 10.5px; font-weight: 600; letter-spacing: .16em; color: #A8A2AE;';
  const MINI = 'width: 28px; height: 28px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 100px; background: rgba(255,255,255,.94); color: #221F26; font-size: 13px; cursor: pointer; box-shadow: 0 4px 10px -4px rgba(0,0,0,.35);';
  const vertical = pieza.tipo !== 'carrusel';
  const ancho = vertical ? 120 : 150;

  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar(); }} style={sx('position: fixed; inset: 0; z-index: 120; display: flex; align-items: flex-start; justify-content: center; padding: 40px 16px; overflow-y: auto; background: rgba(20,16,26,.55); backdrop-filter: blur(4px); animation: fade .15s ease;')}>
      <div role="dialog" aria-label={`Editar ${nombre.toLowerCase()}`} style={sx('width: 100%; max-width: 760px; display: flex; flex-direction: column; gap: 22px; padding: 28px; border-radius: 26px; background: #FFFFFF; box-shadow: 0 40px 90px -30px rgba(0,0,0,.5); animation: pop .18s ease;')}>
        <div style={sx('display: flex; align-items: center; justify-content: space-between; gap: 12px;')}>
          <h3 style={sx('margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -.02em;')}>Editar {nombre.toLowerCase()}</h3>
          <button type="button" aria-label="Cerrar" onClick={cerrar} style={sx('width: 36px; height: 36px; border: 0; border-radius: 100px; background: #F4F0EE; color: #6E6873; font-size: 14px; cursor: pointer;')}>✕</button>
        </div>

        <label style={sx('display: flex; flex-direction: column; gap: 8px;')}>
          <span style={sx(ETIQ)}>TÍTULO</span>
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título" style={sx(CAMPO + ' font-size: 16px; font-weight: 600;')} />
        </label>

        <div style={sx('display: flex; flex-direction: column; gap: 10px;')}>
          <span style={sx(ETIQ)}>{nombrePlaca.toUpperCase()}S · {imagenes.length}</span>
          <div style={sx('display: flex; gap: 12px; overflow-x: auto; padding-bottom: 6px;')}>
            {imagenes.map((src, i) => (
              <div key={src + i} style={sx(`position: relative; flex: none; width: ${ancho}px;`)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${nombrePlaca} ${i + 1}`} style={sx(`display: block; width: 100%; aspect-ratio: ${vertical ? '9 / 16' : '4 / 5'}; object-fit: cover; border-radius: 14px; border: 1px solid rgba(34,31,38,.08);`)} />
                <span style={sx('position: absolute; top: 8px; left: 8px; min-width: 24px; height: 24px; padding: 0 7px; display: grid; place-items: center; border-radius: 100px; background: rgba(20,16,26,.7); color: #FFFFFF; font-size: 11px; font-weight: 600;')}>{i + 1}</span>
                <button type="button" title={`Quitar ${nombrePlaca}`} onClick={() => setImagenes(imagenes.filter((_, j) => j !== i))} style={sx(MINI + ' position: absolute; top: 6px; right: 6px; color: #C8156F;')}>✕</button>
                <div style={sx('position: absolute; left: 6px; right: 6px; bottom: 6px; display: flex; justify-content: space-between; gap: 4px;')}>
                  <button type="button" title="Mover a la izquierda" disabled={i === 0} onClick={() => mover(i, -1)} style={sx(MINI + (i === 0 ? ' visibility: hidden;' : ''))}>←</button>
                  <button type="button" title={`Reemplazar ${nombrePlaca}`} onClick={async () => subir(await elegirImagenes(false), i)} style={sx(MINI + ' width: auto; padding: 0 10px; font-size: 11.5px; font-weight: 500;')}>Cambiar</button>
                  <button type="button" title="Mover a la derecha" disabled={i === imagenes.length - 1} onClick={() => mover(i, 1)} style={sx(MINI + (i === imagenes.length - 1 ? ' visibility: hidden;' : ''))}>→</button>
                </div>
              </div>
            ))}
            <button type="button" onClick={async () => subir(await elegirImagenes())} style={sx(`flex: none; width: ${ancho}px; aspect-ratio: ${vertical ? '9 / 16' : '4 / 5'}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border: 1.5px dashed rgba(91,16,232,.35); border-radius: 14px; background: #FBF8FF; color: #5B10E8; font-size: 12.5px; font-weight: 500; cursor: pointer;`)}>
              {subiendo ? <span style={sx('width: 18px; height: 18px; border-radius: 100px; border: 2px solid rgba(91,16,232,.25); border-top-color: #5B10E8; animation: girar .8s linear infinite;')} /> : <span style={sx('font-size: 24px; line-height: 1;')}>+</span>}
              {subiendo ? 'Subiendo…' : `Agregar ${nombrePlaca}s`}
            </button>
          </div>
        </div>

        {conCopy && (
          <label style={sx('display: flex; flex-direction: column; gap: 8px;')}>
            <span style={sx(ETIQ)}>COPY</span>
            <textarea value={copy} onChange={(e) => setCopy(e.target.value)} rows={8} placeholder="Copy de la publicación, con sus hashtags" style={sx(CAMPO + ' font-size: 14px; line-height: 1.6; resize: vertical;')} />
          </label>
        )}

        {error && <span style={sx('font-size: 13px; font-weight: 500; color: #C8156F;')}>{error}</span>}

        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-top: 18px; border-top: 1px solid rgba(34,31,38,.08);')}>
          <HButton onClick={guardando ? undefined : eliminar} s="padding: 10px 16px; border: 1px solid rgba(200,21,111,.25); border-radius: 100px; background: #FFFFFF; color: #C8156F; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="background: #FDE7F2;">Eliminar {nombre.toLowerCase()}</HButton>
          <div style={sx('display: flex; align-items: center; gap: 8px;')}>
            <button type="button" onClick={cerrar} style={sx('padding: 10px 12px; border: 0; background: transparent; font-size: 12.5px; color: #6E6873; cursor: pointer;')}>Cancelar</button>
            <HButton onClick={guardando || subiendo ? undefined : guardarTodo} s={`padding: 11px 24px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13px; font-weight: 500; cursor: pointer; opacity: ${guardando || subiendo || !cambios ? '.55' : '1'};`} h="background: #E51E9B;">{guardando ? 'Guardando…' : 'Guardar cambios'}</HButton>
          </div>
        </div>
      </div>
    </div>
  );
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
