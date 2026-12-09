import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCalendario, getPerfil } from '@/lib/data';
import { nombreMes } from '@/lib/meses';
import { tokenValido } from './acciones';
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
  if (!cal) notFound();
  const sp = await searchParams;
  // ?cm=token: link privado de la CM (edita todo y ve los comentarios internos).
  const token = typeof sp.cm === 'string' ? sp.cm : null;
  const esCM = await tokenValido(cal.id, token);
  const perfil = esCM ? null : await getPerfil();
  const modo = esCM ? 'cm' : perfil && perfil.rol !== 'lector' ? 'equipo' : 'cliente';
  if (!cal.publicado && modo === 'cliente') notFound();
  // El cliente solo ve sus propios comentarios, no los internos de la CM.
  const visible = modo === 'cliente' ? { ...cal, comentarios: cal.comentarios.filter((c) => c.rol !== 'cm') } : cal;
  // ?vista=instagram: versión alternativa con el feed del perfil.
  const vista = sp.vista ?? cal.vista;
  if (vista === 'instagram') return <VistaInstagram cal={visible} />;
  return <Presentacion cal={visible} modo={modo} token={esCM ? token : null} />;
}
