import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { configDe, esSeccion } from '../../config';
import { EditorFicha } from '../../fichas';

export default async function AdminFicha({ params }: PageProps<'/admin/[seccion]/[id]'>) {
  const { seccion, id } = await params;
  if (!esSeccion(seccion)) notFound();
  const config = await configDe(seccion);
  if (id === 'nuevo') return <EditorFicha config={config} fila={null} />;
  const supabase = await createClient();
  const { data } = await supabase.from(seccion).select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return <EditorFicha key={id} config={config} fila={data} />;
}
