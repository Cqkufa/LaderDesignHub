import { createClient } from '@/lib/supabase/server';
import type { CalendarioResumen } from '@/lib/types';
import { ListaCalendarios, type ClienteCalendarios } from './lista';

export const metadata = { title: 'Calendarios · Administrar' };

export default async function AdminCalendarios() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('marcas')
    .select('id, nombre, logo_url, calendarios(id, anio, mes, publicado, calendario_piezas(tipo), calendario_comentarios(resuelto))')
    .order('orden')
    .order('nombre');
  const clientes = (data ?? []) as (Omit<ClienteCalendarios, 'calendarios'> & { calendarios: CalendarioResumen[] })[];
  return <ListaCalendarios clientes={clientes} />;
}
