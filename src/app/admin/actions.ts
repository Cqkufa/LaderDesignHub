'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Rol } from '@/lib/types';

// Los permisos reales los aplica Supabase (RLS): acá solo se arma el pedido.
const TABLAS = ['marcas', 'marca_links', 'marca_ia', 'marca_referencias', 'marca_piezas', 'recursos', 'prompts', 'tutoriales', 'workflows', 'calendarios', 'calendario_piezas', 'calendario_comentarios'] as const;
export type Tabla = (typeof TABLAS)[number];
type Resultado = { error?: string; id?: string };

function validar(tabla: string): asserts tabla is Tabla {
  if (!TABLAS.includes(tabla as Tabla)) throw new Error(`Tabla no permitida: ${tabla}`);
}

const mensaje = (e: { message: string; code?: string }) =>
  e.code === '23505' ? 'Ya existe uno con ese identificador.' : e.code === '42501' ? 'No tenés permiso para editar.' : e.message;

export async function guardar(tabla: string, fila: Record<string, unknown>, idOriginal?: string): Promise<Resultado> {
  validar(tabla);
  const supabase = await createClient();
  let datos: Record<string, unknown> = tabla === 'marcas' ? { ...fila, actualizado: new Date().toISOString() } : { ...fila };
  // Si la base todavía no tiene una columna nueva (falta correr el SQL), se guarda el resto
  // y se avisa solo si en ese campo había algo cargado.
  const faltantes: string[] = [];
  for (let intento = 0; intento < 5; intento++) {
    const q = idOriginal
      ? supabase.from(tabla).update(datos).eq('id', idOriginal).select('id').single()
      : supabase.from(tabla).insert(datos).select('id').single();
    const { data, error } = await q;
    const columna = error?.message.match(/Could not find the '(\w+)' column/)?.[1];
    if (columna && columna in datos) {
      if (datos[columna] !== null && datos[columna] !== '') faltantes.push(columna);
      const { [columna]: _omitida, ...resto } = datos;
      void _omitida;
      datos = resto;
      continue;
    }
    if (error) return { error: mensaje(error) };
    if (tabla.startsWith('marca_') && typeof fila.marca_id === 'string') await tocarMarca(fila.marca_id);
    revalidatePath('/', 'layout');
    if (faltantes.length) {
      return { id: data.id, error: `Se guardó todo menos ${faltantes.join(' y ')}: a la base le falta esa columna. Corré el SQL de la guía (README) para poder guardarlo.` };
    }
    return { id: data.id };
  }
  return { error: 'No se pudo guardar: a la base le faltan columnas. Corré el SQL de supabase/schema.sql.' };
}

export async function borrar(tabla: string, id: string, marcaId?: string): Promise<Resultado> {
  validar(tabla);
  const supabase = await createClient();
  const { error } = await supabase.from(tabla).delete().eq('id', id);
  if (error) return { error: mensaje(error) };
  if (marcaId) await tocarMarca(marcaId);
  revalidatePath('/', 'layout');
  return {};
}

export async function ordenar(tabla: string, ids: string[], marcaId?: string): Promise<Resultado> {
  validar(tabla);
  const supabase = await createClient();
  const res = await Promise.all(ids.map((id, orden) => supabase.from(tabla).update({ orden }).eq('id', id)));
  const error = res.find((r) => r.error)?.error;
  if (error) return { error: mensaje(error) };
  if (marcaId) await tocarMarca(marcaId);
  revalidatePath('/', 'layout');
  return {};
}

async function tocarMarca(id: string) {
  const supabase = await createClient();
  await supabase.from('marcas').update({ actualizado: new Date().toISOString() }).eq('id', id);
}

// ── Equipo ──

export async function invitar(email: string, rol: Rol): Promise<Resultado> {
  const supabase = await createClient();
  const correo = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return { error: 'El email no es válido.' };
  const { error } = await supabase.from('invitaciones').upsert({ email: correo, rol });
  if (error) return { error: mensaje(error) };
  // Si ya tenía cuenta, se le actualiza el rol también.
  await supabase.from('perfiles').update({ rol }).eq('email', correo);
  revalidatePath('/admin/equipo');
  return {};
}

export async function borrarInvitacion(email: string): Promise<Resultado> {
  const supabase = await createClient();
  const { error } = await supabase.from('invitaciones').delete().eq('email', email);
  if (error) return { error: mensaje(error) };
  revalidatePath('/admin/equipo');
  return {};
}

export async function cambiarRol(id: string, rol: Rol): Promise<Resultado> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (claims?.claims.sub === id && rol !== 'admin') return { error: 'No podés sacarte el rol de admin a vos mismo.' };
  const { error } = await supabase.from('perfiles').update({ rol }).eq('id', id);
  if (error) return { error: mensaje(error) };
  revalidatePath('/admin/equipo');
  return {};
}

export async function quitarAcceso(id: string, email: string): Promise<Resultado> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (claims?.claims.sub === id) return { error: 'No podés quitarte el acceso a vos mismo.' };
  await supabase.from('invitaciones').delete().eq('email', email);
  const { error } = await supabase.from('perfiles').delete().eq('id', id);
  if (error) return { error: mensaje(error) };
  revalidatePath('/admin/equipo');
  return {};
}
