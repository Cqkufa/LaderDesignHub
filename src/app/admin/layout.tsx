import { redirect } from 'next/navigation';
import { AdminNav } from './nav';
import { SinAcceso } from '@/components/sin-acceso';
import { sx } from '@/components/sx';
import { getSesion } from '@/lib/data';

export const metadata = { title: 'Administrar · Lader Design Hub' };

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  const { perfil, email } = await getSesion();
  if (!perfil) return <SinAcceso email={email} />;
  if (perfil.rol === 'lector') redirect('/');
  return (
    <div className="adm" style={sx('min-height: 100vh; background: #FFF6F2;')}>
      <AdminNav admin={perfil.rol === 'admin'} email={perfil.email} />
      <main className="sec" style={sx('padding: 40px 56px 120px; max-width: 1120px; margin: 0 auto;')}>{children}</main>
    </div>
  );
}
