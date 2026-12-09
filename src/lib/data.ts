import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';
import { clienteServicio } from './supabase/servicio';
import type { Calendario, CalendarioComentario, CalendarioCompleto, CalendarioPieza, HubData, Marca, Perfil } from './types';

/** Usuario logueado con su perfil. Sin sesión, al login; con sesión pero sin perfil, perfil = null. */
export async function getSesion() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect('/login');
  const { data: perfil } = await supabase.from('perfiles').select('id, email, nombre, rol').eq('id', data.claims.sub).maybeSingle();
  return { supabase, email: String(data.claims.email ?? ''), perfil: perfil as Perfil | null };
}

/** Perfil de quien está logueado, o null si es un visitante (el hub es público). */
export async function getPerfil(): Promise<Perfil | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;
  const { data: perfil } = await supabase.from('perfiles').select('id, email, nombre, rol').eq('id', data.claims.sub).maybeSingle();
  return perfil as Perfil | null;
}

const porOrden = <T extends { orden: number }>(a: T, b: T) => a.orden - b.orden;

export async function getHubData(): Promise<HubData> {
  // El hub es público: se lee del lado del servidor, sin depender de quién mira.
  const supabase = clienteServicio() ?? (await createClient());
  const [marcas, recursos, prompts, tutoriales, workflows] = await Promise.all([
    supabase.from('marcas').select('*, marca_links(*), marca_ia(*), marca_referencias(*), marca_piezas(*), calendarios(id, anio, mes, publicado, calendario_piezas(tipo), calendario_comentarios(resuelto))').order('orden').order('nombre'),
    supabase.from('recursos').select('*').order('orden'),
    supabase.from('prompts').select('*').order('orden'),
    supabase.from('tutoriales').select('*').order('orden'),
    supabase.from('workflows').select('*').order('orden')
  ]);
  const error = marcas.error || recursos.error || prompts.error || tutoriales.error || workflows.error;
  if (error) throw new Error(`No se pudo leer Supabase: ${error.message}`);
  return {
    marcas: (marcas.data ?? []).map((m) => ({
      ...m,
      marca_links: m.marca_links.sort(porOrden),
      marca_ia: m.marca_ia.sort(porOrden),
      marca_referencias: m.marca_referencias.sort(porOrden),
      marca_piezas: m.marca_piezas.sort(porOrden)
    })),
    recursos: recursos.data ?? [],
    prompts: prompts.data ?? [],
    tutoriales: tutoriales.data ?? [],
    workflows: workflows.data ?? []
  };
}

/** Un calendario con su cliente y piezas, para la página que se comparte con el cliente. */
export async function getCalendario(id: string): Promise<CalendarioCompleto | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = clienteServicio() ?? (await createClient());
  const { data } = await supabase
    .from('calendarios')
    .select('*, marcas(id, nombre, logo_url, colores), calendario_piezas(*), calendario_comentarios(*)')
    .eq('id', id)
    .maybeSingle();
  if (!data) return null;
  const { marcas: marca, calendario_piezas, calendario_comentarios, ...cal } = data as Calendario & { marcas: Pick<Marca, 'id' | 'nombre' | 'logo_url' | 'colores'>; calendario_piezas: CalendarioPieza[]; calendario_comentarios: CalendarioComentario[] | null };
  const comentarios = [...(calendario_comentarios ?? [])].sort((a, b) => a.creado.localeCompare(b.creado));
  return { ...cal, marca, piezas: [...calendario_piezas].sort((a, b) => a.orden - b.orden), comentarios };
}
