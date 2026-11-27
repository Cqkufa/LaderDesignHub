'use client';

import { useState } from 'react';
import { useHub } from '@/components/hub';
import { Tags } from '@/components/tarjetas';
import { Chips, Encabezado, HLink, sx } from '@/components/ui';
import { TIPOS_PROMPT } from '@/lib/contenido';

const LABEL = 'font-size: 10.5px; font-weight: 600; letter-spacing: .16em; color: #A8A2AE; width: 92px;';
const FILA = 'display: flex; flex-wrap: wrap; align-items: center; gap: 10px;';

export default function Prompts() {
  const { prompts } = useHub();
  const [tool, setTool] = useState('Todas');
  const [tipo, setTipo] = useState('Todos');
  const tools = ['Todas', ...new Set(prompts.map((p) => p.tool).filter(Boolean))];
  const lista = prompts.filter((p) => tool === 'Todas' || p.tool === tool).filter((p) => tipo === 'Todos' || p.tipo === tipo);

  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1240px;')}>
      <Encabezado titulo="Prompts IA" bajada="Prompts probados para crear y animar contenido." ancho={44} />

      <div style={sx('margin: 38px 0 0; display: flex; flex-direction: column; gap: 16px; padding-bottom: 26px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
        <div style={sx(FILA)}><span style={sx(LABEL)}>HERRAMIENTA</span><Chips list={tools} active={tool} set={setTool} /></div>
        <div style={sx(FILA)}><span style={sx(LABEL)}>TIPO</span><Chips list={TIPOS_PROMPT} active={tipo} set={setTipo} /></div>
      </div>

      <p style={sx('margin: 20px 0 22px; font-size: 11.5px; font-weight: 500; letter-spacing: .1em; color: #A8A2AE;')}>{lista.length} PROMPTS</p>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;')}>
        {lista.map((p) => (
          <HLink key={p.id} href={`/prompts/${p.id}`} s="display: flex; flex-direction: column; padding: 0; border: 1px solid rgba(34,31,38,.09); border-radius: 22px; background: #FFFFFF; color: #221F26; overflow: hidden; cursor: pointer; text-align: left; transition: transform .2s ease, box-shadow .2s ease;" h="transform: translateY(-4px); box-shadow: 0 24px 50px -32px rgba(34,31,38,.5); color: #221F26;">
            <span style={sx(`position: relative; display: block; height: 230px; overflow: hidden; background: ${p.bg};`)}>
              {p.video_despues && <video src={p.video_despues} poster={p.imagen_antes ?? undefined} autoPlay muted loop playsInline style={sx('position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;')} />}
              <span style={sx('position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px); background-size: 38px 38px;')} />
              <span style={sx('position: absolute; left: 16px; top: 16px; font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: #FFFFFF; background: rgba(34,31,38,.38); backdrop-filter: blur(6px); padding: 5px 9px; border-radius: 100px;')}>{p.tool.toUpperCase()}</span>
              <span style={sx('position: absolute; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 7px; font-size: 10.5px; font-weight: 500; color: #221F26; background: rgba(255,255,255,.92); padding: 6px 11px; border-radius: 100px;')}>▶ Preview</span>
            </span>
            <span style={sx('display: flex; flex-direction: column; gap: 8px; padding: 18px 20px 20px;')}>
              <span style={sx('font-size: 17px; font-weight: 500; letter-spacing: -.015em;')}>{p.nombre}</span>
              <span style={sx('font-size: 13px; line-height: 1.55; color: #6E6873;')}>{p.descripcion}</span>
              <Tags tags={p.tags} mt={4} />
              <span style={sx('margin-top: 6px; font-size: 12px; font-weight: 500; color: #5B10E8;')}>Ver prompt →</span>
            </span>
          </HLink>
        ))}
      </div>
    </section>
  );
}
