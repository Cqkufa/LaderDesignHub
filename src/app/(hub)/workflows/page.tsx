'use client';

import { useHub } from '@/components/hub';
import { Encabezado, HLink, sx } from '@/components/ui';

export default function Workflows() {
  const { workflows } = useHub();
  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1240px;')}>
      <Encabezado titulo="Workflows" bajada="De la idea al resultado final." ancho={40} />
      <div style={sx('margin-top: 46px; display: flex; flex-direction: column; gap: 14px;')}>
        {workflows.map((w) => (
          <div key={w.id} style={sx('padding: 28px 30px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09); border-radius: 24px;')}>
            <div style={sx('display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 14px; margin-bottom: 24px;')}>
              <div style={sx('min-width: 0;')}>
                <h2 style={sx('margin: 0; font-size: 22px; font-weight: 500; letter-spacing: -.02em;')}>{w.nombre}</h2>
                <p style={sx('margin: 8px 0 0; font-size: 13.5px; color: #6E6873; max-width: 58ch;')}>{w.descripcion}</p>
              </div>
              <HLink href={`/workflows/${w.id}`} s="border: 1px solid rgba(34,31,38,.14); background: transparent; border-radius: 100px; padding: 9px 16px; font-size: 12px; font-weight: 500; color: #221F26; cursor: pointer; white-space: nowrap;" h="border-color: #5B10E8; color: #5B10E8;">Ver workflow →</HLink>
            </div>
            <div style={sx('display: flex; flex-wrap: wrap; align-items: stretch; gap: 8px;')}>
              {w.steps.map((s, i) => (
                <div key={i} style={sx('display: flex; align-items: center; gap: 8px;')}>
                  <HLink href={s.rec ? `/recursos/${s.rec}` : `/workflows/${w.id}`} s="display: flex; flex-direction: column; gap: 6px; min-width: 116px; padding: 14px 16px; border: 1px solid rgba(34,31,38,.1); border-radius: 14px; background: #FFF6F2; color: #221F26; cursor: pointer; text-align: left; transition: border-color .16s ease, transform .16s ease;" h="border-color: #5B10E8; transform: translateY(-2px); color: #221F26;">
                    <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>{String(i + 1).padStart(2, '0')}</span>
                    <span style={sx('font-size: 13.5px; font-weight: 500; letter-spacing: -.01em;')}>{s.label}</span>
                    <span style={sx('font-size: 10.5px; font-weight: 400; color: #6E6873;')}>{s.nota}</span>
                  </HLink>
                  {i < w.steps.length - 1 && <span style={sx('font-size: 13px; color: #C0C0C0;')}>→</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
