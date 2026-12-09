'use server';

import { revalidatePath } from 'next/cache';
import { getPerfil } from '@/lib/data';
import { createClient } from '@/lib/supabase/server';
import { clienteServicio } from '@/lib/supabase/servicio';
import type { CalendarioPieza } from '@/lib/types';

// Cambios hechos desde la presentación. Puede hacerlos alguien del equipo logueado
// o la CM con su link privado (?cm=token), que no tiene usuario en el hub.

export interface Acceso { calId: string; token: string | null }
type R = { error?: string };
const UUID = /^[0-9a-f-]{36}$/;

/** Valida el link de CM de un calendario (con la llave de servicio: la tabla no es pública). */
export async function tokenValido(calId: string, token: string | null | undefined) {
  if (!token || !UUID.test(token) || !UUID.test(calId)) return false;
  const s = clienteServicio();
  if (!s) return false;
  const { data } = await s.from('calendario_accesos').select('calendario_id').eq('calendario_id', calId).eq('token', token).maybeSingle();
  return !!data;
}

async function autorizar(acc: Acceso) {
  if (!UUID.test(acc.calId)) return null;
  if (acc.token) return (await tokenValido(acc.calId, acc.token)) ? clienteServicio() : null;
  const perfil = await getPerfil();
  if (!perfil || perfil.rol === 'lector') return null;
  return clienteServicio() ?? (await createClient());
}
const SIN_PERMISO = { error: 'No tenés permiso para editar este calendario.' };
const listo = (acc: Acceso) => revalidatePath(`/calendario/${acc.calId}`);

export async function editarPieza(acc: Acceso, id: string, cambios: Partial<Pick<CalendarioPieza, 'imagenes' | 'titulo' | 'copy'>>): Promise<R> {
  const db = await autorizar(acc);
  if (!db) return SIN_PERMISO;
  const datos: Record<string, unknown> = {};
  if (cambios.titulo !== undefined) datos.titulo = String(cambios.titulo).slice(0, 300);
  if (cambios.copy !== undefined) datos.copy = String(cambios.copy).slice(0, 10000);
  if (cambios.imagenes !== undefined) datos.imagenes = cambios.imagenes.filter((u) => typeof u === 'string').slice(0, 40);
  const { error } = await db.from('calendario_piezas').update(datos).eq('id', id).eq('calendario_id', acc.calId);
  if (error) return { error: error.message };
  listo(acc);
  return {};
}

export async function eliminarPieza(acc: Acceso, id: string): Promise<R> {
  const db = await autorizar(acc);
  if (!db) return SIN_PERMISO;
  const { error } = await db.from('calendario_piezas').delete().eq('id', id).eq('calendario_id', acc.calId);
  if (error) return { error: error.message };
  listo(acc);
  return {};
}

/** Guarda el orden de las piezas (el que se arma en la vista previa del feed). */
export async function ordenarPiezas(acc: Acceso, ids: string[]): Promise<R> {
  const db = await autorizar(acc);
  if (!db) return SIN_PERMISO;
  for (const [orden, id] of ids.entries()) {
    const { error } = await db.from('calendario_piezas').update({ orden }).eq('id', id).eq('calendario_id', acc.calId);
    if (error) return { error: error.message };
  }
  listo(acc);
  return {};
}

export async function resolverComentario(acc: Acceso, id: string, resuelto: boolean): Promise<R> {
  const db = await autorizar(acc);
  if (!db) return SIN_PERMISO;
  const { error } = await db.from('calendario_comentarios').update({ resuelto }).eq('id', id).eq('calendario_id', acc.calId);
  if (error) return { error: error.message };
  listo(acc);
  return {};
}

/** URL firmada para subir una imagen sin necesidad de usuario (el permiso se valida acá). */
export async function urlSubida(acc: Acceso, ext: string): Promise<{ path?: string; token?: string; url?: string; error?: string }> {
  const db = await autorizar(acc);
  if (!db) return SIN_PERMISO;
  const s = clienteServicio();
  const e = /^[a-z0-9]{2,5}$/.test(ext) ? ext : 'jpg';
  const path = `calendarios/${acc.calId}/${crypto.randomUUID()}.${e}`;
  if (!s) return { path }; // sin llave de servicio, el equipo sube con su sesión
  const { data, error } = await s.storage.from('archivos').createSignedUploadUrl(path);
  if (error || !data) return { error: error?.message ?? 'No se pudo preparar la subida.' };
  return { path, token: data.token, url: s.storage.from('archivos').getPublicUrl(path).data.publicUrl };
}

/** Link privado de la CM: lo crea la primera vez. Solo para el equipo logueado. */
export async function linkCM(calId: string): Promise<{ token?: string; error?: string }> {
  const perfil = await getPerfil();
  if (!perfil || perfil.rol === 'lector' || !UUID.test(calId)) return SIN_PERMISO;
  const db = await createClient();
  const { data } = await db.from('calendario_accesos').select('token').eq('calendario_id', calId).maybeSingle();
  if (data?.token) return { token: data.token as string };
  const { data: nuevo, error } = await db.from('calendario_accesos').insert({ calendario_id: calId }).select('token').single();
  if (error || !nuevo) return { error: error?.message ?? 'No se pudo crear el link.' };
  return { token: nuevo.token as string };
}
