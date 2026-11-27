'use client';

import { notFound, useParams } from 'next/navigation';
import { useHub } from '@/components/hub';
import { HButton, HLink, Migas, Relacionados, sx, useCopiar, type Relacionado } from '@/components/ui';

const H2 = 'font-size: 11.5px; font-weight: 600; letter-spacing: .18em;';

export default function PromptPage() {
  const { id } = useParams<{ id: string }>();
  const d = useHub();
  const { copiado, copiar } = useCopiar();
  const p = d.prompts.find((x) => x.id === id);
  if (!p) notFound();

  // Con foto o video real, la vista previa se agranda para mostrarlos verticales.
  const alto = p.imagen_antes || p.video_despues ? 'aspect-ratio: 4 / 5; max-height: 640px;' : 'height: 320px;';
  const rel: Relacionado[] = [];
  p.tutos.forEach((t) => { const x = d.tutoriales.find((y) => y.id === t); if (x) rel.push({ kind: 'TUTORIAL', titulo: x.titulo, sub: `${x.tool} · ${x.dur}`, href: `/tutoriales/${x.id}` }); });
  const r = d.recursos.find((x) => x.id === p.recurso_id);
  if (r) rel.push({ kind: 'RECURSO', titulo: r.nombre, sub: r.cat_label, href: `/recursos/${r.id}` });

  return (
    <section className="sec" style={sx('padding: 34px 56px 0; max-width: 1060px;')}>
      <Migas items={[['Inicio', '/'], ['Prompts IA', '/prompts']]} actual={p.nombre} />

      <h1 style={sx('margin: 0; font-size: clamp(32px, 4.4vw, 54px); line-height: 1; font-weight: 600; letter-spacing: -.03em;')}>{p.nombre}</h1>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 16px;')}>
        {r ? (
          <HLink href={`/recursos/${r.id}`} s="display: inline-flex; align-items: center; gap: 7px; border: 1px solid rgba(91,16,232,.3); background: rgba(91,16,232,.05); border-radius: 100px; padding: 6px 13px; font-size: 10.5px; font-weight: 600; letter-spacing: .14em; color: #5B10E8; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">{p.tool.toUpperCase()} ↗</HLink>
        ) : <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .14em; color: #5B10E8;')}>{p.tool.toUpperCase()}</span>}
        <span style={sx('font-size: 13.5px; color: #6E6873;')}>{p.descripcion}</span>
      </div>

      <h2 style={sx(`margin: 46px 0 16px; ${H2}`)}>PREVIEW</h2>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;')}>
        <div style={sx(`position: relative; ${alto} border-radius: 22px; overflow: hidden; background: #E6E1E8; border: 1px solid rgba(34,31,38,.09);`)}>
          {p.imagen_antes ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.imagen_antes} alt={`${p.nombre}: imagen original`} style={sx('position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;')} />
          ) : (
            <div style={sx(`position: absolute; inset: 0; background: ${p.bg_antes}; filter: grayscale(.55);`)} />
          )}
          <span style={sx('position: absolute; left: 16px; top: 16px; font-size: 9.5px; font-weight: 600; letter-spacing: .16em; color: #FFFFFF; background: rgba(34,31,38,.5); padding: 5px 10px; border-radius: 100px;')}>ANTES · IMAGEN</span>
        </div>
        <div style={sx(`position: relative; ${alto} border-radius: 22px; overflow: hidden; background: ${p.bg}; border: 1px solid rgba(34,31,38,.09);`)}>
          {p.video_despues ? (
            <video src={p.video_despues} poster={p.imagen_antes ?? undefined} autoPlay muted loop playsInline controls style={sx('position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: #221F26;')} />
          ) : (
            <>
              <span style={sx('position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px); background-size: 42px 42px;')} />
              <span style={sx('position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 56px; height: 56px; display: grid; place-items: center; border-radius: 100px; background: rgba(255,255,255,.92); color: #221F26; font-size: 15px;')}>▶</span>
            </>
          )}
          <span style={sx('position: absolute; left: 16px; top: 16px; font-size: 9.5px; font-weight: 600; letter-spacing: .16em; color: #FFFFFF; background: rgba(34,31,38,.42); padding: 5px 10px; border-radius: 100px; pointer-events: none;')}>DESPUÉS · ANIMACIÓN</span>
        </div>
      </div>

      <h2 style={sx(`margin: 46px 0 14px; ${H2}`)}>PROMPT</h2>
      <div style={sx('padding: 26px 28px; border-radius: 22px; background: #221F26; color: #FFF6F2;')}>
        <p style={sx('margin: 0; font-size: 15px; line-height: 1.7; font-weight: 300; white-space: pre-wrap;')}>{p.prompt}</p>
        <div style={sx('display: flex; align-items: center; gap: 12px; margin-top: 24px;')}>
          <HButton onClick={() => copiar(p.prompt, 'p')} s="display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; border: 0; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 12px; font-weight: 600; letter-spacing: .1em; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">COPIAR PROMPT</HButton>
          {copiado === 'p' && <span style={sx('font-size: 12.5px; font-weight: 500; color: #C9E265; animation: fade .2s ease;')}>✓ Prompt copiado</span>}
        </div>
      </div>

      {p.negative && (
        <>
          <h2 style={sx(`margin: 40px 0 14px; ${H2}`)}>NEGATIVE PROMPT</h2>
          <div style={sx('padding: 22px 24px; border-radius: 20px; background: #FFFFFF; border: 1px dashed rgba(34,31,38,.2);')}>
            <p style={sx('margin: 0; font-size: 14px; line-height: 1.65; color: #6E6873;')}>{p.negative}</p>
            <div style={sx('display: flex; align-items: center; gap: 12px; margin-top: 18px;')}>
              <HButton onClick={() => copiar(p.negative, 'n')} s="padding: 9px 16px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: transparent; font-size: 11.5px; font-weight: 500; cursor: pointer; color: #221F26;" h="border-color: #5B10E8; color: #5B10E8;">Copiar</HButton>
              {copiado === 'n' && <span style={sx('font-size: 12.5px; font-weight: 500; color: #5B10E8;')}>✓ Copiado</span>}
            </div>
          </div>
        </>
      )}

      {p.config.length > 0 && (
        <>
          <h2 style={sx(`margin: 46px 0 16px; ${H2}`)}>CONFIGURACIÓN</h2>
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: rgba(34,31,38,.09); border: 1px solid rgba(34,31,38,.09); border-radius: 18px; overflow: hidden;')}>
            {p.config.map((c) => (
              <div key={c.k} style={sx('padding: 18px 20px; background: #FFFFFF; display: flex; flex-direction: column; gap: 6px;')}>
                <span style={sx('font-size: 10px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>{c.k}</span>
                <span style={sx('font-size: 14px; font-weight: 500;')}>{c.v}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <Relacionados titulo="CONTENIDO RELACIONADO" items={rel} min={280} />
    </section>
  );
}
