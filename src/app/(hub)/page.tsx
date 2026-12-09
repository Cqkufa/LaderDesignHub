'use client';

import { useHub } from '@/components/hub';
import { OCULTAR_TUTORIALES } from '@/lib/visibilidad';
import { HButton, HDiv, HLink, sx } from '@/components/ui';

export default function Inicio() {
  const d = useHub();
  const buscar = () => window.dispatchEvent(new Event('hub:buscar'));
  const n = (k: number, uno: string, varios: string) => `${k} ${k === 1 ? uno : varios}`;
  const secciones = [
    { label: 'Clientes', sub: `${n(d.marcas.length, 'cliente', 'clientes')} con sus recursos`, icon: '◐', href: '/clientes' },
    { label: 'Calendarios', sub: `${n(d.marcas.flatMap((m) => m.calendarios ?? []).filter((c) => c.publicado).length, 'calendario', 'calendarios')} de contenido por mes`, icon: '▦', href: '/calendarios' },
    { label: 'Recursos', sub: `${d.recursos.length} herramientas y bancos de recursos`, icon: '▤', href: '/recursos' },
    { label: 'Prompts IA', sub: `${n(d.prompts.length, 'prompt probado', 'prompts probados')}`, icon: '✦', href: '/prompts' },
    ...(OCULTAR_TUTORIALES ? [] : [{ label: 'Tutoriales', sub: `${n(d.tutoriales.length, 'tutorial corto', 'tutoriales cortos')}`, icon: '▶', href: '/tutoriales' }]),
    { label: 'Guías', sub: 'Medidas, formatos y cómo pedirnos piezas', icon: '◇', href: '/guias' },
    { label: 'Sistemas de diseño', sub: 'Cómo cargar la marca de un cliente en Claude', icon: '◈', href: '/sistemas-de-diseno' }
  ];
  const ejemplos: [string, string][] = [['animar una imagen', '/prompts'], ['encontrar un mockup', '/recursos'], ['crear una voz', OCULTAR_TUTORIALES ? '/prompts' : '/tutoriales'], ['editar un reel', OCULTAR_TUTORIALES ? '/recursos' : '/tutoriales'], ['videos de stock', '/recursos']];

  return (
    <section style={sx('position: relative; overflow: hidden; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 80px 28px 100px; text-align: center; background: #FFF6F2;')} className="sec">
      <div style={sx('position: absolute; inset: 0; pointer-events: none; background-repeat: no-repeat; background-image: radial-gradient(40% 36% at 14% 14%, rgba(229,30,155,.16), rgba(229,30,155,0) 70%), radial-gradient(40% 36% at 88% 30%, rgba(122,43,255,.16), rgba(122,43,255,0) 70%), radial-gradient(40% 34% at 46% 92%, rgba(201,226,101,.24), rgba(201,226,101,0) 70%); animation: drift 34s ease-in-out infinite;')} />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/lader-logo-violeta.png" alt="Lader" width={605} height={138} style={sx('position: relative; display: block; width: auto; height: 34px; margin: 0 0 28px;')} />
      <h1 style={sx('position: relative; margin: 0; font-size: clamp(40px, 6.4vw, 86px); line-height: .94; font-weight: 600; letter-spacing: -.04em; color: #221F26;')}><span style={sx('color: #5B10E8;')}>Lader</span> Design Hub</h1>
      <p style={sx('position: relative; margin: 22px 0 0; font-size: 19px; font-weight: 400; line-height: 1.45; color: #6E6873; max-width: 32ch; text-wrap: pretty;')}>Todo lo que necesitamos para crear mejor.</p>

      <HDiv onClick={buscar} s="position: relative; margin: 46px 0 0; width: 100%; max-width: 620px; display: flex; align-items: center; gap: 14px; padding: 20px 24px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); border-radius: 18px; cursor: text; text-align: left; box-shadow: 0 2px 0 rgba(34,31,38,.03);" h="border-color: #5B10E8; box-shadow: 0 10px 30px -18px rgba(91,16,232,.5);">
        <span style={sx('font-size: 17px; color: #5B10E8;')}>⌕</span>
        <span style={sx('flex: 1; font-size: 17px; font-weight: 400; color: #A8A2AE;')}>¿Qué necesitás hacer?</span>
        <span style={sx('font-size: 10.5px; font-weight: 500; color: #A8A2AE; border: 1px solid rgba(34,31,38,.12); border-radius: 7px; padding: 4px 7px;')}>⌘ K</span>
      </HDiv>

      <div style={sx('position: relative; display: flex; flex-wrap: nowrap; justify-content: center; gap: 8px; margin-top: 16px; max-width: 100%; overflow-x: auto;')}>
        {ejemplos.map(([label, href]) => (
          <HLink key={label} href={href} s="flex: 0 0 auto; white-space: nowrap; border: 1px solid rgba(34,31,38,.1); background: transparent; border-radius: 100px; padding: 7px 14px; font-size: 12.5px; font-weight: 400; color: #6E6873; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">{label}</HLink>
        ))}
      </div>

      <div style={sx('position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(144px, 1fr)); gap: 12px; margin-top: 72px; width: 100%; max-width: 1020px;')}>
        {secciones.map((s) => (
          <HLink key={s.href} href={s.href} s="display: flex; flex-direction: column; align-items: flex-start; gap: 34px; padding: 22px; min-height: 156px; border: 1px solid rgba(34,31,38,.09); border-radius: 20px; background: #FFFFFF; cursor: pointer; text-align: left; transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease;" h="transform: translateY(-4px); border-color: rgba(91,16,232,.45); box-shadow: 0 22px 45px -32px rgba(34,31,38,.5);">
            <span style={sx('font-size: 15px; color: #5B10E8; line-height: 1;')}>{s.icon}</span>
            <span style={sx('display: flex; flex-direction: column; gap: 6px;')}>
              <span style={sx('font-size: 19px; font-weight: 500; letter-spacing: -.02em; color: #221F26;')}>{s.label}</span>
              <span style={sx('font-size: 11.5px; font-weight: 400; line-height: 1.45; color: #A8A2AE;')}>{s.sub}</span>
            </span>
          </HLink>
        ))}
      </div>

      {d.perfil && d.perfil.rol !== 'lector' && (
        <div style={sx('position: relative; margin-top: 40px;')}>
          <HLink href="/admin" s="font-size: 12.5px; font-weight: 500; color: #A8A2AE;" h="color: #5B10E8;">⚙ Administrar contenido</HLink>
        </div>
      )}
      {d.perfil && (
        <form action="/auth/salir" method="post" style={sx('position: absolute; top: 22px; right: 26px;')}>
          <HButton type="submit" s="border: 0; background: transparent; font-size: 12px; font-weight: 500; color: #A8A2AE; cursor: pointer;" h="color: #E51E9B;">Salir</HButton>
        </form>
      )}
    </section>
  );
}
