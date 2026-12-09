'use server';

import { createClient } from '@/lib/supabase/server';
import { clienteServicio } from '@/lib/supabase/servicio';
import { getPerfil } from '@/lib/data';
import type { CalendarioComentario } from '@/lib/types';
import { tokenValido } from './acciones';

/**
 * Comentario del cliente sobre una pieza. No pide login: se valida acá que el calendario
 * esté publicado y que la pieza sea de ese calendario, y se guarda con la llave de servicio.
 */
export async function comentar(datos: { calendarioId: string; piezaId: string; placa: number | null; nombre: string; texto: string; token?: string | null }): Promise<{ comentario?: CalendarioComentario; error?: string }> {
  const nombre = datos.nombre.trim().slice(0, 60);
  const texto = datos.texto.trim().slice(0, 2000);
  if (!nombre) return { error: 'Poné tu nombre.' };
  if (!texto) return { error: 'Escribí el comentario.' };
  const uuid = /^[0-9a-f-]{36}$/;
  if (!uuid.test(datos.calendarioId) || !uuid.test(datos.piezaId)) return { error: 'Pieza no válida.' };

  // La CM (link privado) o alguien del equipo logueado comentan como "cm": el cliente no lo ve.
  const perfil = datos.token ? null : await getPerfil();
  const cm = (await tokenValido(datos.calendarioId, datos.token)) || (!!perfil && perfil.rol !== 'lector');
  const supabase = clienteServicio() ?? (await createClient());
  const { data: pieza } = await supabase.from('calendario_piezas').select('id, calendarios!inner(id, publicado)').eq('id', datos.piezaId).eq('calendario_id', datos.calendarioId).maybeSingle();
  const cal = pieza?.calendarios as unknown as { publicado: boolean } | undefined;
  if (!pieza || (!cal?.publicado && !cm)) return { error: 'No se encontró la pieza.' };

  const placa = Number.isInteger(datos.placa) && (datos.placa as number) > 0 && (datos.placa as number) < 100 ? datos.placa : null;
  const { data, error } = await supabase.from('calendario_comentarios')
    .insert({ calendario_id: datos.calendarioId, pieza_id: datos.piezaId, placa, nombre, texto, rol: cm ? 'cm' : 'cliente' })
    .select('*').single();
  if (error || !data) return { error: 'No se pudo enviar. Probá de nuevo.' };
  return { comentario: data as CalendarioComentario };
}
