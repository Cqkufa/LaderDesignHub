'use client';

import { notFound, useParams } from 'next/navigation';
import { useState } from 'react';
import { driveEmbed, useAbrir } from '@/components/drive';
import { useHub } from '@/components/hub';
import { logoBg, pill, portada } from '@/components/marca-util';
import { Bloque, Chips, HA, HButton, HSpan, iniciales, Migas, sx, TAB, TAB_ON, useCopiar } from '@/components/ui';
import { nombreMes, resumenPiezas } from '@/lib/meses';
import type { Marca, MarcaLink } from '@/lib/types';

const ICON: Record<string, string> = { identidad: '◎', fotos: '▣', comercial: '▤', graficos: '✧', templates: '⧉', crudos: '◌', otros: '…' };
const ORIGEN_LOGO: Record<string, [string, string]> = {
  Drive: ['/icons/drive.svg', '62%'],
  Canva: ['https://www.google.com/s2/favicons?domain=canva.com&sz=128', 'cover'],
  Dropbox: ['https://www.google.com/s2/favicons?domain=dropbox.com&sz=128', '56%']
};
const ALT = [300, 220, 360, 250, 320, 210, 340, 260, 290];
const GRUPOS: Record<string, [string, string, string, number, boolean][]> = {
  Orgánico: [['Feed', 'Posteos y carruseles · 4:5', '4 / 5', 210, false], ['Historia', 'Historias · 9:16', '9 / 16', 150, false], ['Reel', 'Reels · 9:16', '9 / 16', 150, true]],
  Pauta: [['1:1', 'Formato cuadrado · 1:1', '1 / 1', 200, false], ['Story', 'Story · 9:16', '9 / 16', 150, false], ['Video', 'Videos · 9:16', '9 / 16', 150, true]]
};
const NOMBRE: Record<string, string> = { Feed: 'Feed', Historia: 'Historias', Reel: 'Reels', '1:1': 'Posteos 1:1', Story: 'Stories', Video: 'Videos' };
const cuenta = (k: number, uno: string, varios: string) => `${k} ${k === 1 ? uno : varios}`;

export default function MarcaPage() {
  const { id } = useParams<{ id: string }>();
  const { marcas } = useHub();
  const m = marcas.find((x) => x.id === id);
  const [tab, setTab] = useState('recursos');
  if (!m) notFound();

  const tabs: [string, string, string][] = [
    ['recursos', 'Recursos', String(m.marca_links.length)],
    ['referencias', 'Referencias', String(m.marca_referencias.length)],
    ['piezas', 'Piezas', String(m.marca_piezas.length)],
    ['calendarios', 'Calendarios', String(m.calendarios?.filter((c) => c.publicado).length ?? 0)],
    ...(m.manual && m.manual.tipo !== 'identidad' ? [['manual', 'Manual', ''] as [string, string, string]] : [])
  ];
  const info = [['SECTOR', m.sector], ['CLIENTE DESDE', m.desde], ['RESPONSABLE', m.responsable], ['ACTUALIZADO', fecha(m.actualizado)]].filter(([, v]) => v);

  return (
    <section className="sec" style={sx('padding: 34px 56px 0; max-width: 1180px;')}>
      <Migas items={[['Design Hub', '/'], ['Clientes', '/clientes']]} actual={m.nombre} mb={32} />

      <div style={sx(`position: relative; height: 220px; border-radius: 26px; background: ${portada(m)};`)}>
        <span style={sx(`position: absolute; left: 28px; bottom: -36px; width: 86px; height: 86px; display: grid; place-items: center; border-radius: 24px; background: ${logoBg(m)}; box-shadow: 0 14px 30px -14px rgba(34,31,38,.45); font-size: 27px; font-weight: 600; letter-spacing: -.03em; color: ${m.colores[0]};`)}>{m.logo_url ? '' : m.iniciales || iniciales(m.nombre)}</span>
      </div>

      <div style={sx('display: flex; flex-wrap: wrap; justify-content: space-between; gap: 32px; padding: 56px 0 0;')}>
        <div style={sx('flex: 1 1 380px; min-width: 0;')}>
          <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px;')}>
            <h1 style={sx('margin: 0; font-size: clamp(32px, 4vw, 48px); line-height: 1; font-weight: 600; letter-spacing: -.03em;')}>{m.nombre}</h1>
            <span style={sx(pill(m.estado))}>{m.estado}</span>
          </div>
          <p style={sx('margin: 12px 0 0; font-size: 10.5px; font-weight: 600; letter-spacing: .18em; color: #5B10E8;')}>{m.sector.toUpperCase()}</p>
          {m.descripcion && <p style={sx('margin: 20px 0 0; font-size: 16.5px; line-height: 1.6; color: #6E6873; max-width: 56ch; text-wrap: pretty;')}>{m.descripcion}</p>}
        </div>
        <div style={sx('flex: 0 1 340px; display: grid; grid-template-columns: 1fr 1fr; gap: 1px; align-self: flex-start; background: rgba(34,31,38,.09); border: 1px solid rgba(34,31,38,.09); border-radius: 18px; overflow: hidden;')}>
          {info.map(([k, v]) => (
            <div key={k} style={sx('display: flex; flex-direction: column; gap: 5px; padding: 14px 16px; background: #FFFFFF;')}>
              <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>{k}</span>
              <span style={sx('font-size: 13.5px; font-weight: 500;')}>{v}</span>
            </div>
          ))}
          <div style={sx('grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px; background: #FFFFFF;')}>
            <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>PALETA</span>
            <span style={sx('display: flex; gap: 6px;')}>
              {m.colores.map((c, i) => <span key={i} title={c} style={sx(`width: 22px; height: 22px; border-radius: 100px; border: 1px solid rgba(34,31,38,.1); background: ${c};`)} />)}
            </span>
          </div>
        </div>
      </div>

      <div className="sticky-tabs" style={sx('position: sticky; top: 0; z-index: 5; display: flex; gap: 4px; margin: 44px 0 0; padding: 10px 0; background: #FFF6F2; border-bottom: 1px solid rgba(34,31,38,.1); overflow-x: auto;')}>
        {tabs.map(([t, label, count]) => (
          <button key={t} type="button" onClick={() => setTab(t)} style={sx(tab === t ? TAB_ON : TAB)}>
            {label}<span style={sx('font-size: 11px; font-weight: 500; opacity: .55;')}>{count}</span>
          </button>
        ))}
      </div>

      {tab === 'recursos' && <TabRecursos m={m} />}
      {tab === 'manual' && <TabManual m={m} />}
      {tab === 'referencias' && <TabReferencias m={m} />}
      {tab === 'piezas' && <TabPiezas m={m} />}
      {tab === 'calendarios' && <TabCalendarios m={m} />}
    </section>
  );
}

function fecha(iso: string) {
  const d = new Date(iso);
  return isNaN(+d) ? iso : d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
}

function TabRecursos({ m }: { m: Marca }) {
  const abrir = useAbrir();
  // Si hay dos carpetas con el mismo título, se numeran.
  const total: Record<string, number> = {}, visto: Record<string, number> = {};
  m.marca_links.forEach((r) => { total[r.titulo] = (total[r.titulo] || 0) + 1; });
  const links = m.marca_links.map((r) => {
    visto[r.titulo] = (visto[r.titulo] || 0) + 1;
    return { ...r, titulo: total[r.titulo] > 1 ? `${r.titulo} ${visto[r.titulo]}` : r.titulo };
  });
  const esEditable = (r: MarcaLink) => r.tipo === 'templates' || r.origen === 'Canva';
  const carpetas = links.filter((r) => !esEditable(r));
  const editables = links.filter(esEditable);
  const manual = m.manual;
  const manualMeta = manual ? [manual.formato, manual.version, manual.actualizado ? `Actualizado ${manual.actualizado}` : ''].filter(Boolean).join(' · ') : '';

  return (
    <div style={sx('padding-top: 30px; animation: up .25s ease;')}>
      {manual && (
        <div style={sx('margin-bottom: 14px;')}>
          <HA href={manual.url} onClick={(e) => abrir(e, { titulo: manual.titulo, url: manual.url, sub: m.nombre })} s="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; padding: 24px 28px; border-radius: 22px; background: #221F26; color: #FFF6F2;" h="background: #2E2934; color: #FFF6F2;">
            <span style={sx('display: flex; align-items: center; gap: 18px; min-width: 0;')}>
              <span style={sx(`flex: 0 0 46px; height: 58px; border-radius: 8px; background: ${portada(m)};`)} />
              <span style={sx('display: flex; flex-direction: column; gap: 5px; min-width: 0;')}>
                <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .18em; color: #C9E265;')}>{manual.etiqueta || 'MANUAL DE MARCA'}</span>
                <span style={sx('font-size: 17px; font-weight: 500; letter-spacing: -.012em;')}>{manual.titulo}</span>
                {manualMeta && <span style={sx('font-size: 12px; color: rgba(255,246,242,.6);')}>{manualMeta}</span>}
              </span>
            </span>
            <span style={sx('display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 12.5px; font-weight: 500; white-space: nowrap;')}>
              {manual.cta || (driveEmbed(manual.url) ? 'Ver carpeta' : 'Abrir manual ↗')}
            </span>
          </HA>
        </div>
      )}

      <div style={sx('display: flex; flex-direction: column; gap: 40px; margin-top: 40px;')}>
        {carpetas.length > 0 && (
          <div>
            <Bloque titulo="CARPETAS CON MATERIAL" dato={cuenta(carpetas.length, 'carpeta', 'carpetas')} mb={16} />
            <GrillaLinks links={carpetas} marca={m.nombre} />
          </div>
        )}
        {editables.length > 0 && (
          <div>
            <Bloque titulo="EDITABLES" dato={cuenta(editables.length, 'editable', 'editables')} mb={16} />
            <GrillaLinks links={editables} marca={m.nombre} />
          </div>
        )}
        {m.marca_ia.length > 0 && (
          <div>
            <Bloque titulo="IAS QUE USAMOS" dato={cuenta(m.marca_ia.length, 'herramienta', 'herramientas')} mb={16} />
            <IaGrilla m={m} />
          </div>
        )}
        {m.marca_links.length === 0 && !manual && <p style={sx('margin: 0; padding: 10px 0; font-size: 14px; color: #A8A2AE;')}>Todavía no hay carpetas cargadas.</p>}
      </div>
    </div>
  );
}

function GrillaLinks({ links, marca }: { links: MarcaLink[]; marca: string }) {
  const abrir = useAbrir();
  return (
    <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px;')}>
      {links.map((r) => {
        const logo = ORIGEN_LOGO[r.origen];
        const iconBg = logo ? `#FFFFFF center / ${logo[1]} no-repeat url("${logo[0]}")` : 'rgba(91,16,232,.07)';
        const enHub = !!driveEmbed(r.url);
        const cta = r.origen === 'Canva' ? 'Abrir en Canva ↗' : enHub ? 'Ver carpeta' : `Abrir en ${r.origen || 'link'} ↗`;
        return (
          <HA key={r.id} href={r.url} onClick={(e) => abrir(e, { titulo: r.titulo, url: r.url, sub: `${marca} · ${r.detalle}` })} s="position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 20px; padding: 20px; border: 1px solid rgba(34,31,38,.09); border-radius: 20px; background: #FFFFFF; color: #221F26; transition: transform .18s ease, border-color .18s ease;" h="transform: translateY(-3px); border-color: rgba(91,16,232,.45); color: #221F26;">
            <span style={sx('display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;')}>
              <span style={sx(`width: 42px; height: 42px; display: grid; place-items: center; border-radius: 12px; overflow: hidden; border: 1px solid rgba(34,31,38,.08); background: ${iconBg}; color: #5B10E8; font-size: 16px;`)}>{logo ? '' : ICON[r.tipo] || '↗'}</span>
              <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .12em; color: #A8A2AE; border: 1px solid rgba(34,31,38,.1); border-radius: 100px; padding: 4px 9px;')}>{(r.origen || 'Link').toUpperCase()}</span>
            </span>
            <span style={sx('display: flex; flex-direction: column; gap: 6px;')}>
              <span style={sx('font-size: 16px; font-weight: 500; letter-spacing: -.012em;')}>{r.titulo}</span>
              <span style={sx('font-size: 12.5px; line-height: 1.5; color: #6E6873;')}>{r.detalle}</span>
            </span>
            <span style={sx('font-size: 12px; font-weight: 500; color: #5B10E8;')}>{cta}</span>
            {r.contenido.length > 0 && (
              <HSpan s="position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: 20px; background: rgba(255,255,255,.97); opacity: 0; transition: opacity .18s ease;" h="opacity: 1;">
                <span style={sx('display: flex; align-items: baseline; justify-content: space-between; gap: 10px;')}>
                  <span style={sx('font-size: 10px; font-weight: 600; letter-spacing: .16em; color: #5B10E8;')}>CONTIENE</span>
                  <span style={sx('font-size: 11px; color: #A8A2AE;')}>{r.titulo}</span>
                </span>
                <span className="scroll-fino" style={sx('display: flex; flex-direction: column; gap: 6px; flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; margin-right: -8px; padding-right: 8px;')}>
                  {r.contenido.map((c) => (
                    <span key={c} style={sx('display: flex; align-items: flex-start; gap: 9px; font-size: 13.5px; line-height: 1.35; font-weight: 500; color: #221F26;')}><span style={sx('flex: 0 0 5px; height: 5px; margin-top: 7px; border-radius: 100px; background: #E51E9B;')} />{c}</span>
                  ))}
                </span>
                <span style={sx('font-size: 12px; font-weight: 500; color: #5B10E8;')}>{cta}</span>
              </HSpan>
            )}
          </HA>
        );
      })}
    </div>
  );
}

function IaGrilla({ m }: { m: Marca }) {
  const { recursos } = useHub();
  return (
    <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px;')}>
      {m.marca_ia.map((x) => {
        const rec = recursos.find((r) => r.id === x.recurso_id);
        const logo = rec?.logo_url ? `#FFFFFF center / cover no-repeat url("${rec.logo_url}")` : '#5B10E8';
        return (
          <HA key={x.id} href={x.url || rec?.url || '#'} s="display: flex; flex-direction: column; gap: 20px; padding: 20px; border: 1px solid rgba(34,31,38,.09); border-radius: 20px; background: #FFFFFF; color: #221F26; transition: transform .18s ease, border-color .18s ease;" h="transform: translateY(-3px); border-color: rgba(91,16,232,.45); color: #221F26;">
            <span style={sx(`width: 42px; height: 42px; border-radius: 12px; overflow: hidden; border: 1px solid rgba(34,31,38,.12); background: ${logo};`)} />
            <span style={sx('display: flex; flex-direction: column; gap: 6px;')}>
              <span style={sx('font-size: 16px; font-weight: 500; letter-spacing: -.012em;')}>{x.nombre}</span>
              <span style={sx('font-size: 12.5px; line-height: 1.5; color: #6E6873;')}>{[x.uso, x.detalle].filter(Boolean).join(' · ')}</span>
            </span>
            <span style={sx('font-size: 12px; font-weight: 500; color: #5B10E8;')}>Abrir {x.nombre} ↗</span>
          </HA>
        );
      })}
    </div>
  );
}

function TabManual({ m }: { m: Marca }) {
  const abrir = useAbrir();
  const manual = m.manual!;
  const meta = [manual.formato, manual.version, manual.actualizado ? `Actualizado ${manual.actualizado}` : ''].filter(Boolean).join(' · ');
  const identidad = m.marca_links.find((r) => r.tipo === 'identidad');
  return (
    <div style={sx('display: flex; flex-wrap: wrap; gap: 36px; padding-top: 34px; animation: up .25s ease;')}>
      <div style={sx(`position: relative; flex: 0 0 280px; max-width: 100%; aspect-ratio: 3 / 4; border-radius: 16px; overflow: hidden; background: ${portada(m)}; box-shadow: 0 30px 60px -36px rgba(34,31,38,.6);`)}>
        <span style={sx('position: absolute; left: 24px; top: 24px; font-size: 9.5px; font-weight: 600; letter-spacing: .2em; color: rgba(255,255,255,.85);')}>MANUAL DE MARCA</span>
        <span style={sx('position: absolute; left: 24px; right: 24px; bottom: 24px; font-size: 26px; font-weight: 600; line-height: 1.05; letter-spacing: -.03em; color: #FFFFFF;')}>{m.nombre}</span>
      </div>
      <div style={sx('flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column;')}>
        <h2 style={sx('margin: 0; font-size: 26px; font-weight: 500; letter-spacing: -.02em;')}>{manual.titulo}</h2>
        {meta && <p style={sx('margin: 10px 0 0; font-size: 13.5px; color: #6E6873;')}>{meta}</p>}
        {manual.incluye.length > 0 && (
          <>
            <h3 style={sx('margin: 30px 0 14px; font-size: 10.5px; font-weight: 600; letter-spacing: .18em; color: #A8A2AE;')}>QUÉ INCLUYE</h3>
            <ul style={sx('margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px 20px;')}>
              {manual.incluye.map((x) => <li key={x} style={sx('display: flex; gap: 10px; font-size: 14px; line-height: 1.5; color: #221F26;')}><span style={sx('color: #5B10E8;')}>—</span><span>{x}</span></li>)}
            </ul>
          </>
        )}
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; margin-top: 34px;')}>
          <HA href={manual.url} onClick={(e) => abrir(e, { titulo: manual.titulo, url: manual.url, sub: m.nombre })} s="display: inline-flex; align-items: center; gap: 8px; padding: 14px 22px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13.5px; font-weight: 500;" h="background: #E51E9B; color: #FFF6F2;">Abrir manual ↗</HA>
          {identidad && (
            <HA href={identidad.url} onClick={(e) => abrir(e, { titulo: identidad.titulo, url: identidad.url, sub: m.nombre })} s="display: inline-flex; align-items: center; gap: 8px; padding: 14px 22px; border-radius: 100px; border: 1px solid rgba(34,31,38,.14); color: #221F26; font-size: 13.5px; font-weight: 500;" h="border-color: #5B10E8; color: #5B10E8;">Carpeta de identidad</HA>
          )}
        </div>
      </div>
    </div>
  );
}

function grad(c: string[], i: number) {
  const [a, b = a, d = b] = c;
  return [`linear-gradient(${120 + i * 23}deg, ${a}, ${b})`, `linear-gradient(${160 + i * 17}deg, ${d}, ${a})`, `linear-gradient(${200 + i * 11}deg, ${b}, ${d})`][i % 3];
}

function TabReferencias({ m }: { m: Marca }) {
  const abrir = useAbrir();
  const [tipo, setTipo] = useState('Todas');
  const refs = m.marca_referencias.filter((r) => tipo === 'Todas' || r.tipo === tipo);
  return (
    <div style={sx('padding-top: 26px; animation: up .25s ease;')}>
      <div style={sx('display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 22px;')}>
        <Chips list={['Todas', 'Moodboard', 'Aprobada', 'Campaña', 'Estilo']} active={tipo} set={setTipo} />
      </div>
      <div style={sx('columns: 3 240px; column-gap: 14px;')}>
        {refs.map((r, i) => (
          <HA key={r.id} href={r.url} onClick={(e) => abrir(e, { titulo: r.titulo, url: r.url, sub: `${m.nombre} · ${r.tipo}` })} s={`position: relative; display: block; break-inside: avoid; margin: 0 0 14px; border-radius: 18px; overflow: hidden; height: ${ALT[i % ALT.length]}px; background: ${r.imagen_url ? `center / cover no-repeat url("${r.imagen_url}")` : grad(m.colores, i)};`} h="filter: saturate(1.12);">
            <span style={sx('position: absolute; left: 14px; top: 14px; font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: #221F26; background: rgba(255,255,255,.9); padding: 5px 9px; border-radius: 100px;')}>{r.tipo.toUpperCase()}</span>
            <span style={sx('position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; padding: 36px 16px 14px; background: linear-gradient(transparent, rgba(34,31,38,.55));')}>
              <span style={sx('font-size: 13.5px; font-weight: 500; color: #FFFFFF;')}>{r.titulo}</span>
              <span style={sx('font-size: 12px; color: rgba(255,255,255,.85);')}>↗</span>
            </span>
          </HA>
        ))}
      </div>
      {refs.length === 0 && <p style={sx('margin: 0; padding: 30px 0; font-size: 14px; color: #A8A2AE;')}>Todavía no hay referencias cargadas.</p>}
    </div>
  );
}

function TabPiezas({ m }: { m: Marca }) {
  const abrir = useAbrir();
  const [canal, setCanal] = useState('Orgánico');
  const piezas = m.marca_piezas.filter((p) => p.canal === canal);
  let gi = 0;
  const grupos = GRUPOS[canal].map(([fmt, detalle, ratio, min, esVideo]) => {
    const items = piezas.filter((p) => p.formato === fmt).map((p) => ({ ...p, bg: p.imagen_url ? `center / cover no-repeat url("${p.imagen_url}")` : grad(m.colores, ++gi) }));
    return { label: NOMBRE[fmt], detalle: detalle.split(' · ')[1], ratio, min, esVideo, items };
  }).filter((g) => g.items.length);

  return (
    <div style={sx('padding-top: 26px; animation: up .25s ease;')}>
      <div style={sx('display: inline-flex; gap: 4px; padding: 4px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); border-radius: 14px;')}>
        {['Orgánico', 'Pauta'].map((c) => (
          <button key={c} type="button" onClick={() => setCanal(c)} style={sx(`display: flex; align-items: center; gap: 8px; border: 0; border-radius: 10px; padding: 9px 18px; font-size: 13px; cursor: pointer; font-family: Poppins, sans-serif; ${canal === c ? 'background: #221F26; color: #FFF6F2; font-weight: 500;' : 'background: transparent; color: #6E6873; font-weight: 400;'}`)}>
            {c}<span style={sx('font-size: 11px; font-weight: 500; opacity: .6;')}>{m.marca_piezas.filter((p) => p.canal === c).length}</span>
          </button>
        ))}
      </div>
      <div style={sx('display: flex; flex-direction: column; gap: 44px; margin-top: 34px;')}>
        {grupos.map((g) => (
          <div key={g.label}>
            <div style={sx('display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: 14px; margin-bottom: 18px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
              <div style={sx('display: flex; align-items: baseline; gap: 12px;')}>
                <h3 style={sx('margin: 0; font-size: 18px; font-weight: 500; letter-spacing: -.015em;')}>{g.label}</h3>
                <span style={sx('font-size: 11px; font-weight: 500; letter-spacing: .08em; color: #A8A2AE;')}>{g.detalle}</span>
              </div>
              <span style={sx('font-size: 11.5px; font-weight: 500; color: #A8A2AE;')}>{cuenta(g.items.length, 'pieza', 'piezas')}</span>
            </div>
            <div style={sx(`display: grid; grid-template-columns: repeat(auto-fill, minmax(${g.min}px, 1fr)); gap: 14px;`)}>
              {g.items.map((p) => (
                <HA key={p.id} href={p.url} onClick={(e) => abrir(e, { titulo: p.titulo, url: p.url, sub: `${m.nombre} · ${g.label}` })} s="display: flex; flex-direction: column; gap: 10px; color: #221F26;" h="color: #5B10E8;">
                  <span style={sx(`position: relative; display: block; width: 100%; aspect-ratio: ${g.ratio}; border-radius: 16px; overflow: hidden; background: ${p.bg}; border: 1px solid rgba(34,31,38,.07);`)}>
                    {g.esVideo && <span style={sx('position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 40px; height: 40px; display: grid; place-items: center; border-radius: 100px; background: rgba(255,255,255,.92); color: #221F26; font-size: 11px;')}>▶</span>}
                  </span>
                  <span style={sx('display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 2px;')}>
                    <span style={sx('font-size: 13px; font-weight: 500;')}>{p.titulo}</span>
                    <span style={sx('font-size: 11px; color: #A8A2AE; white-space: nowrap;')}>{p.fecha}</span>
                  </span>
                </HA>
              ))}
            </div>
          </div>
        ))}
      </div>
      {piezas.length === 0 && <p style={sx('margin: 0; padding: 30px 0; font-size: 14px; color: #A8A2AE;')}>Todavía no hay piezas cargadas.</p>}
    </div>
  );
}

function TabCalendarios({ m }: { m: Marca }) {
  const { copiado, copiar } = useCopiar();
  const cals = [...(m.calendarios ?? [])].filter((c) => c.publicado).sort((a, b) => b.anio - a.anio || b.mes - a.mes);
  return (
    <div style={sx('padding-top: 30px; animation: up .25s ease;')}>
      <p style={sx('margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #6E6873; max-width: 64ch;')}>
        Cada calendario es una presentación con las piezas del mes. Mandale al cliente el link: ve solo su calendario, sin el resto del hub.
      </p>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px;')}>
        {cals.map((c) => {
          const link = `/calendario/${c.id}`;
          return (
            <div key={c.id} style={sx('position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 18px; padding: 24px; border-radius: 22px; background: #1D1825; color: #FFF6F2;')}>
              <span style={sx('position: absolute; inset: 0; pointer-events: none; background-image: radial-gradient(60% 60% at 100% 0%, rgba(122,43,255,.4), rgba(122,43,255,0) 70%);')} />
              <span style={sx('position: relative; display: flex; flex-direction: column; gap: 4px;')}>
                <span style={sx('font-size: 10px; font-weight: 600; letter-spacing: .18em; color: rgba(255,246,242,.55);')}>CALENDARIO · {c.anio}</span>
                <span style={sx('font-size: 34px; font-weight: 600; letter-spacing: -.035em; background: linear-gradient(100deg, #A27BFF, #E51E9B); -webkit-background-clip: text; background-clip: text; color: transparent;')}>{nombreMes(c.mes)}</span>
                <span style={sx('font-size: 12.5px; color: #C9E265;')}>{resumenPiezas(c.calendario_piezas) || 'Sin piezas todavía'}</span>
              </span>
              <span style={sx('position: relative; display: flex; flex-wrap: wrap; gap: 8px;')}>
                <HA href={link} s="padding: 10px 16px; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 12.5px; font-weight: 500;" h="background: #C9E265; color: #221F26;">Ver presentación ↗</HA>
                <HButton onClick={() => copiar(`${window.location.origin}${link}`, c.id)} s="padding: 10px 16px; border: 1px solid rgba(255,246,242,.25); border-radius: 100px; background: transparent; color: #FFF6F2; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="border-color: #FFF6F2;">{copiado === c.id ? '✓ Link copiado' : 'Copiar link'}</HButton>
              </span>
            </div>
          );
        })}
      </div>
      {cals.length === 0 && <p style={sx('margin: 0; padding: 20px 0; font-size: 14px; color: #A8A2AE;')}>Todavía no hay calendarios para este cliente.</p>}
    </div>
  );
}
