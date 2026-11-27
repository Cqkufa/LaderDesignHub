import { redirect } from 'next/navigation';
import { getSesion } from '@/lib/data';
import type { Perfil, Rol } from '@/lib/types';
import { Equipo } from './equipo';

export default async function AdminEquipo() {
  const { supabase, perfil } = await getSesion();
  if (perfil?.rol !== 'admin') redirect('/admin');
  const [{ data: perfiles }, { data: invitaciones }] = await Promise.all([
    supabase.from('perfiles').select('id, email, nombre, rol').order('email'),
    supabase.from('invitaciones').select('email, rol').order('email')
  ]);
  const conCuenta = new Set((perfiles ?? []).map((p) => p.email));
  return (
    <Equipo
      yo={perfil.id}
      perfiles={(perfiles ?? []) as Perfil[]}
      pendientes={((invitaciones ?? []) as { email: string; rol: Rol }[]).filter((i) => !conCuenta.has(i.email))}
    />
  );
}
