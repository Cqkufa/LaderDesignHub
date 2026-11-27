'use client';

import { notFound, useParams } from 'next/navigation';
import { useHub } from '@/components/hub';
import { HDiv, HLink, Migas, Relacionados, sx, type Relacionado } from '@/components/ui';

export default function WorkflowPage() {
  const { id } = useParams<{ id: string }>();
  const d = useHub();
  const w = d.workflows.find((x) => x.id === id);
  if (!w) notFound();
  const rel: Relacionado[] = [];
  w.prompts.forEach((x) => { const p = d.prompts.find((y) => y.id === x); if (p) rel.push({ kind: 'PROMPT', titulo: p.nombre, sub: p.tool, href: `/prompts/${p.id}` }); });
  w.tutos.forEach((x) => { const t = d.tutoriales.find((y) => y.id === x); if (t) rel.push({ kind: 'TUTORIAL', titulo: t.titulo, sub: `${t.tool} · ${t.dur}`, href: `/tutoriales/${t.id}` }); });
  const PASO = 'display: flex; align-items: center; gap: 24px; width: 100%; padding: 22px 26px; border: 1px solid rgba(34,31,38,.09); border-radius: 20px; background: #FFFFFF; color: #221F26; text-align: left; transition: border-color .16s ease, transform .16s ease;';

  return (
    <section className="sec" style={sx('padding: 34px 56px 0; max-width: 1000px;')}>
      <Migas items={[['Inicio', '/'], ['Workflows', '/workflows']]} actual={w.nombre} />
      <h1 style={sx('margin: 0; font-size: clamp(32px, 4.2vw, 52px); line-height: 1.02; font-weight: 600; letter-spacing: -.03em; max-width: 22ch;')}>{w.nombre}</h1>
      <p style={sx('margin: 20px 0 0; font-size: 17px; line-height: 1.55; color: #6E6873; max-width: 58ch; text-wrap: pretty;')}>{w.descripcion}</p>
      <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px;')}>
        {w.tiempo && <span style={sx('font-size: 12.5px; color: #6E6873; border: 1px solid rgba(34,31,38,.1); border-radius: 100px; padding: 7px 14px;')}>⏱ {w.tiempo}</span>}
        {w.salida && <span style={sx('font-size: 12.5px; color: #6E6873; border: 1px solid rgba(34,31,38,.1); border-radius: 100px; padding: 7px 14px;')}>◎ {w.salida}</span>}
      </div>

      <h2 style={sx('margin: 52px 0 20px; font-size: 11.5px; font-weight: 600; letter-spacing: .18em;')}>PROCESO</h2>
      <div style={sx('display: flex; flex-direction: column;')}>
        {w.steps.map((s, i) => {
          const contenido = (
            <>
              <span style={sx('font-size: 26px; font-weight: 600; letter-spacing: -.03em; color: #E6E1E8;')}>{String(i + 1).padStart(2, '0')}</span>
              <span style={sx('display: flex; flex-direction: column; gap: 5px; min-width: 0; flex: 1;')}>
                <span style={sx('font-size: 18px; font-weight: 500; letter-spacing: -.015em;')}>{s.label}</span>
                <span style={sx('font-size: 13.5px; color: #6E6873;')}>{s.nota}</span>
              </span>
              {s.rec && <span style={sx('font-size: 11.5px; font-weight: 500; color: #5B10E8; white-space: nowrap;')}>Ver recurso →</span>}
            </>
          );
          return (
            <div key={i}>
              {s.rec ? <HLink href={`/recursos/${s.rec}`} s={PASO} h="border-color: #5B10E8; transform: translateX(4px); color: #221F26;">{contenido}</HLink> : <HDiv s={PASO}>{contenido}</HDiv>}
              {i < w.steps.length - 1 && <div style={sx('height: 22px; width: 1px; margin-left: 40px; background: rgba(34,31,38,.16);')} />}
            </div>
          );
        })}
      </div>
      <Relacionados titulo="RELACIONADOS" items={rel} />
    </section>
  );
}
