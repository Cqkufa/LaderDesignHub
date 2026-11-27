'use client';

import { notFound, useParams } from 'next/navigation';
import { useHub } from '@/components/hub';
import { recursoLogo, TarjetaPromptChica, TarjetaTutoFila } from '@/components/tarjetas';
import { HA, Migas, sx } from '@/components/ui';

export default function RecursoPage() {
  const { id } = useParams<{ id: string }>();
  const d = useHub();
  const r = d.recursos.find((x) => x.id === id);
  if (!r) notFound();
  const prompts = r.prompts.map((x) => d.prompts.find((p) => p.id === x)).filter((p) => !!p).slice(0, 3);
  const tutos = r.tutos.map((x) => d.tutoriales.find((t) => t.id === x)).filter((t) => !!t).slice(0, 4);
  const CARD = 'padding: 24px 26px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09); border-radius: 20px;';
  const H = 'margin: 0 0 20px; padding-top: 26px; border-top: 1px solid rgba(34,31,38,.1); font-size: 11.5px; font-weight: 600; letter-spacing: .18em;';

  return (
    <section className="sec" style={sx('padding: 34px 56px 0; max-width: 1060px;')}>
      <Migas items={[['Inicio', '/'], ['Recursos', '/recursos']]} actual={r.nombre} />

      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 24px;')}>
        <div style={sx('min-width: 0;')}>
          <div style={sx('display: flex; align-items: center; gap: 16px;')}>
            <span style={sx(`flex: 0 0 68px; height: 68px; display: grid; place-items: center; border-radius: 19px; background: ${recursoLogo(r)}; overflow: hidden; color: #FFFFFF; font-size: 24px; font-weight: 600; box-shadow: 0 10px 24px -16px rgba(34,31,38,.5);`)}>{r.logo_url ? '' : r.nombre.slice(0, 1)}</span>
            <div>
              <h1 style={sx('margin: 0; font-size: clamp(32px, 4vw, 50px); line-height: 1; font-weight: 600; letter-spacing: -.03em;')}>{r.nombre}</h1>
              <p style={sx('margin: 10px 0 0; font-size: 10.5px; font-weight: 600; letter-spacing: .18em; color: #5B10E8;')}>{r.cat_label.toUpperCase()}</p>
            </div>
          </div>
          <p style={sx('margin: 26px 0 0; font-size: 17px; line-height: 1.55; color: #6E6873; max-width: 56ch; text-wrap: pretty;')}>{r.descripcion}</p>
        </div>
        {r.url && <HA href={r.url} s="display: inline-flex; align-items: center; gap: 8px; padding: 14px 22px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13.5px; font-weight: 500; white-space: nowrap;" h="background: #E51E9B; color: #FFF6F2;">Abrir {r.nombre} ↗</HA>}
      </div>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin-top: 48px;')}>
        {r.usos.length > 0 && (
          <div style={sx(CARD)}>
            <h2 style={sx('margin: 0 0 16px; font-size: 11.5px; font-weight: 600; letter-spacing: .18em;')}>¿PARA QUÉ LO USAMOS?</h2>
            <ul style={sx('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 11px;')}>
              {r.usos.map((u) => <li key={u} style={sx('display: flex; gap: 10px; font-size: 13.5px; line-height: 1.5; color: #6E6873;')}><span style={sx('color: #5B10E8;')}>—</span><span>{u}</span></li>)}
            </ul>
          </div>
        )}
        {r.ideal.length > 0 && (
          <div style={sx(CARD)}>
            <h2 style={sx('margin: 0 0 16px; font-size: 11.5px; font-weight: 600; letter-spacing: .18em;')}>IDEAL PARA</h2>
            <div style={sx('display: flex; flex-wrap: wrap; gap: 7px;')}>
              {r.ideal.map((i) => <span key={i} style={sx('font-size: 12.5px; font-weight: 400; color: #221F26; background: #FFF6F2; border: 1px solid rgba(34,31,38,.08); border-radius: 100px; padding: 7px 13px;')}>{i}</span>)}
            </div>
          </div>
        )}
      </div>

      {prompts.length > 0 && (
        <div style={sx('margin-top: 56px;')}>
          <h2 style={sx(H)}>PROMPTS RELACIONADOS</h2>
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px;')}>
            {prompts.map((p) => <TarjetaPromptChica key={p.id} p={p} />)}
          </div>
        </div>
      )}
      {tutos.length > 0 && (
        <div style={sx('margin-top: 56px;')}>
          <h2 style={sx(H)}>TUTORIALES RELACIONADOS</h2>
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(292px, 1fr)); gap: 12px;')}>
            {tutos.map((t) => <TarjetaTutoFila key={t.id} t={t} />)}
          </div>
        </div>
      )}
    </section>
  );
}
