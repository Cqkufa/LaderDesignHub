'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { HButton, HLink, sx, useCopiar } from '@/components/ui';
import { MESES, nombreMes, resumenPiezas } from '@/lib/meses';
import type { CalendarioResumen } from '@/lib/types';
import { guardar } from '../actions';
import { Aviso, Boton, Panel } from '../ui';

export interface ClienteCalendarios { id: string; nombre: string; logo_url: string | null; calendarios: CalendarioResumen[] }

/** Todos los calendarios de contenidos, por cliente, con el alta de uno nuevo. */
export function ListaCalendarios({ clientes }: { clientes: ClienteCalendarios[] }) {
  const router = useRouter();
  const { copiado, copiar } = useCopiar();
  const hoy = new Date();
  const proximo = hoy.getMonth() + 2 > 12 ? 1 : hoy.getMonth() + 2;
  const [cliente, setCliente] = useState(clientes.find((c) => c.calendarios.length)?.id ?? clientes[0]?.id ?? '');
  const [mes, setMes] = useState(proximo);
  const [anio, setAnio] = useState(proximo === 1 ? hoy.getFullYear() + 1 : hoy.getFullYear());
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function crear() {
    if (!cliente) return setError('Elegí un cliente.');
    const existe = clientes.find((c) => c.id === cliente)?.calendarios.find((c) => c.mes === mes && c.anio === anio);
    if (existe) return router.push(`/admin/calendarios/${existe.id}`);
    setCargando(true);
    const r = await guardar('calendarios', { marca_id: cliente, mes, anio, titulo: 'Calendario de contenidos' });
    setCargando(false);
    if (!r.id) return setError(r.error ?? 'No se pudo crear.');
    router.push(`/admin/calendarios/${r.id}`);
  }

  const conCalendarios = clientes.filter((c) => c.calendarios.length);

  return (
    <>
      <h1 style={sx('margin: 0; font-size: 36px; font-weight: 600; letter-spacing: -.03em;')}>Calendarios</h1>
      <p style={sx('margin: 8px 0 0; font-size: 14px; line-height: 1.6; color: #6E6873; max-width: 62ch;')}>
        Armá el calendario del mes de cada cliente: creás el mes, subís las placas de cada carrusel, reel o historia, pegás el copy y le mandás el link.
      </p>

      <Panel titulo="NUEVO CALENDARIO" ayuda="Si el cliente ya tiene calendario para ese mes, te lleva a editarlo.">
        <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px;')}>
          <label style={sx('flex: 1 1 240px;')}>Cliente
            <select value={cliente} onChange={(e) => setCliente(e.target.value)}>{clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
          </label>
          <label style={sx('flex: 0 1 170px;')}>Mes
            <select value={mes} onChange={(e) => setMes(Number(e.target.value))}>{MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
          </label>
          <label style={sx('flex: 0 1 110px;')}>Año
            <select value={anio} onChange={(e) => setAnio(Number(e.target.value))}>{[hoy.getFullYear() - 1, hoy.getFullYear(), hoy.getFullYear() + 1].map((a) => <option key={a} value={a}>{a}</option>)}</select>
          </label>
          <Boton onClick={crear} cargando={cargando}>+ Crear calendario</Boton>
        </div>
        <div style={sx('margin-top: 10px;')}><Aviso texto={error} /></div>
      </Panel>

      {conCalendarios.length === 0 && <p style={sx('margin: 28px 0 0; font-size: 14px; color: #A8A2AE;')}>Todavía no hay calendarios.</p>}
      {conCalendarios.map((c) => (
        <Panel key={c.id} titulo={c.nombre.toUpperCase()}>
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px;')}>
            {[...c.calendarios].sort((a, b) => b.anio - a.anio || b.mes - a.mes).map((cal) => (
              <div key={cal.id} style={sx('display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid rgba(34,31,38,.09); border-radius: 16px;')}>
                <span style={sx('display: flex; flex-direction: column; gap: 3px;')}>
                  <span style={sx('font-size: 17px; font-weight: 600; letter-spacing: -.01em;')}>{nombreMes(cal.mes)} {cal.anio}{cal.publicado ? '' : <span style={sx('font-size: 12px; font-weight: 500; color: #C8156F;')}> · oculto</span>}</span>
                  <span style={sx('font-size: 12.5px; color: #A8A2AE;')}>{resumenPiezas(cal.calendario_piezas) || 'Sin piezas'}</span>
                  {(() => { const n = (cal.calendario_comentarios ?? []).filter((c) => !c.resuelto).length; return n > 0 ? <span style={sx('align-self: flex-start; margin-top: 4px; padding: 3px 10px; border-radius: 100px; background: #FDE7F2; color: #C8156F; font-size: 11.5px; font-weight: 600;')}>💬 {n} {n === 1 ? 'comentario nuevo' : 'comentarios nuevos'}</span> : null; })()}
                </span>
                <span style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 8px;')}>
                  <HLink href={`/admin/calendarios/${cal.id}`} s="padding: 8px 16px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 12.5px; font-weight: 500;" h="background: #E51E9B; color: #FFF6F2;">Editar</HLink>
                  <HButton onClick={() => copiar(`${window.location.origin}/calendario/${cal.id}`, cal.id)} s="padding: 8px 14px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: #FFFFFF; font-size: 12.5px; font-weight: 500; color: #221F26; cursor: pointer;" h="border-color: #5B10E8; color: #5B10E8;">{copiado === cal.id ? '✓ Copiado' : 'Copiar link'}</HButton>
                  <a href={`/calendario/${cal.id}`} target="_blank" rel="noopener noreferrer" style={sx('font-size: 12.5px; font-weight: 500; color: #6E6873;')}>Ver ↗</a>
                </span>
              </div>
            ))}
          </div>
        </Panel>
      ))}
    </>
  );
}
