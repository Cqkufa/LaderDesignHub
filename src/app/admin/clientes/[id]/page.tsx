import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Marca } from '@/lib/types';
import { EditorMarca } from './editor';

export default async function AdminMarca({ params }: PageProps<'/admin/clientes/[id]'>) {
  const { id } = await params;
  if (id === 'nueva') return <EditorMarca marca={null} recursosIa={await recursosIa()} />;
  const supabase = await createClient();
  const { data } = await supabase.from('marcas').select('*, marca_links(*), marca_ia(*), marca_referencias(*), marca_piezas(*), calendarios(id, anio, mes, publicado, calendario_piezas(tipo))').eq('id', id).maybeSingle();
  if (!data) notFound();
  const porOrden = (a: { orden: number }, b: { orden: number }) => a.orden - b.orden;
  const marca = { ...data, marca_links: data.marca_links.sort(porOrden), marca_ia: data.marca_ia.sort(porOrden), marca_referencias: data.marca_referencias.sort(porOrden), marca_piezas: data.marca_piezas.sort(porOrden) } as Marca;
  return <EditorMarca marca={marca} recursosIa={await recursosIa()} />;
}

async function recursosIa() {
  const supabase = await createClient();
  const { data } = await supabase.from('recursos').select('id, nombre').order('nombre');
  return data ?? [];
}
