import { DriveProvider } from '@/components/drive';
import { HubProvider } from '@/components/hub';
import { Shell } from '@/components/shell';
import { getHubData, getPerfil } from '@/lib/data';
import { EJEMPLOS } from '@/lib/ejemplos';
import { OCULTAR_TUTORIALES, PROMPTS_OCULTOS, RECURSOS_OCULTOS } from '@/lib/visibilidad';

export default async function HubLayout({ children }: LayoutProps<'/'>) {
  const [data, perfil] = await Promise.all([getHubData(), getPerfil()]);
  // Si se borra una herramienta de Recursos, los pasos que la nombraban quedan sin link.
  const recursos = data.recursos.filter((r) => !RECURSOS_OCULTOS.includes(r.id));
  const prompts = data.prompts.filter((p) => !PROMPTS_OCULTOS.includes(p.id)).map((p) => ({
    ...p,
    video_despues: p.video_despues ?? EJEMPLOS[p.id]?.video ?? null,
    imagen_antes: p.imagen_antes ?? EJEMPLOS[p.id]?.imagen ?? null
  }));
  const existe = new Set(recursos.map((r) => r.id));
  const workflows = data.workflows.map((w) => ({ ...w, steps: w.steps.map((s) => ({ ...s, rec: s.rec && existe.has(s.rec) ? s.rec : null })) }));
  return (
    <HubProvider value={{ ...data, recursos, prompts, workflows, tutoriales: OCULTAR_TUTORIALES ? [] : data.tutoriales, perfil }}>
      <DriveProvider>
        <Shell>{children}</Shell>
      </DriveProvider>
    </HubProvider>
  );
}
