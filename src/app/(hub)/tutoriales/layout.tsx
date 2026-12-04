import { redirect } from 'next/navigation';
import { OCULTAR_TUTORIALES } from '@/lib/visibilidad';

export default function TutorialesLayout({ children }: LayoutProps<'/tutoriales'>) {
  if (OCULTAR_TUTORIALES) redirect('/');
  return children;
}
