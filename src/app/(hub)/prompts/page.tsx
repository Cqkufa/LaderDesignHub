'use client';

import { useEffect, useRef, useState } from 'react';
import { ModalEjemplo } from '@/components/ejemplo';
import { useHub } from '@/components/hub';
import { Bloque, Chips, Encabezado, HButton, HLink, norm, sx, useCopiar } from '@/components/ui';
import { TIPOS_PROMPT } from '@/lib/contenido';
import type { Prompt } from '@/lib/types';

// Presentación al estilo de la biblioteca de prompts de Claude: el prompt a la vista,
// listo para copiar, y el detalle en un desplegable.

const ALTO_PROMPT = 65; // 3 líneas de 13px con interlineado 1.65
const LABEL = 'font-size: 10.5px; font-weight: 600; letter-spacing: .16em; color: #A8A2AE; width: 92px;';
const FILA = 'display: flex; flex-wrap: wrap; align-items: center; gap: 10px;';
const ETIQUETA = 'font-size: 10px; font-weight: 600; letter-spacing: .1em; color: #6E6873; background: #FFF6F2; border: 1px solid rgba(34,31,38,.1); border-radius: 100px; padding: 4px 9px;';

// Qué hace que un prompt funcione, con un ejemplo de cada idea.
const PATRONES: [string, string, string][] = [
  ['Describí el resultado, no los pasos.', 'Decí cómo tiene que verse o moverse al final. La herramienta resuelve el cómo mejor que una lista de instrucciones.', 'Producto centrado sobre fondo neutro, rotación lenta de 180°, luz de estudio suave, look cinematográfico y limpio.'],
  ['Nombrá lo que no querés.', 'El negative prompt es lo que evita que se deforme el producto o aparezca texto inventado.', 'deformación del producto, texto ilegible, cambios de color, manos, cortes bruscos'],
  ['Un solo movimiento por clip.', 'Dos movimientos de cámara en cuatro segundos se leen como error, no como estilo.', 'Movimiento de cámara push-in continuo y suave hacia el sujeto, encuadre centrado, sin trepidación.'],
  ['Fijá formato y duración.', 'Si no lo decís, la herramienta elige. Formato, duración y ritmo van siempre en el pedido.', 'Clip 9:16 de 5 segundos, ritmo constante, pensado para la apertura de un reel.'],
  ['Dale una referencia.', 'Una imagen o la descripción de la luz real hace que lo generado se integre con el material del cliente.', 'Misma luz cálida de atardecer que la foto adjunta, temperatura de color igual, sin cambiar la fachada.'],
  ['Decí cómo querés la respuesta.', 'En textos, pedí el formato exacto: cantidad de placas, largo de títulos, tono.', 'Armá un carrusel de 6 placas: títulos de máximo 6 palabras, bajada de máximo 20, la última con llamada a la acción.']
];

export default function Prompts() {
  const { prompts } = useHub();
  const [q, setQ] = useState('');
  const [tool, setTool] = useState('Todas');
  const [tipo, setTipo] = useState('Todos');
  const tools = ['Todas', ...new Set(prompts.map((p) => p.tool).filter(Boolean))];
  const nq = norm(q);
  const lista = prompts
    .filter((p) => tool === 'Todas' || p.tool === tool)
    .filter((p) => tipo === 'Todos' || p.tipo === tipo)
    .filter((p) => !nq || norm([p.nombre, p.descripcion, p.prompt, p.tool, p.tipo, ...p.tags].join(' ')).includes(nq));

  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1240px;')}>
      <Encabezado titulo="Biblioteca de prompts" bajada="Prompts para copiar y pegar, etiquetados por herramienta y tipo. Son puntos de partida, no recetas: adaptalos a cada cliente y pieza." ancho={60} />

      <div style={sx('display: flex; align-items: center; gap: 12px; margin: 34px 0 20px; padding: 14px 18px; max-width: 520px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); border-radius: 14px;')}>
        <span style={sx('font-size: 14px; color: #A8A2AE;')}>⌕</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, palabra del prompt o herramienta..." style={sx('flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font-size: 14px; color: #221F26;')} />
      </div>

      <div style={sx('display: flex; flex-direction: column; gap: 16px; padding-bottom: 26px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
        <div style={sx(FILA)}><span style={sx(LABEL)}>HERRAMIENTA</span><Chips list={tools} active={tool} set={setTool} /></div>
        <div style={sx(FILA)}><span style={sx(LABEL)}>TIPO</span><Chips list={TIPOS_PROMPT} active={tipo} set={setTipo} /></div>
      </div>

      <p style={sx('margin: 20px 0 22px; font-size: 11.5px; font-weight: 500; letter-spacing: .1em; color: #A8A2AE;')}>{lista.length} {lista.length === 1 ? 'PROMPT' : 'PROMPTS'}</p>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); gap: 14px; align-items: start;')}>
        {lista.map((p) => <TarjetaPrompt key={p.id} p={p} />)}
      </div>
      {lista.length === 0 && <p style={sx('margin: 0; padding: 30px 0; font-size: 14px; color: #A8A2AE;')}>No hay prompts que coincidan con la búsqueda.</p>}

      <div style={sx('margin-top: 64px;')}>
        <Bloque titulo="QUÉ HACE QUE ESTOS PROMPTS FUNCIONEN" dato="Seis ideas que se repiten" />
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 12px;')}>
          {PATRONES.map(([t, d, ej]) => (
            <div key={t} style={sx('display: flex; flex-direction: column; gap: 8px; padding: 20px 22px; border-radius: 18px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09);')}>
              <span style={sx('font-size: 15.5px; font-weight: 500; letter-spacing: -.01em;')}>{t}</span>
              <span style={sx('font-size: 13px; line-height: 1.55; color: #6E6873;')}>{d}</span>
              <span style={sx('margin-top: 4px; padding: 12px 14px; border-radius: 12px; background: #FFF6F2; border: 1px solid rgba(34,31,38,.07); font-size: 12.5px; line-height: 1.6; color: #221F26; font-family: ui-monospace, monospace;')}>{ej}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TarjetaPrompt({ p }: { p: Prompt }) {
  const { copiado, copiar } = useCopiar();
  const [abierto, setAbierto] = useState(false);
  const [ejemplo, setEjemplo] = useState(false);
  const [completo, setCompleto] = useState(false);
  // Se mide si el texto entra en 3 líneas (cambia con el ancho de la pantalla).
  const [largo, setLargo] = useState(false);
  const texto = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = texto.current;
    if (!el) return;
    const medir = new ResizeObserver(() => setLargo(el.scrollHeight > ALTO_PROMPT + 2));
    medir.observe(el);
    return () => medir.disconnect();
  }, []);
  const hayDetalle = !!p.negative || p.config.length > 0;
  return (
    <article style={sx('display: flex; flex-direction: column; gap: 12px; padding: 20px; border-radius: 20px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09);')}>
      <div style={sx('display: flex; flex-wrap: wrap; gap: 6px;')}>
        {p.tool && <span style={sx(ETIQUETA + ' color: #5B10E8; border-color: rgba(91,16,232,.25); background: rgba(91,16,232,.05);')}>{p.tool.toUpperCase()}</span>}
        {p.tipo && <span style={sx(ETIQUETA)}>{p.tipo.toUpperCase()}</span>}
      </div>
      <div style={sx('display: flex; flex-direction: column; gap: 5px;')}>
        <h2 style={sx('margin: 0; font-size: 17px; font-weight: 500; letter-spacing: -.015em;')}>{p.nombre}</h2>
        <p style={sx('margin: 0; font-size: 13px; line-height: 1.55; color: #6E6873;')}>{p.descripcion}</p>
      </div>

      <div style={sx('position: relative; padding: 16px 18px 14px; border-radius: 14px; background: #221F26; color: #FFF6F2;')}>
        {/* Todos los bloques arrancan con la misma altura (3 líneas); "Ver más" muestra el resto. */}
        <div style={sx(`position: relative; overflow: hidden; ${largo && !completo ? `height: ${ALTO_PROMPT}px;` : `min-height: ${ALTO_PROMPT}px;`}`)}>
          <p ref={texto} style={sx('margin: 0; font-size: 13px; line-height: 1.65; font-weight: 300; white-space: pre-wrap;')}>{p.prompt}</p>
          {largo && !completo && <span style={sx('position: absolute; left: 0; right: 0; bottom: 0; height: 40px; background: linear-gradient(rgba(34,31,38,0), #221F26); pointer-events: none;')} />}
        </div>
        <div style={sx('display: flex; align-items: center; gap: 10px; margin-top: 12px;')}>
          <HButton onClick={() => copiar(p.prompt, 'p')} s="padding: 8px 14px; border: 0; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 10.5px; font-weight: 600; letter-spacing: .1em; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">COPIAR</HButton>
          {copiado === 'p' && <span style={sx('font-size: 12px; font-weight: 500; color: #C9E265; animation: fade .2s ease;')}>✓ Copiado</span>}
          {largo && (
            <HButton onClick={() => setCompleto(!completo)} s="margin-left: auto; border: 0; background: transparent; padding: 4px 2px; font-size: 12px; font-weight: 500; color: rgba(255,246,242,.7); cursor: pointer;" h="color: #C9E265;">{completo ? 'Ver menos ↑' : 'Ver más ↓'}</HButton>
          )}
        </div>
      </div>

      {hayDetalle && (
        <div style={sx('border-top: 1px solid rgba(34,31,38,.08); padding-top: 10px;')}>
          <button type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} style={sx('display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: transparent; padding: 2px 0; font-size: 12.5px; font-weight: 500; color: #221F26; cursor: pointer; text-align: left;')}>
            <span style={sx(`display: inline-block; font-size: 10px; color: #5B10E8; transition: transform .15s ease; transform: rotate(${abierto ? 90 : 0}deg);`)}>▶</span>
            Negative prompt y configuración
          </button>
          {abierto && (
            <div style={sx('display: flex; flex-direction: column; gap: 10px; margin-top: 10px; animation: fade .15s ease;')}>
              {p.negative && (
                <div style={sx('display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; border-radius: 12px; border: 1px dashed rgba(34,31,38,.2);')}>
                  <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>NEGATIVE PROMPT</span>
                  <span style={sx('font-size: 12.5px; line-height: 1.55; color: #6E6873;')}>{p.negative}</span>
                  <button type="button" onClick={() => copiar(p.negative, 'n')} style={sx('align-self: flex-start; border: 1px solid rgba(34,31,38,.14); background: transparent; border-radius: 100px; padding: 6px 12px; font-size: 11px; font-weight: 500; color: #221F26; cursor: pointer;')}>{copiado === 'n' ? '✓ Copiado' : 'Copiar'}</button>
                </div>
              )}
              {p.config.length > 0 && (
                <div style={sx('display: flex; flex-wrap: wrap; gap: 6px;')}>
                  {p.config.map((c) => <span key={c.k} style={sx('font-size: 11.5px; color: #6E6873; background: #FFF6F2; border: 1px solid rgba(34,31,38,.08); border-radius: 8px; padding: 4px 8px;')}><span style={sx('font-weight: 600; color: #A8A2AE;')}>{c.k}</span> {c.v}</span>)}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 14px;')}>
        {p.video_despues && (
          <HButton onClick={() => setEjemplo(true)} s="display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border: 1px solid rgba(91,16,232,.3); border-radius: 100px; background: rgba(91,16,232,.05); font-size: 12px; font-weight: 500; color: #5B10E8; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">▶ Ver ejemplo</HButton>
        )}
        <HLink href={`/prompts/${p.id}`} s="font-size: 12px; font-weight: 500; color: #5B10E8;" h="color: #E51E9B;">Ver ficha →</HLink>
      </div>
      {ejemplo && <ModalEjemplo p={p} cerrar={() => setEjemplo(false)} />}
    </article>
  );
}
