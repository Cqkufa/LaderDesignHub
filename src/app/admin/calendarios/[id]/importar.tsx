'use client';

import { unzipSync } from 'fflate';
import { useRef, useState } from 'react';
import { HButton, sx } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { CalendarioPieza } from '@/lib/types';
import { guardar } from '../../actions';

// Carga masiva: se arrastran carpetas (o un .zip) con los diseños y se arma una pieza por carpeta.
// Ej: "52 Que te importa/01.png, 02.png" → historia "Que te importa" con 2 pantallas.
// Archivos sueltos tipo "Carrusel 21 - slide 03.png" o "Historia 42.png" → una pieza cada uno
// (los que comparten nombre salvo el "slide NN" se juntan).

type Tipo = CalendarioPieza['tipo'];
interface Archivo { ruta: string; file: File }
interface Grupo { clave: string; tipo: Tipo; titulo: string; imagenes: Archivo[]; video: Archivo | null; vistas: string[] }

const TIPOS: [Tipo, string][] = [['carrusel', 'Carrusel'], ['post', 'Posteo'], ['reel', 'Reel'], ['historia', 'Historia']];
const ES_IMAGEN = /\.(png|jpe?g|webp|gif|avif)$/i;
const ES_VIDEO = /\.(mp4|mov|m4v|webm)$/i;
const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

function tipoPorNombre(texto: string): Tipo | null {
  const t = texto.toLowerCase();
  if (/historia|stor(y|ies)/.test(t)) return 'historia';
  if (/\breels?\b/.test(t)) return 'reel';
  if (/carrusel|carousel/.test(t)) return 'carrusel';
  if (/\bpost(eo)?s?\b|placa[ _-]?unica|placa[ _-]?única/.test(t)) return 'post';
  return null;
}

function limpiarTitulo(nombre: string) {
  return nombre
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/#U([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/[_]+/g, ' ')
    .replace(/[\s-]*\b(slide|placa|pantalla)\s*\d+\s*$/i, '')
    .replace(/\b(carrusel|carousel|historias?|stor(y|ies)|reels?|posteo|post)\b\s*\d*/gi, '')
    .replace(/\bv\d+\b/gi, '')
    .replace(/^\s*\d+[\s.\-–—:]+(?=\S)/, '')
    .replace(/^[\s.\-–—:]+/, '')
    .replace(/[\s\-–—:]+$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function leerEntrada(entry: FileSystemEntry, ruta: string, out: Archivo[]): Promise<void> {
  if (entry.isFile) {
    const file = await new Promise<File>((res, rej) => (entry as FileSystemFileEntry).file(res, rej));
    out.push({ ruta: ruta + entry.name, file });
    return;
  }
  const lector = (entry as FileSystemDirectoryEntry).createReader();
  // readEntries devuelve de a tandas: se lee hasta que vuelve vacío.
  for (;;) {
    const tanda = await new Promise<FileSystemEntry[]>((res, rej) => lector.readEntries(res, rej));
    if (!tanda.length) break;
    for (const e of tanda) await leerEntrada(e, `${ruta}${entry.name}/`, out);
  }
}

function abrirZip(a: Archivo, buf: Uint8Array): Archivo[] {
  const base = a.ruta.replace(/\.zip$/i, '');
  const dentro = unzipSync(buf);
  return Object.entries(dentro)
    .filter(([n, d]) => d.length && !n.endsWith('/') && !n.includes('__MACOSX'))
    .map(([n, d]) => {
      const tipo = ES_VIDEO.test(n) ? 'video/mp4' : n.toLowerCase().endsWith('.png') ? 'image/png' : n.toLowerCase().endsWith('.webp') ? 'image/webp' : 'image/jpeg';
      return { ruta: `${base}/${n}`, file: new File([new Uint8Array(d)], n.split('/').pop() ?? n, { type: tipo }) };
    });
}

async function expandir(lista: Archivo[]): Promise<Archivo[]> {
  const out: Archivo[] = [];
  for (const a of lista) {
    const nombre = a.ruta.split('/').pop() ?? '';
    if (nombre.startsWith('.')) continue;
    if (/\.zip$/i.test(nombre)) out.push(...abrirZip(a, new Uint8Array(await a.file.arrayBuffer())));
    else if (ES_IMAGEN.test(nombre) || ES_VIDEO.test(nombre)) out.push(a);
  }
  return out;
}

async function proporcion(f: File) {
  try { const b = await createImageBitmap(f); const r = b.height / b.width; b.close(); return r; } catch { return 1.25; }
}

async function agrupar(archivos: Archivo[]): Promise<Grupo[]> {
  // Se saca la carpeta raíz común (ej. "export12/") para quedarse con la estructura útil.
  let rutas = archivos.map((a) => a.ruta.split('/'));
  while (rutas.length && rutas.every((r) => r.length > 1 && r[0] === rutas[0][0])) rutas = rutas.map((r) => r.slice(1));
  const grupos = new Map<string, { carpetas: string[]; nombre: string; archivos: Archivo[] }>();
  archivos.forEach((a, i) => {
    const partes = rutas[i];
    const carpetas = partes.slice(0, -1);
    const archivo = partes[partes.length - 1];
    let clave: string, nombre: string;
    if (carpetas.length) { clave = carpetas.join('/'); nombre = carpetas[carpetas.length - 1]; }
    else { nombre = archivo.replace(/\.[a-z0-9]+$/i, '').replace(/[\s_-]*\b(slide|placa|pantalla)\s*\d+\s*$/i, ''); clave = `~${nombre}`; }
    const g = grupos.get(clave) ?? { carpetas, nombre, archivos: [] };
    g.archivos.push({ ruta: archivo, file: a.file });
    grupos.set(clave, g);
  });

  const out: Grupo[] = [];
  for (const [clave, g] of [...grupos.entries()].sort(([a], [b]) => natural(a.replace(/^~/, ''), b.replace(/^~/, '')))) {
    const imagenes = g.archivos.filter((a) => ES_IMAGEN.test(a.ruta)).sort((a, b) => natural(a.ruta, b.ruta));
    const video = g.archivos.find((a) => ES_VIDEO.test(a.ruta)) ?? null;
    if (!imagenes.length && !video) continue;
    let tipo: Tipo | null = video ? 'reel' : null;
    for (const t of [g.nombre, ...[...g.carpetas].reverse(), ...g.archivos.map((a) => a.ruta)]) { if (tipo) break; tipo = tipoPorNombre(t); }
    if (!tipo) {
      const r = imagenes[0] ? await proporcion(imagenes[0].file) : 1.25;
      tipo = r > 1.6 ? 'historia' : imagenes.length > 1 ? 'carrusel' : 'post';
    }
    out.push({ clave, tipo, titulo: limpiarTitulo(g.nombre), imagenes, video, vistas: imagenes.slice(0, 8).map((a) => URL.createObjectURL(a.file)) });
  }
  return out;
}

/** Achica las imágenes a 1080 px de ancho (JPG) para que la presentación cargue rápido. */
async function optimizar(f: File): Promise<File> {
  if (f.type === 'image/gif') return f;
  try {
    const b = await createImageBitmap(f);
    const escala = Math.min(1, 1080 / b.width);
    const c = document.createElement('canvas');
    c.width = Math.round(b.width * escala); c.height = Math.round(b.height * escala);
    const ctx = c.getContext('2d');
    if (!ctx) return f;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(b, 0, 0, c.width, c.height);
    b.close();
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/jpeg', 0.9));
    return blob ? new File([blob], 'img.jpg', { type: 'image/jpeg' }) : f;
  } catch { return f; }
}

export function Importador({ calId, orden, onCreadas }: { calId: string; orden: number; onCreadas: (p: CalendarioPieza[]) => void }) {
  const [grupos, setGrupos] = useState<Grupo[] | null>(null);
  const [encima, setEncima] = useState(false);
  const [estado, setEstado] = useState('');
  const [error, setError] = useState('');
  const carpeta = useRef<HTMLInputElement>(null);
  const archivos = useRef<HTMLInputElement>(null);
  const ocupado = !!estado;

  async function procesar(lista: Archivo[]) {
    setError(''); setEstado('Leyendo archivos…');
    try {
      const todos = await expandir(lista);
      if (!todos.length) { setEstado(''); return setError('No encontramos imágenes ni videos en lo que soltaste.'); }
      const nuevos = await agrupar(todos);
      setGrupos([...(grupos ?? []), ...nuevos]);
    } catch (e) { setError(`No se pudo leer: ${(e as Error).message}`); }
    setEstado('');
  }

  async function soltar(e: React.DragEvent) {
    e.preventDefault(); setEncima(false);
    if (ocupado) return;
    const entradas = [...e.dataTransfer.items].map((i) => i.webkitGetAsEntry()).filter((x): x is FileSystemEntry => !!x);
    if (entradas.length) {
      setEstado('Leyendo carpetas…');
      const out: Archivo[] = [];
      try { for (const en of entradas) await leerEntrada(en, '', out); } catch (err) { setEstado(''); return setError((err as Error).message); }
      return procesar(out);
    }
    procesar([...e.dataTransfer.files].map((file) => ({ ruta: file.name, file })));
  }

  function elegidos(fs: FileList | null) {
    if (!fs?.length) return;
    procesar([...fs].map((file) => ({ ruta: (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name, file })));
  }

  async function crear() {
    if (!grupos?.length) return;
    setError('');
    const supabase = createClient();
    const total = grupos.reduce((n, g) => n + g.imagenes.length + (g.video ? 1 : 0), 0);
    let hechos = 0;
    const subir = async (f: File, esVideo: boolean) => {
      const listo = esVideo ? f : await optimizar(f);
      if (listo.size > 50 * 1024 * 1024) throw new Error(`${f.name} pesa más de 50 MB.`);
      const ext = esVideo ? (f.name.split('.').pop()?.toLowerCase() || 'mp4') : listo.type === 'image/gif' ? 'gif' : 'jpg';
      const path = `calendarios/${calId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('archivos').upload(path, listo, { contentType: listo.type || 'application/octet-stream', cacheControl: '31536000' });
      if (error) throw new Error(`${f.name}: ${error.message}`);
      hechos++; setEstado(`Subiendo ${hechos} de ${total}…`);
      return supabase.storage.from('archivos').getPublicUrl(path).data.publicUrl;
    };
    const creadas: CalendarioPieza[] = [];
    setEstado(`Subiendo 0 de ${total}…`);
    try {
      for (const [i, g] of grupos.entries()) {
        // De a 4 en paralelo, manteniendo el orden de las placas.
        const urls: string[] = [];
        for (let k = 0; k < g.imagenes.length; k += 4) urls.push(...await Promise.all(g.imagenes.slice(k, k + 4).map((a) => subir(a.file, false))));
        const video_url = g.video ? await subir(g.video.file, true) : null;
        const fila = { calendario_id: calId, tipo: g.tipo, titulo: g.titulo, copy: '', imagenes: urls, video_url, orden: orden + i };
        const r = await guardar('calendario_piezas', fila);
        if (!r.id) throw new Error(r.error ?? 'No se pudo crear la pieza.');
        creadas.push({ ...fila, id: r.id, fecha: null });
      }
      grupos.forEach((g) => g.vistas.forEach((u) => URL.revokeObjectURL(u)));
      setGrupos(null);
      onCreadas(creadas);
    } catch (e) {
      setError((e as Error).message + (creadas.length ? ` Se crearon ${creadas.length} piezas antes del error.` : ''));
      if (creadas.length) { onCreadas(creadas); setGrupos(grupos.slice(creadas.length)); }
    }
    setEstado('');
  }

  const cambiar = (i: number, c: Partial<Grupo>) => setGrupos(grupos!.map((g, j) => (j === i ? { ...g, ...c } : g)));
  const PLURAL: Record<Tipo, [string, string]> = { carrusel: ['carrusel', 'carruseles'], post: ['posteo', 'posteos'], reel: ['reel', 'reels'], historia: ['historia', 'historias'] };
  const resumen = grupos ? TIPOS.map(([t]) => [t, grupos.filter((g) => g.tipo === t).length] as const).filter(([, n]) => n).map(([t, n]) => `${n} ${PLURAL[t][n === 1 ? 0 : 1]}`).join(' · ') : '';

  return (
    <div style={sx('display: flex; flex-direction: column; gap: 14px; margin-bottom: 18px;')}>
      <div onDragOver={(e) => { e.preventDefault(); setEncima(true); }} onDragLeave={() => setEncima(false)} onDrop={soltar}
        style={sx(`display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 30px 20px; border: 2px dashed ${encima ? '#5B10E8' : 'rgba(91,16,232,.28)'}; border-radius: 18px; background: ${encima ? 'rgba(91,16,232,.07)' : '#FBF8FF'}; text-align: center; transition: background .15s ease;`)}>
        <span style={sx('font-size: 26px; line-height: 1;')}>📁</span>
        <span style={sx('font-size: 15px; font-weight: 600; color: #221F26;')}>{estado || 'Arrastrá acá las carpetas de los diseños (o un .zip)'}</span>
        {!estado && <span style={sx('font-size: 12.5px; line-height: 1.5; color: #6E6873; max-width: 60ch;')}>Cada carpeta se vuelve una pieza y sus imágenes se ordenan por nombre (01, 02, 03…). Si la carpeta o el archivo dice “historia”, “reel” o “carrusel”, se usa ese tipo; si no, se adivina por la forma de la imagen.</span>}
        {!estado && (
          <span style={sx('display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 4px;')}>
            <HButton onClick={() => carpeta.current?.click()} s="padding: 9px 16px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">Elegir carpeta</HButton>
            <HButton onClick={() => archivos.current?.click()} s="padding: 9px 16px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">Elegir archivos o .zip</HButton>
          </span>
        )}
        <input ref={carpeta} type="file" multiple hidden onChange={(e) => { elegidos(e.target.files); e.target.value = ''; }} {...{ webkitdirectory: '' }} />
        <input ref={archivos} type="file" multiple hidden accept="image/*,video/*,.zip" onChange={(e) => { elegidos(e.target.files); e.target.value = ''; }} />
      </div>
      {error && <span style={sx('font-size: 13px; font-weight: 500; color: #C8156F;')}>{error}</span>}

      {grupos && grupos.length > 0 && (
        <div style={sx('display: flex; flex-direction: column; gap: 10px; padding: 18px; border-radius: 18px; background: #FFFFFF; border: 1px solid rgba(91,16,232,.25); animation: up .2s ease;')}>
          <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;')}>
            <span style={sx('display: flex; flex-direction: column; gap: 2px;')}>
              <span style={sx('font-size: 15px; font-weight: 600;')}>Encontramos {grupos.length} {grupos.length === 1 ? 'pieza' : 'piezas'}</span>
              <span style={sx('font-size: 12.5px; color: #6E6873;')}>{resumen} · Revisá el tipo y el título antes de crear.</span>
            </span>
            <span style={sx('display: flex; gap: 8px;')}>
              <button type="button" disabled={ocupado} onClick={() => setGrupos(null)} style={sx('padding: 10px 12px; border: 0; background: transparent; font-size: 12.5px; color: #6E6873; cursor: pointer;')}>Descartar</button>
              <HButton onClick={ocupado ? undefined : crear} s={`padding: 11px 20px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13px; font-weight: 500; cursor: pointer; opacity: ${ocupado ? '.6' : '1'};`} h="background: #E51E9B;">{ocupado ? estado : `Subir y crear ${grupos.length} ${grupos.length === 1 ? 'pieza' : 'piezas'}`}</HButton>
            </span>
          </div>
          {grupos.map((g, i) => (
            <div key={g.clave + i} style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid rgba(34,31,38,.08); border-radius: 14px;')}>
              <span style={sx('display: flex; align-items: center; gap: 4px; flex: 0 0 150px; overflow: hidden;')}>
                {g.vistas.slice(0, 5).map((u) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={u} src={u} alt="" style={sx(`width: ${g.tipo === 'historia' || g.tipo === 'reel' ? 27 : 36}px; height: 48px; object-fit: cover; border-radius: 5px; border: 1px solid rgba(34,31,38,.1);`)} />
                ))}
                {g.imagenes.length > 5 && <span style={sx('align-self: center; font-size: 11px; color: #A8A2AE;')}>+{g.imagenes.length - 5}</span>}
              </span>
              <select value={g.tipo} disabled={ocupado} onChange={(e) => cambiar(i, { tipo: e.target.value as Tipo })} style={sx('flex: 0 0 120px; padding: 8px 10px; border: 1px solid rgba(34,31,38,.14); border-radius: 10px; font: inherit; font-size: 13px;')}>
                {TIPOS.map(([t, l]) => <option key={t} value={t}>{l}</option>)}
              </select>
              <input value={g.titulo} disabled={ocupado} onChange={(e) => cambiar(i, { titulo: e.target.value })} placeholder="Título (opcional)" style={sx('flex: 1 1 200px; min-width: 0; padding: 8px 12px; border: 1px solid rgba(34,31,38,.14); border-radius: 10px; font: inherit; font-size: 13.5px;')} />
              <span style={sx('font-size: 12px; color: #A8A2AE; white-space: nowrap;')}>{g.imagenes.length} {g.imagenes.length === 1 ? 'imagen' : 'imágenes'}{g.video ? ' + video' : ''}</span>
              <button type="button" disabled={ocupado} title="No importar esta" onClick={() => setGrupos(grupos.filter((_, j) => j !== i))} style={sx('width: 30px; height: 30px; border: 1px solid rgba(34,31,38,.12); border-radius: 100px; background: #FFFFFF; color: #A8A2AE; cursor: pointer;')}>✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
