'use client';

import { useState } from 'react';
import { useHub } from '@/components/hub';
import { Chips, Encabezado, HLink, sx } from '@/components/ui';
import { NIVELES, TIPOS_TUTO } from '@/lib/contenido';

const LABEL = 'font-size: 10.5px; font-weight: 600; letter-spacing: .16em; color: #A8A2AE; width: 92px;';
const FILA = 'display: flex; flex-wrap: wrap; align-items: center; gap: 10px;';

export default function Tutoriales() {
  const { tutoriales } = useHub();
  const [tool, setTool] = useState('Todas');
  const [tipo, setTipo] = useState('Todos');
  const [nivel, setNivel] = useState('Todos');
  const tools = ['Todas', ...new Set(tutoriales.map((t) => t.tool).filter(Boolean))];
  const lista = tutoriales
    .filter((t) => tool === 'Todas' || t.tool === tool)
    .filter((t) => tipo === 'Todos' || t.tipo === tipo)
    .filter((t) => nivel === 'Todos' || t.nivel === nivel);

  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1240px;')}>
      <Encabezado titulo="Tutoriales" bajada="Aprendé a hacer lo que necesitamos en el día a día." ancho={46} />

      <div style={sx('margin: 38px 0 0; display: flex; flex-direction: column; gap: 14px; padding-bottom: 26px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
        <div style={sx(FILA)}><span style={sx(LABEL)}>HERRAMIENTA</span><Chips list={tools} active={tool} set={setTool} /></div>
        <div style={sx(FILA)}><span style={sx(LABEL)}>TIPO</span><Chips list={TIPOS_TUTO} active={tipo} set={setTipo} /></div>
        <div style={sx(FILA)}><span style={sx(LABEL)}>NIVEL</span><Chips list={NIVELES} active={nivel} set={setNivel} /></div>
      </div>

      <p style={sx('margin: 20px 0 22px; font-size: 11.5px; font-weight: 500; letter-spacing: .1em; color: #A8A2AE;')}>{lista.length} TUTORIALES</p>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(268px, 1fr)); gap: 16px;')}>
        {lista.map((t) => (
          <HLink key={t.id} href={`/tutoriales/${t.id}`} s="display: flex; flex-direction: column; padding: 0; border: 1px solid rgba(34,31,38,.09); border-radius: 20px; background: #FFFFFF; color: #221F26; overflow: hidden; cursor: pointer; text-align: left; transition: transform .2s ease, box-shadow .2s ease;" h="transform: translateY(-4px); box-shadow: 0 22px 45px -32px rgba(34,31,38,.5); color: #221F26;">
            <span style={sx(`position: relative; display: block; height: 164px; background: ${t.bg};`)}>
              <span style={sx('position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 42px; height: 42px; display: grid; place-items: center; border-radius: 100px; background: rgba(255,255,255,.92); color: #221F26; font-size: 12px;')}>▶</span>
              <span style={sx('position: absolute; right: 12px; bottom: 12px; font-size: 10px; font-weight: 600; letter-spacing: .1em; color: #FFFFFF; background: rgba(34,31,38,.5); padding: 4px 8px; border-radius: 6px;')}>{t.dur}</span>
            </span>
            <span style={sx('display: flex; flex-direction: column; gap: 10px; padding: 16px 18px 18px;')}>
              <span style={sx('font-size: 15px; font-weight: 500; line-height: 1.32; letter-spacing: -.01em;')}>{t.titulo}</span>
              <span style={sx('display: flex; align-items: center; gap: 8px;')}>
                <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .1em; color: #5B10E8;')}>{t.tool.toUpperCase()}</span>
                <span style={sx('width: 3px; height: 3px; border-radius: 100px; background: #C0C0C0;')} />
                <span style={sx('font-size: 11px; font-weight: 500; color: #A8A2AE;')}>{t.nivel}</span>
              </span>
            </span>
          </HLink>
        ))}
      </div>
    </section>
  );
}
