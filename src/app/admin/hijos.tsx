'use client';

import { useState } from 'react';
import { HButton, sx } from '@/components/ui';
import { borrar, guardar, ordenar } from './actions';
import { Aviso, Boton, BTN_MINI, Grilla, lineas, Subir } from './ui';

export type Campo =
  | { name: string; label: string; tipo: 'text' | 'url' | 'textarea'; ayuda?: string; requerido?: boolean; ancho?: boolean }
  | { name: string; label: string; tipo: 'select'; opciones: string[]; ayuda?: string; ancho?: boolean }
  | { name: string; label: string; tipo: 'lines'; ayuda?: string; ancho?: boolean }
  | { name: string; label: string; tipo: 'imagen'; carpeta: string; ayuda?: string; ancho?: boolean };

type Fila = Record<string, unknown> & { id: string };

/** Lista editable de filas hijas (carpetas, referencias, piezas…) con orden, edición y borrado. */
export function ListaHijos({ tabla, marcaId, filas, campos, vacio, nuevo, resumen, alCambiar }: {
  tabla: string;
  marcaId: string;
  filas: { id: string }[];
  campos: Campo[];
  vacio: Record<string, unknown>;
  nuevo: string;
  resumen: (f: Fila) => { titulo: string; sub: string; url?: string };
  alCambiar?: (fila: Record<string, unknown>, campo: string) => Record<string, unknown>;
}) {
  const [lista, setLista] = useState(filas as Fila[]);
  const [editando, setEditando] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function mover(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= lista.length) return;
    const n = [...lista];
    [n[i], n[j]] = [n[j], n[i]];
    setLista(n);
    const r = await ordenar(tabla, n.map((x) => x.id), marcaId);
    setError(r.error ?? '');
  }

  async function eliminar(f: Fila) {
    if (!confirm(`¿Borrar “${resumen(f).titulo}”?`)) return;
    const r = await borrar(tabla, f.id, marcaId);
    if (r.error) return setError(r.error);
    setLista(lista.filter((x) => x.id !== f.id));
  }

  return (
    <div style={sx('display: flex; flex-direction: column; gap: 8px;')}>
      {lista.map((f, i) => {
        const r = resumen(f);
        return editando === f.id ? (
          <FormHijo key={f.id} tabla={tabla} campos={campos} inicial={f} alCambiar={alCambiar} cancelar={() => setEditando(null)}
            listo={(fila) => { setLista(lista.map((x) => (x.id === f.id ? { ...x, ...fila } : x))); setEditando(null); }} />
        ) : (
          <div key={f.id} style={sx('display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid rgba(34,31,38,.09); border-radius: 14px; background: #FFFFFF;')}>
            <span style={sx('display: flex; flex-direction: column; gap: 2px;')}>
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} style={sx(BTN_MINI + ' width: 24px; height: 20px; font-size: 9px; border-radius: 6px;' + (i === 0 ? ' opacity: .3;' : ''))} title="Subir">▲</button>
              <button type="button" onClick={() => mover(i, 1)} disabled={i === lista.length - 1} style={sx(BTN_MINI + ' width: 24px; height: 20px; font-size: 9px; border-radius: 6px;' + (i === lista.length - 1 ? ' opacity: .3;' : ''))} title="Bajar">▼</button>
            </span>
            <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;')}>
              <span style={sx('font-size: 14px; font-weight: 500;')}>{r.titulo}</span>
              <span style={sx('font-size: 12px; color: #A8A2AE; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;')}>{r.sub}</span>
            </span>
            {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" style={sx(BTN_MINI)} title="Abrir link">↗</a>}
            <HButton onClick={() => setEditando(f.id)} s={BTN_MINI + ' width: auto; padding: 0 12px;'} h="border-color: #5B10E8; color: #5B10E8;">Editar</HButton>
            <HButton onClick={() => eliminar(f)} s={BTN_MINI} h="border-color: #E51E9B; color: #E51E9B;" title="Borrar">✕</HButton>
          </div>
        );
      })}
      {lista.length === 0 && editando !== 'nuevo' && <p style={sx('margin: 0 0 6px; font-size: 13px; color: #A8A2AE;')}>Todavía no hay nada cargado.</p>}
      {editando === 'nuevo' ? (
        <FormHijo tabla={tabla} campos={campos} inicial={{ ...vacio, marca_id: marcaId, orden: lista.length }} alCambiar={alCambiar} cancelar={() => setEditando(null)}
          listo={(fila) => { setLista([...lista, fila as Fila]); setEditando(null); }} />
      ) : (
        <div><Boton secundario onClick={() => setEditando('nuevo')}>+ {nuevo}</Boton></div>
      )}
      <Aviso texto={error} />
    </div>
  );
}

function FormHijo({ tabla, campos, inicial, listo, cancelar, alCambiar }: {
  tabla: string; campos: Campo[]; inicial: Record<string, unknown>; listo: (f: Record<string, unknown>) => void; cancelar: () => void;
  alCambiar?: (fila: Record<string, unknown>, campo: string) => Record<string, unknown>;
}) {
  const [f, setF] = useState(inicial);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const set = (k: string, v: unknown) => setF((prev) => (alCambiar ? alCambiar({ ...prev, [k]: v }, k) : { ...prev, [k]: v }));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);
    const { id, ...resto } = f;
    for (const c of campos) if (c.tipo === 'lines') resto[c.name] = lineas(((resto[c.name] as string[]) ?? []).join('\n'));
    const r = await guardar(tabla, resto, id as string | undefined);
    setGuardando(false);
    if (r.error) return setError(r.error);
    listo({ ...f, id: r.id });
  }

  return (
    <form onSubmit={enviar} style={sx('display: flex; flex-direction: column; gap: 16px; padding: 20px; border: 1.5px solid rgba(91,16,232,.35); border-radius: 16px; background: rgba(91,16,232,.025); animation: up .2s ease;')}>
      <Grilla min={220}>
        {campos.map((c) => (
          <div key={c.name} style={sx(c.ancho || c.tipo === 'lines' || c.tipo === 'textarea' ? 'grid-column: 1 / -1;' : '')}>
            <CampoInput campo={c} valor={f[c.name]} set={(v) => set(c.name, v)} />
          </div>
        ))}
      </Grilla>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 10px;')}>
        <Boton type="submit" cargando={guardando}>Guardar</Boton>
        <Boton secundario onClick={cancelar}>Cancelar</Boton>
        <Aviso texto={error} />
      </div>
    </form>
  );
}

export function CampoInput({ campo: c, valor, set }: { campo: Campo; valor: unknown; set: (v: unknown) => void }) {
  if (c.tipo === 'imagen') return <Subir etiqueta={c.label} valor={(valor as string) || null} onChange={set} carpeta={c.carpeta} acepta="image/*" ayuda={c.ayuda} />;
  return (
    <label>
      {c.label}
      {c.tipo === 'select' ? (
        <select value={(valor as string) ?? ''} onChange={(e) => set(e.target.value)}>
          {c.opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : c.tipo === 'lines' ? (
        <textarea rows={4} value={((valor as string[]) ?? []).join('\n')} onChange={(e) => set(e.target.value.split('\n'))} onBlur={(e) => set(lineas(e.target.value))} />
      ) : c.tipo === 'textarea' ? (
        <textarea rows={4} value={(valor as string) ?? ''} onChange={(e) => set(e.target.value)} />
      ) : (
        <input type={c.tipo === 'url' ? 'url' : 'text'} required={'requerido' in c && c.requerido} value={(valor as string) ?? ''} onChange={(e) => set(e.target.value)} />
      )}
      {c.ayuda && <span className="ayuda">{c.ayuda}</span>}
    </label>
  );
}
