'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { HLink, sx } from '@/components/ui';
import { BG } from '@/lib/contenido';
import { borrar, guardar, ordenar } from './actions';
import { Aviso, Boton, BTN_MINI, Grilla, lineas, Panel, slug, Subir } from './ui';

/**
 * Editor genérico para recursos, prompts, tutoriales y workflows.
 * Cada campo sabe cómo pasar de la base al formulario (texto) y de vuelta.
 */
export type CampoFicha = {
  name: string;
  label: string;
  tipo: 'text' | 'url' | 'textarea' | 'select' | 'lista' | 'fondo' | 'pares' | 'pasos' | 'steps' | 'refs' | 'archivo';
  acepta?: string;
  opciones?: string[];
  refs?: { id: string; nombre: string }[];
  ayuda?: string;
  requerido?: boolean;
  ancho?: boolean;
  filas?: number;
};

export interface ConfigFicha {
  tabla: 'recursos' | 'prompts' | 'tutoriales' | 'workflows';
  singular: string;
  plural: string;
  ruta: string;           // /recursos
  campoTitulo: string;     // nombre | titulo
  campos: CampoFicha[];
}

export type Fila = Record<string, unknown> & { id: string; orden?: number };

const aTexto = (c: CampoFicha, v: unknown): string => {
  if (c.tipo === 'lista' || c.tipo === 'refs') return ((v as string[]) ?? []).join('\n');
  if (c.tipo === 'pares') return ((v as { k: string; v: string }[]) ?? []).map((x) => `${x.k}: ${x.v}`).join('\n');
  if (c.tipo === 'pasos') return ((v as { t: string; d: string }[]) ?? []).map((x) => `${x.t} | ${x.d}`).join('\n');
  if (c.tipo === 'steps') return ((v as { label: string; nota: string; rec: string | null }[]) ?? []).map((x) => [x.label, x.nota, x.rec].filter((y, i) => i < 2 || y).join(' | ')).join('\n');
  return (v as string) ?? '';
};
const deTexto = (c: CampoFicha, t: string): unknown => {
  if (c.tipo === 'lista' || c.tipo === 'refs') return lineas(t);
  if (c.tipo === 'pares') return lineas(t).map((l) => { const i = l.indexOf(':'); return i < 0 ? { k: l.toUpperCase(), v: '' } : { k: l.slice(0, i).trim().toUpperCase(), v: l.slice(i + 1).trim() }; });
  if (c.tipo === 'pasos') return lineas(t).map((l) => { const [a, ...b] = l.split('|'); return { t: a.trim(), d: b.join('|').trim() }; });
  if (c.tipo === 'steps') return lineas(t).map((l) => { const [label, nota = '', rec = ''] = l.split('|').map((x) => x.trim()); return { label, nota, rec: rec || null }; });
  if (c.tipo === 'select' || c.tipo === 'text' || c.tipo === 'url' || c.tipo === 'archivo') return t.trim() || (c.requerido ? '' : null);
  return t;
};
const AYUDA: Partial<Record<CampoFicha['tipo'], string>> = {
  lista: 'Un ítem por línea',
  refs: 'Un identificador por línea',
  pares: 'Una por línea: CLAVE: valor',
  pasos: 'Uno por línea: Título del paso | descripción',
  steps: 'Uno por línea: Etiqueta | nota | id del recurso (opcional)'
};

export function ListaFichas({ config, filas }: { config: ConfigFicha; filas: Fila[] }) {
  const [lista, setLista] = useState(filas);
  const [error, setError] = useState('');
  async function mover(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= lista.length) return;
    const n = [...lista];
    [n[i], n[j]] = [n[j], n[i]];
    setLista(n);
    const r = await ordenar(config.tabla, n.map((x) => x.id));
    setError(r.error ?? '');
  }
  return (
    <>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px;')}>
        <div>
          <h1 style={sx('margin: 0; font-size: 40px; font-weight: 600; letter-spacing: -.03em;')}>{config.plural}</h1>
          <p style={sx('margin: 10px 0 0; font-size: 14.5px; color: #6E6873;')}>{lista.length} cargados. El orden de esta lista es el orden en el hub.</p>
        </div>
        <HLink href={`/admin${config.ruta}/nuevo`} s="display: inline-flex; padding: 12px 22px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13.5px; font-weight: 500;" h="background: #E51E9B; color: #FFF6F2;">+ Nuevo</HLink>
      </div>
      <Aviso texto={error} />
      <div style={sx('display: flex; flex-direction: column; gap: 8px; margin-top: 30px;')}>
        {lista.map((f, i) => (
          <div key={f.id} style={sx('display: flex; align-items: center; gap: 14px; padding: 12px 16px; border: 1px solid rgba(34,31,38,.09); border-radius: 16px; background: #FFFFFF;')}>
            <span style={sx('display: flex; flex-direction: column; gap: 2px;')}>
              <button type="button" onClick={() => mover(i, -1)} style={sx(BTN_MINI + ' width: 24px; height: 20px; font-size: 9px; border-radius: 6px;' + (i === 0 ? ' opacity: .3;' : ''))} title="Subir">▲</button>
              <button type="button" onClick={() => mover(i, 1)} style={sx(BTN_MINI + ' width: 24px; height: 20px; font-size: 9px; border-radius: 6px;' + (i === lista.length - 1 ? ' opacity: .3;' : ''))} title="Bajar">▼</button>
            </span>
            <span style={sx(`flex: 0 0 38px; height: 38px; border-radius: 11px; background: ${(f.logo_url ? `#FFFFFF center / cover no-repeat url("${f.logo_url}")` : (f.bg as string)) || 'rgba(91,16,232,.1)'}; border: 1px solid rgba(34,31,38,.08);`)} />
            <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px;')}>
              <span style={sx('font-size: 15px; font-weight: 500;')}>{String(f[config.campoTitulo])}</span>
              <span style={sx('font-size: 12px; color: #A8A2AE;')}>{f.id}</span>
            </span>
            <HLink href={`/admin${config.ruta}/${f.id}`} s="font-size: 12.5px; font-weight: 500; color: #5B10E8;" h="color: #E51E9B;">Editar →</HLink>
          </div>
        ))}
      </div>
    </>
  );
}

export function EditorFicha({ config, fila }: { config: ConfigFicha; fila: Fila | null }) {
  const router = useRouter();
  const nuevo = !fila;
  const [id, setId] = useState(fila?.id ?? '');
  const [slugTocado, setSlugTocado] = useState(!nuevo);
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(config.campos.map((c) => [c.name, aTexto(c, fila?.[c.name])])));
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState({ texto: '', tipo: 'ok' as 'ok' | 'error' });

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);
    const datos: Record<string, unknown> = { id };
    for (const c of config.campos) datos[c.name] = deTexto(c, v[c.name] ?? '');
    if (nuevo) datos.orden = 999;
    const r = await guardar(config.tabla, datos, fila?.id);
    setGuardando(false);
    if (r.error && !r.id) return setMsg({ texto: r.error, tipo: 'error' });
    // Con id y error, se guardó todo salvo algún campo: se avisa pero se sigue.
    setMsg(r.error ? { texto: r.error, tipo: 'error' } : { texto: '✓ Cambios guardados', tipo: 'ok' });
    if (nuevo || id !== fila?.id) router.replace(`/admin${config.ruta}/${id}`);
    router.refresh();
  }

  async function eliminar() {
    if (!fila || !confirm(`¿Borrar “${String(fila[config.campoTitulo])}”? No se puede deshacer.`)) return;
    const r = await borrar(config.tabla, fila.id);
    if (r.error) return setMsg({ texto: r.error, tipo: 'error' });
    router.replace(`/admin${config.ruta}`);
    router.refresh();
  }

  return (
    <form onSubmit={enviar}>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;')}>
        <div>
          <HLink href={`/admin${config.ruta}`} s="font-size: 12px; font-weight: 500; color: #A8A2AE;" h="color: #5B10E8;">← {config.plural}</HLink>
          <h1 style={sx('margin: 8px 0 0; font-size: 36px; font-weight: 600; letter-spacing: -.03em;')}>{nuevo ? `Nuevo ${config.singular}` : v[config.campoTitulo] || config.singular}</h1>
        </div>
        {!nuevo && <HLink href={`${config.ruta}/${fila.id}`} s="font-size: 13px; font-weight: 500; color: #5B10E8;" h="color: #E51E9B;">Ver en el hub ↗</HLink>}
      </div>

      <Panel titulo={config.singular.toUpperCase()}>
        <Grilla>
          <label>Identificador
            <input required pattern="[a-z0-9-]+" value={id} onChange={(e) => { setSlugTocado(true); setId(slug(e.target.value)); }} />
            <span className="ayuda">Va en la dirección: {config.ruta}/{id || '…'}</span>
          </label>
          {config.campos.map((c) => (
            <div key={c.name} style={sx(c.ancho || ['textarea', 'lista', 'pares', 'pasos', 'steps', 'refs'].includes(c.tipo) ? 'grid-column: 1 / -1;' : '')}>
              <Campo c={c} valor={v[c.name] ?? ''} set={(t) => {
                setV((p) => ({ ...p, [c.name]: t }));
                if (c.name === config.campoTitulo && !slugTocado) setId(slug(t));
              }} />
            </div>
          ))}
        </Grilla>
      </Panel>

      <div style={sx('position: sticky; bottom: 16px; z-index: 10; display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 22px; padding: 14px 18px; background: rgba(255,255,255,.96); backdrop-filter: blur(8px); border: 1px solid rgba(34,31,38,.1); border-radius: 18px; box-shadow: 0 20px 40px -28px rgba(34,31,38,.5);')}>
        <Boton type="submit" cargando={guardando}>{nuevo ? 'Crear' : 'Guardar cambios'}</Boton>
        <Aviso texto={msg.texto} tipo={msg.tipo} />
        <span style={sx('flex: 1;')} />
        {!nuevo && <Boton peligro onClick={eliminar}>Borrar</Boton>}
      </div>
    </form>
  );
}

function Campo({ c, valor, set }: { c: CampoFicha; valor: string; set: (t: string) => void }) {
  const ayuda = [c.ayuda, AYUDA[c.tipo]].filter(Boolean).join(' · ');
  if (c.tipo === 'archivo') {
    return <Subir etiqueta={c.label} valor={valor || null} onChange={(u) => set(u ?? '')} carpeta="contenido" acepta={c.acepta ?? 'image/*'} ayuda={c.ayuda} vista={c.acepta?.startsWith('video') ? 'archivo' : 'imagen'} />;
  }
  if (c.tipo === 'fondo') {
    return (
      <div style={sx('display: flex; flex-direction: column; gap: 6px;')}>
        <span style={sx('font-size: 11px; font-weight: 600; letter-spacing: .1em; color: #6E6873;')}>{c.label.toUpperCase()}</span>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 6px;')}>
          {Object.entries(BG).map(([k, g]) => (
            <button key={k} type="button" title={k} onClick={() => set(g)} style={sx(`width: 36px; height: 36px; border-radius: 10px; cursor: pointer; background: ${g}; border: ${valor === g ? '2.5px solid #221F26' : '1px solid rgba(34,31,38,.1)'};`)} />
          ))}
        </div>
        {c.ayuda && <span style={sx('font-size: 11.5px; color: #A8A2AE;')}>{c.ayuda}</span>}
      </div>
    );
  }
  const multilinea = ['textarea', 'lista', 'pares', 'pasos', 'steps', 'refs'].includes(c.tipo);
  return (
    <label>
      {c.label}
      {c.tipo === 'select' ? (
        <select value={valor} onChange={(e) => set(e.target.value)}>
          {!c.requerido && <option value="">—</option>}
          {(c.refs ? c.refs.map((r) => [r.id, r.nombre]) : (c.opciones ?? []).map((o) => [o, o])).map(([val, label]) => <option key={val} value={val}>{label}</option>)}
        </select>
      ) : multilinea ? (
        <textarea rows={c.filas ?? (c.tipo === 'textarea' ? 4 : 5)} value={valor} onChange={(e) => set(e.target.value)} style={c.tipo === 'refs' || c.tipo === 'steps' ? sx('font-family: ui-monospace, monospace; font-size: 13px;') : undefined} />
      ) : (
        <input type={c.tipo === 'url' ? 'url' : 'text'} required={c.requerido} value={valor} onChange={(e) => set(e.target.value)} />
      )}
      {c.tipo === 'refs' && c.refs && <span className="ayuda">Disponibles: {c.refs.map((r) => r.id).join(', ')}</span>}
      {ayuda && <span className="ayuda">{ayuda}</span>}
    </label>
  );
}
