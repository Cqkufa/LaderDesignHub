'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { FORMATOS } from '@/lib/contenido';
import { OCULTAR_TUTORIALES } from '@/lib/visibilidad';
import { useAbrir } from './drive';
import { useHub } from './hub';
import { HButton, HDiv, HLink, iniciales, norm, sx } from './ui';
import { portada } from './marca-util';

const NAV = 'display: flex; align-items: center; gap: 11px; width: 100%; padding: 9px 12px; border: 0; border-radius: 10px; background: transparent; cursor: pointer; text-align: left; font-size: 13.5px; font-weight: 400; color: #6E6873; font-family: Poppins, sans-serif;';
const NAV_ON = 'display: flex; align-items: center; gap: 11px; width: 100%; padding: 9px 12px; border: 0; border-radius: 10px; background: rgba(91,16,232,.08); cursor: pointer; text-align: left; font-size: 13.5px; font-weight: 500; color: #5B10E8; font-family: Poppins, sans-serif;';

export const SECCIONES: [string, string, string][] = [
  ['/', 'Inicio', '◆'], ['/clientes', 'Clientes', '◐'], ['/calendarios', 'Calendarios', '▦'], ['/recursos', 'Recursos', '▤'], ['/prompts', 'Prompts IA', '✦'], ['/tutoriales', 'Tutoriales', '▶'], ['/guias', 'Guías', '◇'], ['/sistemas-de-diseno', 'Sistemas de diseño', '◈']
].filter(([href]) => !(OCULTAR_TUTORIALES && href === '/tutoriales')) as [string, string, string][];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { perfil } = useHub();
  const [palette, setPalette] = useState(false);
  // El menú mobile queda abierto solo en la página donde se abrió: navegar lo cierra.
  const [menuEn, setMenuEn] = useState<string | null>(null);
  const menu = menuEn === path;
  const setMenu = (abierto: boolean) => setMenuEn(abierto ? path : null);
  const inicio = path === '/';
  const raiz = '/' + (path.split('/')[1] ?? '');
  const editor = !!perfil && perfil.rol !== 'lector';

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
    };
    const abrir = () => setPalette(true);
    window.addEventListener('keydown', k);
    window.addEventListener('hub:buscar', abrir);
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('hub:buscar', abrir); };
  }, []);
  const nav = (
    <nav style={sx('display: flex; flex-direction: column; gap: 2px;')}>
      {SECCIONES.map(([href, label, icon]) => (
        <HLink key={href} href={href} s={raiz === href ? NAV_ON : NAV} h="background: rgba(91,16,232,.05);">
          <span style={sx('width: 15px; font-size: 12px; opacity: .55;')}>{icon}</span>
          <span>{label}</span>
        </HLink>
      ))}
    </nav>
  );

  return (
    <div style={sx('display: flex; align-items: flex-start; min-height: 100vh; background: #FFF6F2;')}>
      {!inicio && (
        <>
          <aside className="sidebar" style={sx('position: sticky; top: 0; flex: 0 0 236px; width: 236px; height: 100vh; display: flex; flex-direction: column; padding: 26px 18px 20px; background: #FFFFFF; border-right: 1px solid rgba(34,31,38,.08);')}>
            <Logo />
            {nav}
            <div style={sx('flex: 1;')} />
            {editor && (
              <HLink href="/admin" s={NAV + ' margin-bottom: 10px;'} h="background: rgba(91,16,232,.05); color: #5B10E8;">
                <span style={sx('width: 15px; font-size: 12px; opacity: .55;')}>⚙</span><span>Administrar</span>
              </HLink>
            )}
            <BotonBuscar onClick={() => setPalette(true)} />
            <Usuario />
          </aside>
          <div className="mobilebar">
            <Logo />
            <span style={sx('flex: 1;')} />
            <button type="button" aria-label="Buscar" onClick={() => setPalette(true)} style={sx('border: 1px solid rgba(34,31,38,.12); background: #FFF6F2; border-radius: 10px; width: 38px; height: 38px; color: #5B10E8; font-size: 15px;')}>⌕</button>
            <button type="button" aria-label="Menú" onClick={() => setMenu(!menu)} style={sx('border: 1px solid rgba(34,31,38,.12); background: #FFFFFF; border-radius: 10px; width: 38px; height: 38px; color: #221F26; font-size: 15px;')}>{menu ? '✕' : '☰'}</button>
            {menu && (
              <div style={sx('position: absolute; left: 0; right: 0; top: 100%; padding: 12px 16px 18px; background: #FFFFFF; border-bottom: 1px solid rgba(34,31,38,.08); box-shadow: 0 20px 40px -30px rgba(34,31,38,.5); animation: pop .16s ease;')}>
                {nav}
                {editor && <HLink href="/admin" s={NAV} h="color: #5B10E8;"><span style={sx('width: 15px; font-size: 12px; opacity: .55;')}>⚙</span><span>Administrar</span></HLink>}
                <Usuario />
              </div>
            )}
          </div>
        </>
      )}
      <main className={inicio ? 'main main-inicio' : 'main'} style={sx('flex: 1; min-width: 0; padding: 0 0 100px;')}>{children}</main>
      {palette && <Palette cerrar={() => setPalette(false)} />}
    </div>
  );
}

function Logo() {
  return (
    <HLink href="/" s="display: flex; flex-direction: column; align-items: flex-start; gap: 7px; border: 0; background: transparent; padding: 6px 8px 0; margin-bottom: 30px; cursor: pointer; text-align: left;" className="logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/lader-logo-violeta.png" alt="Lader" width={605} height={138} style={sx('display: block; width: auto; height: 22px;')} />
      <span style={sx('font-size: 9.5px; font-weight: 500; letter-spacing: .2em; color: #A8A2AE;')}>DESIGN HUB</span>
    </HLink>
  );
}

function BotonBuscar({ onClick }: { onClick: () => void }) {
  return (
    <HButton onClick={onClick} s="display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 12px; border: 1px solid rgba(34,31,38,.12); border-radius: 12px; background: #FFF6F2; cursor: pointer;" h="border-color: #5B10E8; background: rgba(91,16,232,.04);">
      <span style={sx('font-size: 13px; color: #5B10E8;')}>⌕</span>
      <span style={sx('font-size: 12.5px; font-weight: 500; color: #6E6873;')}>Buscar</span>
      <span style={sx('flex: 1;')} />
      <span style={sx('font-size: 10px; font-weight: 500; letter-spacing: .06em; color: #A8A2AE; border: 1px solid rgba(34,31,38,.12); border-radius: 6px; padding: 2px 5px;')}>⌘ K</span>
    </HButton>
  );
}

function Usuario() {
  const { perfil } = useHub();
  if (!perfil) {
    return (
      <HLink href="/login?next=/admin" s="display: block; margin-top: 14px; padding: 0 4px; font-size: 11px; font-weight: 500; color: #A8A2AE;" h="color: #5B10E8;">Acceso del equipo →</HLink>
    );
  }
  return (
    <form action="/auth/salir" method="post" style={sx('display: flex; align-items: center; gap: 8px; margin-top: 14px; padding: 0 4px;')}>
      <span style={sx('flex: 1; min-width: 0; font-size: 11px; color: #A8A2AE; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')} title={perfil.email}>{perfil.email}</span>
      <HButton type="submit" s="border: 0; background: transparent; padding: 0; font-size: 11px; font-weight: 500; color: #A8A2AE; cursor: pointer;" h="color: #E51E9B;">Salir</HButton>
    </form>
  );
}

interface Hit { titulo: string; sub: string; inicial: string; bg: string; href?: string; drive?: { titulo: string; url: string; sub: string } }

function Palette({ cerrar }: { cerrar: () => void }) {
  const d = useHub();
  const router = useRouter();
  const abrir = useAbrir();
  const [pq, setPq] = useState('');

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [cerrar]);

  const grupos = useMemo(() => {
    const n = norm(pq);
    const hit = (s: string | null | undefined) => norm(s).includes(n);
    const out: { label: string; items: Hit[] }[] = [];
    const recs = n ? d.recursos.filter((r) => hit(r.nombre) || hit(r.descripcion) || hit(r.cat_label) || r.tags.some(hit) || r.ideal.some(hit)) : d.recursos.slice(0, 4);
    const prs = n ? d.prompts.filter((p) => hit(p.nombre) || hit(p.descripcion) || hit(p.tool) || p.tags.some(hit)) : d.prompts.slice(0, 3);
    const tus = n ? d.tutoriales.filter((t) => hit(t.titulo) || hit(t.descripcion) || hit(t.tool)) : d.tutoriales.slice(0, 3);
    const mks = n ? d.marcas.filter((m) => hit(m.nombre) || hit(m.sector) || hit(m.descripcion)) : d.marcas.slice(0, 3);
    const cps = n ? d.marcas.flatMap((m) => m.marca_links.filter((l) => hit(l.titulo) || hit(l.detalle) || l.contenido.some(hit)).map((l) => ({ m, l }))) : [];
    const fmts = n ? FORMATOS.flatMap((g) => g.items.map((x) => ({ ...x, grupo: g.titulo }))).filter((x) => hit(x.nombre) || hit(x.nota) || hit(x.grupo)) : [];
    if (recs.length) out.push({ label: 'RECURSOS', items: recs.slice(0, 5).map((r) => ({ titulo: r.nombre, sub: r.cat_label, inicial: r.nombre.slice(0, 1), bg: r.bg || '#5B10E8', href: `/recursos/${r.id}` })) });
    if (prs.length) out.push({ label: 'PROMPTS', items: prs.slice(0, 5).map((p) => ({ titulo: p.nombre, sub: p.tool, inicial: '✦', bg: p.bg || '#5B10E8', href: `/prompts/${p.id}` })) });
    if (tus.length) out.push({ label: 'TUTORIALES', items: tus.slice(0, 5).map((t) => ({ titulo: t.corto || t.titulo, sub: `${t.tool} · ${t.dur}`, inicial: '▶', bg: t.bg || '#5B10E8', href: `/tutoriales/${t.id}` })) });
    if (mks.length) out.push({ label: 'CLIENTES', items: mks.slice(0, 5).map((m) => ({ titulo: m.nombre, sub: m.sector, inicial: m.iniciales || iniciales(m.nombre), bg: portada(m), href: `/clientes/${m.id}` })) });
    if (cps.length) out.push({ label: 'CARPETAS', items: cps.slice(0, 6).map(({ m, l }) => ({ titulo: l.titulo, sub: `${m.nombre} · ${l.origen}`, inicial: '▣', bg: portada(m), drive: { titulo: l.titulo, url: l.url, sub: m.nombre } })) });
    if (fmts.length) out.push({ label: 'GUÍAS', items: fmts.slice(0, 5).map((x) => ({ titulo: `${x.nombre} · ${x.w} × ${x.h}`, sub: x.grupo, inicial: '◇', bg: 'linear-gradient(150deg, #5B10E8, #9A5BFF)', href: '/guias' })) });
    return out;
  }, [pq, d]);

  const ir = (e: React.MouseEvent, it: Hit) => {
    if (it.drive) {
      abrir(e, it.drive);
      if (!e.defaultPrevented) window.open(it.drive.url, '_blank', 'noopener');
    } else if (it.href) router.push(it.href);
    cerrar();
  };

  return (
    <div onClick={cerrar} style={sx('position: fixed; inset: 0; z-index: 90; background: rgba(34,31,38,.38); backdrop-filter: blur(3px); animation: fade .16s ease; display: flex; justify-content: center; align-items: flex-start; padding: 12vh 20px 20px;')}>
      <div onClick={(e) => e.stopPropagation()} style={sx('width: 100%; max-width: 620px; background: #FFFFFF; border-radius: 22px; box-shadow: 0 40px 90px -30px rgba(34,31,38,.55); overflow: hidden; animation: pop .18s ease;')}>
        <div style={sx('display: flex; align-items: center; gap: 14px; padding: 20px 24px; border-bottom: 1px solid rgba(34,31,38,.08);')}>
          <span style={sx('font-size: 15px; color: #5B10E8;')}>⌕</span>
          <input value={pq} onChange={(e) => setPq(e.target.value)} autoFocus placeholder="Buscar en Lader Design Hub" style={sx('flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font-size: 16.5px; color: #221F26;')} />
          <span style={sx('font-size: 10px; font-weight: 500; color: #A8A2AE; border: 1px solid rgba(34,31,38,.12); border-radius: 6px; padding: 3px 6px;')}>ESC</span>
        </div>
        <div style={sx('max-height: 52vh; overflow-y: auto; padding: 10px 12px 14px;')}>
          {grupos.map((g) => (
            <div key={g.label} style={sx('padding: 10px 10px 4px;')}>
              <p style={sx('margin: 0 0 6px; font-size: 9.5px; font-weight: 600; letter-spacing: .18em; color: #A8A2AE;')}>{g.label}</p>
              {g.items.map((it, i) => (
                <HDiv key={i} onClick={(e) => ir(e, it)} s="display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; border: 0; border-radius: 12px; background: transparent; cursor: pointer; text-align: left;" h="background: rgba(91,16,232,.06);">
                  <span style={sx(`flex: 0 0 26px; height: 26px; display: grid; place-items: center; border-radius: 8px; background: ${it.bg}; color: #FFFFFF; font-size: 11px; font-weight: 600;`)}>{it.inicial}</span>
                  <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column;')}>
                    <span style={sx('font-size: 14px; font-weight: 500;')}>{it.titulo}</span>
                    <span style={sx('font-size: 11.5px; color: #A8A2AE;')}>{it.sub}</span>
                  </span>
                  <span style={sx('font-size: 12px; color: #C0C0C0;')}>↵</span>
                </HDiv>
              ))}
            </div>
          ))}
          {grupos.length === 0 && (
            <p style={sx('margin: 0; padding: 30px 20px; text-align: center; font-size: 13.5px; color: #A8A2AE;')}>Sin resultados para “{pq}”. Probá con “producto”, “voz” o “reel”.</p>
          )}
        </div>
      </div>
    </div>
  );
}
