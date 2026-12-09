import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCalendario, getPerfil } from '@/lib/data';
import { nombreMes } from '@/lib/meses';
import { Presentacion } from './presentacion';
import { VistaInstagram } from './variantes';

// Página que se le comparte al cliente: solo su calendario, sin el resto del hub.

export async function generateMetadata({ params }: PageProps<'/calendario/[id]'>): Promise<Metadata> {
  const cal = await getCalendario((await params).id);
  if (!cal) return { title: 'Calendario · Lader' };
  const titulo = `${nombreMes(cal.mes)} ${cal.anio} · ${cal.marca.nombre}`;
  const portada = cal.piezas.find((p) => p.imagenes.length)?.imagenes[0];
  return {
    title: `${titulo} | Calendario de contenidos · Lader`,
    description: `Calendario de contenidos de ${nombreMes(cal.mes).toLowerCase()} para ${cal.marca.nombre}.`,
    robots: { index: false, follow: false },
    openGraph: { title: titulo, description: 'Calendario de contenidos · Lader', images: portada ? [portada] : undefined }
  };
}

export default async function CalendarioPage({ params, searchParams }: PageProps<'/calendario/[id]'>) {
  const cal = await getCalendario((await params).id);
  if (!cal || !cal.publicado) notFound();
  // ?vista=instagram: versión alternativa con el feed del perfil.
  const vista = (await searchParams).vista ?? cal.vista;
  if (vista === 'instagram') return <VistaInstagram cal={cal} />;
  // Quien está logueado en el hub (no lector) ve el lápiz para editar placas y copy.
  const perfil = await getPerfil();
  return <Presentacion cal={cal} editor={!!perfil && perfil.rol !== 'lector'} />;
}
