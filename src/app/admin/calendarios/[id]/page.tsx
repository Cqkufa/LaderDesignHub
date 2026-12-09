import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Calendario, CalendarioComentario, CalendarioPieza } from '@/lib/types';
import { EditorCalendario } from './editor';

export default async function AdminCalendario({ params }: PageProps<'/admin/calendarios/[id]'>) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('calendarios').select('*, marcas(id, nombre), calendario_piezas(*), calendario_comentarios(*)').eq('id', id).maybeSingle();
  if (!data) notFound();
  const { marcas, calendario_piezas, calendario_comentarios, ...cal } = data as Calendario & { marcas: { id: string; nombre: string }; calendario_piezas: CalendarioPieza[]; calendario_comentarios: CalendarioComentario[] | null };
  const comentarios = [...(calendario_comentarios ?? [])].sort((a, b) => a.creado.localeCompare(b.creado));
  return <EditorCalendario key={id} cal={cal} marca={marcas} piezas={[...calendario_piezas].sort((a, b) => a.orden - b.orden)} comentarios={comentarios} />;
}
