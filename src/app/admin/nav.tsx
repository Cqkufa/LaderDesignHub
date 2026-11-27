'use client';

import { usePathname } from 'next/navigation';
import { HLink, sx, TAB, TAB_ON } from '@/components/ui';

export function AdminNav({ admin, email }: { admin: boolean; email: string }) {
  const path = usePathname();
  const items: [string, string][] = [['/admin/marcas', 'Marcas'], ['/admin/recursos', 'Recursos'], ['/admin/prompts', 'Prompts'], ['/admin/tutoriales', 'Tutoriales'], ['/admin/workflows', 'Workflows'], ...(admin ? [['/admin/equipo', 'Equipo'] as [string, string]] : [])];
  return (
    <header style={sx('position: sticky; top: 0; z-index: 20; background: rgba(255,255,255,.95); backdrop-filter: blur(10px); border-bottom: 1px solid rgba(34,31,38,.08);')}>
      <div className="sec" style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 16px; max-width: 1120px; margin: 0 auto; padding: 14px 56px;')}>
        <HLink href="/" s="display: flex; align-items: center; gap: 9px; color: #221F26;" h="color: #5B10E8;">
          <span style={sx('font-size: 16px; color: #5B10E8;')}>✦</span>
          <span style={sx('display: flex; flex-direction: column; gap: 1px;')}>
            <span style={sx('font-size: 12px; font-weight: 600; letter-spacing: .14em;')}>LADER</span>
            <span style={sx('font-size: 9px; font-weight: 500; letter-spacing: .2em; color: #A8A2AE;')}>ADMINISTRAR</span>
          </span>
        </HLink>
        <nav style={sx('display: flex; gap: 2px; flex: 1; overflow-x: auto;')}>
          {items.map(([href, label]) => <HLink key={href} href={href} s={path.startsWith(href) ? TAB_ON : TAB} h="color: #5B10E8;">{label}</HLink>)}
        </nav>
        <span style={sx('font-size: 11px; color: #A8A2AE;')}>{email}</span>
        <HLink href="/" s="font-size: 12.5px; font-weight: 500; color: #5B10E8;" h="color: #E51E9B;">← Volver al hub</HLink>
      </div>
    </header>
  );
}
