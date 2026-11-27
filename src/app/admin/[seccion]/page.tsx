import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { configDe, esSeccion } from '../config';
import { ListaFichas, type Fila } from '../fichas';

export default async function AdminSeccion({ params }: PageProps<'/admin/[seccion]'>) {
  const { seccion } = await params;
  if (!esSeccion(seccion)) notFound();
  const config = await configDe(seccion);
  const supabase = await createClient();
  const { data } = await supabase.from(seccion).select(`id, ${config.campoTitulo}, bg${seccion === 'recursos' ? ', logo_url' : ''}, orden`).order('orden');
  return <ListaFichas config={config} filas={(data ?? []) as unknown as Fila[]} />;
}
