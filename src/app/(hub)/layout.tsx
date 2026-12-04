import { DriveProvider } from '@/components/drive';
import { HubProvider } from '@/components/hub';
import { Shell } from '@/components/shell';
import { getHubData, getPerfil } from '@/lib/data';
import { OCULTAR_TUTORIALES } from '@/lib/visibilidad';

export default async function HubLayout({ children }: LayoutProps<'/'>) {
  const [data, perfil] = await Promise.all([getHubData(), getPerfil()]);
  // Si se borra una herramienta de Recursos, los pasos que la nombraban quedan sin link.
  const existe = new Set(data.recursos.map((r) => r.id));
  const workflows = data.workflows.map((w) => ({ ...w, steps: w.steps.map((s) => ({ ...s, rec: s.rec && existe.has(s.rec) ? s.rec : null })) }));
  return (
    <HubProvider value={{ ...data, workflows, tutoriales: OCULTAR_TUTORIALES ? [] : data.tutoriales, perfil }}>
      <DriveProvider>
        <Shell>{children}</Shell>
      </DriveProvider>
    </HubProvider>
  );
}
