'use client';

import { useEffect, useRef, useState } from 'react';
import { HButton, sx } from '@/components/ui';
import type { CalendarioComentario } from '@/lib/types';
import { resolverComentario } from './acciones';
import { comentar } from './comentar';
import { useAcceso } from './edicion';

// Comentarios del cliente sobre una pieza (o sobre varias, con un selector, como en historias).

const CLAVE_NOMBRE = 'lader-cal-nombre';
const leerNombre = () => { try { return localStorage.getItem(CLAVE_NOMBRE) ?? ''; } catch { return ''; } };
const guardarNombre = (n: string) => { try { localStorage.setItem(CLAVE_NOMBRE, n); } catch { /* sin almacenamiento */ } };

function cuando(iso: string) {
  const d = new Date(iso);
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'recién';
  if (min < 60) return `hace ${min} min`;
  if (min < 60 * 24) return `hace ${Math.round(min / 60)} h`;
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
}

export function Comentarios({ calId, piezas, iniciales, placa = null, etiquetaPlaca = 'Placa', nombrePieza = 'pieza', abrirCon = 0 }: {
  calId: string; piezas: { id: string; etiqueta: string }[]; iniciales: CalendarioComentario[]; placa?: number | null; etiquetaPlaca?: string; nombrePieza?: string; abrirCon?: number;
}) {
  const acc = useAcceso();
  const interno = acc.modo !== 'cliente';
  const ids = new Set(piezas.map((p) => p.id));
  const [lista, setLista] = useState(() => iniciales.filter((c) => ids.has(c.pieza_id)));
  const [abierto, setAbierto] = useState(false);
  const [piezaId, setPiezaId] = useState(piezas[0]?.id ?? '');
  const [nombre, setNombre] = useState('');
  const [texto, setTexto] = useState('');
  const [conPlaca, setConPlaca] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const varias = piezas.length > 1;
  const etiqueta = (id: string) => piezas.find((p) => p.id === id)?.etiqueta ?? '';

  const caja = useRef<HTMLDivElement>(null);
  function abrir() {
    if (!nombre) setNombre(leerNombre());
    setAbierto(true);
  }
  // Abrir desde afuera (la barra "Respondé a…" de la historia).
  const [pedido, setPedido] = useState(abrirCon);
  if (abrirCon !== pedido) {
    setPedido(abrirCon);
    if (abrirCon) { if (!nombre) setNombre(leerNombre()); setAbierto(true); }
  }
  useEffect(() => {
    if (!abrirCon) return;
    requestAnimationFrame(() => {
      const ta = caja.current?.querySelector('textarea');
      ta?.focus({ preventScroll: true });
      const r = caja.current?.getBoundingClientRect();
      if (r && (r.bottom > window.innerHeight || r.top < 0)) caja.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [abrirCon]);

  // Al resolver, el comentario muestra el tilde verde un instante y se va de la lista.
  const [saliendo, setSaliendo] = useState<string[]>([]);
  const [verResueltos, setVerResueltos] = useState(false);
  const pendientes = lista.filter((c) => !c.resuelto);
  const resueltos = lista.filter((c) => c.resuelto && !saliendo.includes(c.id));
  const visibles = lista.filter((c) => !c.resuelto || saliendo.includes(c.id) || (interno && verResueltos));

  async function resolver(id: string, resuelto: boolean) {
    if (resuelto && !verResueltos) {
      setSaliendo((s) => [...s, id]);
      setTimeout(() => setSaliendo((s) => s.filter((x) => x !== id)), 650);
    }
    setLista((l) => l.map((c) => (c.id === id ? { ...c, resuelto } : c)));
    const r = await resolverComentario(acc, id, resuelto);
    if (r.error) { setError(r.error); setLista((l) => l.map((c) => (c.id === id ? { ...c, resuelto: !resuelto } : c))); }
  }

  async function enviar() {
    setError('');
    if (!nombre.trim()) return setError('Poné tu nombre.');
    if (!texto.trim()) return setError('Escribí el comentario.');
    setEnviando(true);
    const r = await comentar({ calendarioId: calId, piezaId, placa: !varias && conPlaca ? placa : null, nombre, texto, token: acc.token });
    setEnviando(false);
    if (!r.comentario) return setError(r.error ?? 'No se pudo enviar.');
    guardarNombre(nombre.trim());
    setLista([...lista, r.comentario]);
    setTexto('');
  }

  return (
    <div style={sx('display: flex; flex-direction: column; gap: 14px;')}>
      <span style={sx('display: flex; align-items: center; justify-content: space-between; gap: 10px;')}>
        <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .16em; color: #A8A2AE;')}>COMENTARIOS{pendientes.length ? ` · ${pendientes.length}` : ''}</span>
        {!abierto && (
          <HButton onClick={abrir} s="display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border: 0; border-radius: 100px; background: #F1EAFE; color: #5B10E8; font-size: 12px; font-weight: 500; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">
            <Globo /> {varias ? 'Comentar una historia' : 'Dejar un comentario'}
          </HButton>
        )}
      </span>

      {visibles.length > 0 && (
        <div style={sx('display: flex; flex-direction: column; gap: 10px;')}>
          {visibles.map((c) => (
            <div key={c.id} style={sx(`${saliendo.includes(c.id) ? 'animation: salir .3s ease .3s forwards; ' : ''}display: flex; gap: 12px; padding: 12px 14px; border-radius: 16px; background: ${c.resuelto ? '#F7F4F2' : '#FBF8FF'}; border: 1px solid ${c.resuelto ? 'rgba(34,31,38,.05)' : 'rgba(91,16,232,.10)'};`)}>
              <span style={sx(`flex: none; width: 30px; height: 30px; border-radius: 100px; display: grid; place-items: center; font-size: 12px; font-weight: 600; background: ${c.resuelto ? '#E6E1E4' : '#5B10E8'}; color: ${c.resuelto ? '#6E6873' : '#FFF6F2'};`)}>{c.nombre.trim()[0]?.toUpperCase()}</span>
              <span style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0;')}>
                <span style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-size: 12px; color: #A8A2AE;')}>
                  <strong style={sx('font-size: 13px; font-weight: 600; color: #221F26;')}>{c.nombre}</strong>
                  <span suppressHydrationWarning>{cuando(c.creado)}</span>
                  {varias && <span style={sx('color: #6E6873;')}>· {etiqueta(c.pieza_id)}</span>}
                  {c.placa && <span style={sx('padding: 2px 8px; border-radius: 100px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); font-size: 11px; font-weight: 500; color: #6E6873;')}>{etiquetaPlaca} {c.placa}</span>}
                  {c.rol === 'cm' && <span title="Solo lo ven la CM y el equipo" style={sx('padding: 2px 8px; border-radius: 100px; background: #221F26; font-size: 10.5px; font-weight: 600; letter-spacing: .04em; color: #C9E265;')}>Interno</span>}
                  {c.resuelto && <span style={sx('font-size: 11px; font-weight: 600; color: #3E9B5C;')}>✓ Resuelto</span>}
                </span>
                <span style={sx(`font-size: 14px; line-height: 1.55; color: ${c.resuelto ? '#8A8490' : '#3B3640'}; white-space: pre-line; overflow-wrap: anywhere;`)}>{c.texto}</span>
              </span>
              {interno && (
                <button type="button" onClick={() => resolver(c.id, !c.resuelto)} title={c.resuelto ? 'Marcar como pendiente' : 'Marcar como resuelto'} aria-pressed={c.resuelto}
                  style={sx(`flex: none; margin-left: auto; align-self: center; width: 32px; height: 32px; display: grid; place-items: center; padding: 0; border-radius: 100px; cursor: pointer; transition: all .15s ease; border: 1.5px solid ${c.resuelto ? '#3E9B5C' : 'rgba(34,31,38,.18)'}; background: ${c.resuelto ? '#3E9B5C' : '#FFFFFF'}; color: ${c.resuelto ? '#FFFFFF' : '#B5AFBA'};`)}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {interno && resueltos.length > 0 && (
        <button type="button" onClick={() => setVerResueltos(!verResueltos)} style={sx('align-self: flex-start; padding: 2px 0; border: 0; background: transparent; font: inherit; font-size: 12px; font-weight: 500; color: #A8A2AE; cursor: pointer;')}>
          {verResueltos ? 'Ocultar resueltos' : `Ver resueltos (${resueltos.length})`}
        </button>
      )}

      {abierto && (
        <div ref={caja} style={sx('display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 18px; background: #FAF7F5; border: 1px solid rgba(34,31,38,.08); animation: up .2s ease;')}>
          {varias && (
            <select value={piezaId} onChange={(e) => setPiezaId(e.target.value)} style={sx(CAMPO)}>
              {piezas.map((p) => <option key={p.id} value={p.id}>{p.etiqueta}</option>)}
            </select>
          )}
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} maxLength={2000} autoFocus placeholder={interno ? 'Comentario interno: el cliente no lo ve' : varias ? '¿Qué cambiarías de esta historia?' : `¿Qué cambiarías de esta ${nombrePieza}?`} style={sx(CAMPO + ' resize: vertical; min-height: 84px; line-height: 1.5;')} />
          <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 8px;')}>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} placeholder="Tu nombre" style={sx(CAMPO + ' flex: 1 1 150px; width: auto;')} />
            {!varias && placa && (
              <button type="button" onClick={() => setConPlaca(!conPlaca)} title="El comentario queda asociado a la placa que estás viendo" style={sx(`padding: 9px 12px; border-radius: 100px; border: 1px solid ${conPlaca ? 'rgba(91,16,232,.35)' : 'rgba(34,31,38,.12)'}; background: ${conPlaca ? '#F1EAFE' : '#FFFFFF'}; color: ${conPlaca ? '#5B10E8' : '#A8A2AE'}; font-size: 12px; font-weight: 500; cursor: pointer; text-decoration: ${conPlaca ? 'none' : 'line-through'};`)}>
                Sobre la {etiquetaPlaca.toLowerCase()} {placa}
              </button>
            )}
            <HButton onClick={enviando ? undefined : enviar} s={`padding: 10px 20px; border: 0; border-radius: 100px; background: #221F26; color: #FFF6F2; font-size: 12.5px; font-weight: 500; cursor: pointer; opacity: ${enviando ? '.6' : '1'};`} h="background: #5B10E8;">{enviando ? 'Enviando…' : 'Enviar'}</HButton>
            <button type="button" onClick={() => { setAbierto(false); setError(''); }} style={sx('padding: 10px 6px; border: 0; background: transparent; font-size: 12px; color: #A8A2AE; cursor: pointer;')}>Cancelar</button>
          </div>
          {error && <span style={sx('font-size: 12.5px; font-weight: 500; color: #C8156F;')}>{error}</span>}
        </div>
      )}
    </div>
  );
}

const CAMPO = 'width: 100%; padding: 10px 14px; border: 1px solid rgba(34,31,38,.12); border-radius: 12px; background: #FFFFFF; font: inherit; font-size: 13.5px; color: #221F26; outline: none;';

function Globo() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </svg>
  );
}
