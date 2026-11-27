import { DriveProvider } from '@/components/drive';
import { HubProvider } from '@/components/hub';
import { Shell } from '@/components/shell';
import { getHubData, getPerfil } from '@/lib/data';

export default async function HubLayout({ children }: LayoutProps<'/'>) {
  const [data, perfil] = await Promise.all([getHubData(), getPerfil()]);
  return (
    <HubProvider value={{ ...data, perfil }}>
      <DriveProvider>
        <Shell>{children}</Shell>
      </DriveProvider>
    </HubProvider>
  );
}
