'use client';

import { useState, useSyncExternalStore } from 'react';
import { Bloque, Chips, Encabezado, HButton, HLink, sx, TAB, TAB_ON, useCopiar } from '@/components/ui';
import { BRIEF, CAMBIOS, CHECKS, EXPORT, FORMATOS, TIEMPOS } from '@/lib/contenido';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export default function Guias() {
  const [tab, setTab] = useState('formatos');
  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1240px;')}>
      <Encabezado titulo="Guías" bajada="Medidas, formatos y cómo pedirnos piezas. Para diseño y para cualquier área que trabaje con nosotros." ancho={52} />
      <div className="sticky-tabs" style={sx('position: sticky; top: 0; z-index: 5; display: flex; gap: 4px; margin: 36px 0 0; padding: 10px 0; background: #FFF6F2; border-bottom: 1px solid rgba(34,31,38,.1); overflow-x: auto;')}>
        {[['formatos', 'Formatos'], ['pedidos', 'Pedidos'], ['trabajo', 'Cómo trabajamos']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} style={sx(tab === id ? TAB_ON : TAB)}>{label}</button>
        ))}
      </div>
      {tab === 'formatos' && <Formatos />}
      {tab === 'pedidos' && <Pedidos />}
      {tab === 'trabajo' && <Trabajo />}
    </section>
  );
}

function Formatos() {
  const [grupo, setGrupo] = useState('Todos');
  const { copiado, copiar } = useCopiar();
  const grupos = FORMATOS.filter((g) => grupo === 'Todos' || g.grupo === grupo);
  return (
    <div style={sx('padding-top: 26px; animation: up .25s ease;')}>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 34px;')}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 7px;')}>
          <Chips list={['Todos', ...FORMATOS.map((g) => g.grupo)]} active={grupo} set={setGrupo} />
        </div>
        <span style={sx('font-size: 12px; color: #A8A2AE;')}>Tocá una medida para copiarla</span>
      </div>

      <div style={sx('display: flex; flex-direction: column; gap: 44px;')}>
        {grupos.map((g) => (
          <div key={g.grupo}>
            <Bloque titulo={g.titulo.toUpperCase()} dato={g.nota} />
            <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px;')}>
              {g.items.map((x, i) => {
                const k = g.grupo + i, dv = gcd(x.w, x.h);
                let ratio = `${x.w / dv}:${x.h / dv}`;
                if (x.w / dv > 20 || x.h / dv > 20) ratio = x.w >= x.h ? `${+(x.w / x.h).toFixed(2)}:1` : `1:${+(x.h / x.w).toFixed(2)}`;
                const sc = Math.min(150 / x.w, 100 / x.h);
                const ok = copiado === k;
                return (
                  <HButton key={k} onClick={() => copiar(`${x.w}x${x.h}`, k)} s="display: flex; flex-direction: column; gap: 16px; padding: 18px; border: 1px solid rgba(34,31,38,.09); border-radius: 20px; background: #FFFFFF; cursor: pointer; text-align: left; transition: transform .18s ease, border-color .18s ease;" h="transform: translateY(-3px); border-color: rgba(91,16,232,.45);">
                    <span style={sx('display: grid; place-items: center; width: 100%; height: 120px; border-radius: 12px; background: #FFF6F2;')}>
                      <span style={sx(`position: relative; display: block; width: ${Math.max(8, Math.round(x.w * sc))}px; height: ${Math.max(6, Math.round(x.h * sc))}px; border-radius: 4px; background: rgba(91,16,232,.1); border: 1.5px solid #5B10E8;`)}>
                        {x.safe && <span style={sx(`position: absolute; left: 0; right: 0; top: ${x.safe[0]}%; bottom: ${x.safe[1]}%; border-top: 1px dashed #E51E9B; border-bottom: 1px dashed #E51E9B; background: rgba(255,255,255,.55);`)} />}
                      </span>
                    </span>
                    <span style={sx('display: flex; flex-direction: column; gap: 5px; width: 100%;')}>
                      <span style={sx('display: flex; align-items: baseline; justify-content: space-between; gap: 8px;')}>
                        <span style={sx('font-size: 14.5px; font-weight: 500; color: #221F26;')}>{x.nombre}</span>
                        <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .08em; color: #A8A2AE;')}>{ratio}</span>
                      </span>
                      <span style={sx('font-size: 19px; font-weight: 600; letter-spacing: -.02em; color: #5B10E8;')}>{x.w} × {x.h}</span>
                      <span style={sx('font-size: 12px; line-height: 1.5; color: #6E6873;')}>{x.nota}</span>
                      <span style={sx(`font-size: 11.5px; font-weight: 500; color: ${ok ? '#5B10E8' : '#A8A2AE'};`)}>{ok ? '✓ Medida copiada' : 'Copiar medida'}</span>
                    </span>
                  </HButton>
                );
              })}
            </div>
          </div>
        ))}

        <div>
          <Bloque titulo="EXPORTACIÓN" />
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1px; background: rgba(34,31,38,.09); border: 1px solid rgba(34,31,38,.09); border-radius: 18px; overflow: hidden;')}>
            {EXPORT.map((e) => (
              <div key={e.k} style={sx('display: flex; flex-direction: column; gap: 6px; padding: 18px 20px; background: #FFFFFF;')}>
                <span style={sx('font-size: 10px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;')}>{e.k}</span>
                <span style={sx('font-size: 14.5px; font-weight: 500;')}>{e.v}</span>
                <span style={sx('font-size: 12px; line-height: 1.5; color: #6E6873;')}>{e.nota}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Pedidos() {
  const { copiado, copiar } = useCopiar();
  const plantilla = BRIEF.map(([t]) => `${t}: `).join('\n');
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 48px; padding-top: 30px; animation: up .25s ease;')}>
      <div style={sx('display: flex; flex-wrap: wrap; gap: 20px;')}>
        <div style={sx('flex: 1 1 380px; min-width: 0;')}>
          <Bloque titulo="QUÉ NECESITAMOS PARA ARRANCAR" />
          <ol style={sx('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px;')}>
            {BRIEF.map(([t, d], i) => (
              <li key={t} style={sx('display: flex; gap: 16px; padding: 14px 18px; border: 1px solid rgba(34,31,38,.09); border-radius: 16px; background: #FFFFFF;')}>
                <span style={sx('flex: 0 0 22px; font-size: 11px; font-weight: 600; letter-spacing: .08em; color: #5B10E8; padding-top: 2px;')}>{String(i + 1).padStart(2, '0')}</span>
                <span style={sx('display: flex; flex-direction: column; gap: 3px;')}>
                  <span style={sx('font-size: 14.5px; font-weight: 500;')}>{t}</span>
                  <span style={sx('font-size: 12.5px; line-height: 1.5; color: #6E6873;')}>{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div style={sx('flex: 1 1 340px; min-width: 0;')}>
          <Bloque titulo="PLANTILLA DE PEDIDO" />
          <div style={sx('padding: 24px 26px; border-radius: 22px; background: #221F26; color: #FFF6F2;')}>
            <p style={sx('margin: 0; font-size: 13.5px; line-height: 1.85; font-weight: 300; white-space: pre-wrap;')}>{plantilla}</p>
            <div style={sx('display: flex; align-items: center; gap: 12px; margin-top: 22px;')}>
              <HButton onClick={() => copiar(plantilla, 'plantilla')} s="padding: 12px 20px; border: 0; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 12px; font-weight: 600; letter-spacing: .1em; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">COPIAR PLANTILLA</HButton>
              {copiado === 'plantilla' && <span style={sx('font-size: 12.5px; font-weight: 500; color: #C9E265; animation: fade .2s ease;')}>✓ Plantilla copiada</span>}
            </div>
          </div>
          <p style={sx('margin: 14px 4px 0; font-size: 12.5px; line-height: 1.55; color: #6E6873;')}>Pegala completa en el pedido. Si falta algo de la lista, el pedido entra en espera hasta tenerlo.</p>
        </div>
      </div>

      <div>
        <Bloque titulo="TIEMPOS ESTIMADOS" dato="Días hábiles desde que el brief está completo" />
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px;')}>
          {TIEMPOS.map(([pieza, tiempo]) => (
            <div key={pieza} style={sx('display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; border: 1px solid rgba(34,31,38,.09); border-radius: 18px; background: #FFFFFF;')}>
              <span style={sx('font-size: 13.5px; font-weight: 500; color: #6E6873;')}>{pieza}</span>
              <span style={sx('font-size: 24px; font-weight: 600; letter-spacing: -.03em;')}>{tiempo}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px;')}>
        <div style={sx('display: flex; flex-direction: column; gap: 14px; padding: 26px 28px; border-radius: 22px; background: rgba(91,16,232,.055); border: 1px solid rgba(91,16,232,.16);')}>
          <h3 style={sx('margin: 0; font-size: 11.5px; font-weight: 600; letter-spacing: .18em; color: #5B10E8;')}>DÓNDE DEJAR EL MATERIAL</h3>
          <p style={sx('margin: 0; font-size: 14.5px; line-height: 1.6; color: #221F26;')}>Cada cliente tiene sus carpetas en Clientes. Subí el material ahí y pasá el link en el pedido. Antes de pedir, revisá sus referencias y piezas anteriores.</p>
          <HLink href="/clientes" s="align-self: flex-start; margin-top: 4px; padding: 11px 18px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 12.5px; font-weight: 500; cursor: pointer;" h="background: #E51E9B; color: #FFF6F2;">Ir a Clientes →</HLink>
        </div>
        <div style={sx('display: flex; flex-direction: column; gap: 14px; padding: 26px 28px; border-radius: 22px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09);')}>
          <h3 style={sx('margin: 0; font-size: 11.5px; font-weight: 600; letter-spacing: .18em;')}>CÓMO PEDIR CAMBIOS</h3>
          <ul style={sx('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px;')}>
            {CAMBIOS.map((c) => <li key={c} style={sx('display: flex; gap: 10px; font-size: 14px; line-height: 1.5; color: #6E6873;')}><span style={sx('color: #5B10E8;')}>—</span><span>{c}</span></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

const NOMENCLATURA: [string, string, string][] = [['CLIENTE', 'DERMO', '#C9E265'], ['', '_', 'rgba(255,246,242,.35)'], ['TIPO', 'REEL', '#FFF6F2'], ['', '_', 'rgba(255,246,242,.35)'], ['NOMBRE', 'TRATAMIENTOS', '#FFF6F2'], ['', '_', 'rgba(255,246,242,.35)'], ['FORMATO', '9X16', '#FF8AC4']];
const CARPETAS: [string, string, number, number, string][] = [['Cliente', '', 0, 600, '▾'], ['01 Identidad', 'logos y manual', 22, 400, '▸'], ['02 Material', 'fotos, videos, crudos', 22, 400, '▸'], ['03 Editables', 'Canva, PSD, AI', 22, 400, '▸'], ['04 Entregas', 'finales exportados', 22, 400, '▾'], ['2026-09', 'una carpeta por mes', 44, 400, '▸'], ['05 Referencias', 'aprobadas y moodboards', 22, 400, '▸']];
// Recorrido de una pieza: etapa, qué pasa, quién la lleva y tiempo de referencia.
const RECORRIDO: { t: string; d: string; quien: string; tiempo?: string }[] = [
  { t: 'Pedido', d: 'Se carga el brief completo con la plantilla. Si falta algo, la pieza no arranca.', quien: 'Área que pide' },
  { t: 'Diseño', d: 'Primera versión, según el brief y el manual del cliente.', quien: 'Diseño', tiempo: '48 h' },
  { t: 'Revisión interna', d: 'Otra persona de diseño la revisa con el checklist antes de que salga.', quien: 'Diseño', tiempo: '24 h' },
  { t: 'Revisión del cliente', d: 'El área que pidió la pieza se la envía al cliente y junta todos los cambios en un solo mensaje.', quien: 'Área que pide', tiempo: '24 a 48 h' },
  { t: 'Entrega', d: 'Con el ok del cliente, el archivo final va a la carpeta de entregas.', quien: 'Diseño' }
];

// El checklist queda guardado en este navegador.
const CLAVE = 'ldh-checks';
const oyentes = new Set<() => void>();
const VACIO = '{}';
function leerChecks() {
  try { return localStorage.getItem(CLAVE) || VACIO; } catch { return VACIO; }
}
function useChecks(): Record<number, boolean> {
  const raw = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, leerChecks, () => VACIO);
  try { return JSON.parse(raw); } catch { return {}; }
}

function Trabajo() {
  const checks = useChecks();
  const guardar = (c: Record<number, boolean>) => {
    try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch {}
    oyentes.forEach((f) => f());
  };
  const hechos = CHECKS.filter((_, i) => checks[i]).length;

  return (
    <div style={sx('display: flex; flex-direction: column; gap: 48px; padding-top: 30px; animation: up .25s ease;')}>
      <div>
        <Bloque titulo="NOMENCLATURA DE ARCHIVOS" />
        <div style={sx('padding: 26px 28px; border-radius: 22px; background: #221F26;')}>
          <div style={sx('display: flex; flex-wrap: wrap; gap: 6px;')}>
            {NOMENCLATURA.map(([k, v, color], i) => (
              <span key={i} style={sx('display: flex; flex-direction: column; gap: 8px;')}>
                <span style={sx(`font-size: clamp(15px, 1.8vw, 21px); font-weight: 500; letter-spacing: .02em; color: ${color};`)}>{v}</span>
                <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: rgba(255,246,242,.5);')}>{k}</span>
              </span>
            ))}
          </div>
          <p style={sx('margin: 22px 0 0; font-size: 12.5px; line-height: 1.6; color: rgba(255,246,242,.6);')}>Cliente, tipo de pieza, nombre y formato. Mayúsculas, sin espacios ni tildes, separado por guion bajo.</p>
        </div>
      </div>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;')}>
        <div>
          <Bloque titulo="ESTRUCTURA DE CARPETAS" />
          <div style={sx('padding: 20px 22px; border-radius: 20px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09); display: flex; flex-direction: column; gap: 2px;')}>
            {CARPETAS.map(([nombre, nota, pad, peso, icon]) => (
              <div key={nombre} style={sx(`display: flex; align-items: baseline; gap: 10px; padding: 7px 0 7px ${pad}px;`)}>
                <span style={sx(`font-size: 13px; color: ${pad ? '#A8A2AE' : '#5B10E8'};`)}>{icon}</span>
                <span style={sx(`font-size: 14px; font-weight: ${peso}; color: #221F26;`)}>{nombre}</span>
                <span style={sx('font-size: 12px; color: #A8A2AE;')}>{nota}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <Bloque titulo="RECORRIDO DE LAS PIEZAS" />
          <div style={sx('display: flex; flex-direction: column;')}>
            {RECORRIDO.map((p, i) => (
              <div key={p.t}>
                <div style={sx('display: flex; align-items: flex-start; gap: 16px; padding: 14px 18px; border-radius: 16px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09);')}>
                  <span style={sx('flex: 0 0 22px; font-size: 11px; font-weight: 600; letter-spacing: .1em; color: #5B10E8; padding-top: 3px;')}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px;')}>
                    <span style={sx('font-size: 14.5px; font-weight: 500;')}>{p.t}</span>
                    <span style={sx('font-size: 12.5px; line-height: 1.5; color: #6E6873;')}>{p.d}</span>
                    <span style={sx('font-size: 10px; font-weight: 600; letter-spacing: .12em; color: #A8A2AE;')}>{p.quien.toUpperCase()}</span>
                  </span>
                  {p.tiempo && <span style={sx('flex: 0 0 auto; font-size: 12px; font-weight: 600; color: #5B10E8; background: rgba(91,16,232,.07); border-radius: 100px; padding: 5px 11px; white-space: nowrap;')}>{p.tiempo}</span>}
                </div>
                {i < RECORRIDO.length - 1 && <div style={sx('height: 12px; width: 1px; margin-left: 28px; background: rgba(34,31,38,.16);')} />}
              </div>
            ))}
          </div>
          <p style={sx('margin: 14px 4px 0; font-size: 12.5px; line-height: 1.55; color: #6E6873;')}>Tiempos de referencia por etapa, contados desde que la anterior está completa. Si el cliente pide cambios, la pieza vuelve a Diseño como una ronda de cambios.</p>
        </div>
      </div>

      <div>
        <Bloque titulo="CHECKLIST ANTES DE ENTREGAR">
          <HButton onClick={() => guardar({})} s="border: 0; background: transparent; padding: 0; font-size: 12px; font-weight: 500; color: #A8A2AE; cursor: pointer;" h="color: #5B10E8;">{hechos} de {CHECKS.length} · Reiniciar</HButton>
        </Bloque>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 8px;')}>
          {CHECKS.map((t, i) => {
            const on = !!checks[i];
            return (
              <button key={t} type="button" onClick={() => guardar({ ...checks, [i]: !on })} style={sx(`display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 14px; cursor: pointer; font-family: Poppins, sans-serif; border: 1px solid ${on ? 'rgba(91,16,232,.35)' : 'rgba(34,31,38,.09)'}; background: ${on ? 'rgba(91,16,232,.05)' : '#FFFFFF'};`)}>
                <span style={sx(`flex: 0 0 22px; height: 22px; display: grid; place-items: center; border-radius: 7px; font-size: 12px; font-weight: 600; color: #FFF6F2; border: 1.5px solid ${on ? '#5B10E8' : 'rgba(34,31,38,.25)'}; background: ${on ? '#5B10E8' : 'transparent'};`)}>{on ? '✓' : ''}</span>
                <span style={sx('font-size: 14px; line-height: 1.45; color: #221F26; text-align: left;')}>{t}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
