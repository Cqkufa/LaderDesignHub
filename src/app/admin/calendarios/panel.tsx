'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { HLink, sx } from '@/components/ui';
import { MESES, nombreMes, resumenPiezas } from '@/lib/meses';
import type { Marca } from '@/lib/types';
import { guardar } from '../actions';
import { Aviso, Boton, Panel } from '../ui';

/** Lista de calendarios del cliente y alta de uno nuevo (en la ficha del cliente). */
export function PanelCalendarios({ marca }: { marca: Marca }) {
  const router = useRouter();
  const hoy = new Date();
  const [mes, setMes] = useState(hoy.getMonth() + 2 > 12 ? 1 : hoy.getMonth() + 2);
  const [anio, setAnio] = useState(hoy.getMonth() + 2 > 12 ? hoy.getFullYear() + 1 : hoy.getFullYear());
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const cals = [...(marca.calendarios ?? [])].sort((a, b) => b.anio - a.anio || b.mes - a.mes);

  async function crear() {
    setCargando(true);
    const r = await guardar('calendarios', { marca_id: marca.id, mes, anio, titulo: 'Calendario de contenidos' });
    setCargando(false);
    if (!r.id) return setError(r.error ?? 'No se pudo crear.');
    router.push(`/admin/calendarios/${r.id}`);
  }

  return (
    <Panel titulo="CALENDARIOS" ayuda="Una presentación por mes con las piezas (carruseles, reels, historias). Se le manda al cliente por link.">
      <div style={sx('display: flex; flex-direction: column; gap: 8px;')}>
        {cals.map((c) => (
          <div key={c.id} style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid rgba(34,31,38,.09); border-radius: 14px;')}>
            <span style={sx('flex: 1; min-width: 160px; display: flex; flex-direction: column; gap: 2px;')}>
              <span style={sx('font-size: 14px; font-weight: 500;')}>{nombreMes(c.mes)} {c.anio}{c.publicado ? '' : ' · oculto'}</span>
              <span style={sx('font-size: 12px; color: #A8A2AE;')}>{resumenPiezas(c.calendario_piezas) || 'Sin piezas'}</span>
            </span>
            <HLink href={`/calendario/${c.id}`} s="font-size: 12.5px; font-weight: 500; color: #6E6873;" h="color: #5B10E8;">Ver ↗</HLink>
            <HLink href={`/admin/calendarios/${c.id}`} s="padding: 7px 14px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; font-size: 12.5px; font-weight: 500; color: #221F26;" h="border-color: #5B10E8; color: #5B10E8;">Editar</HLink>
          </div>
        ))}
        <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 6px;')}>
          <label style={sx('flex: 0 1 180px;')}>Mes
            <select value={mes} onChange={(e) => setMes(Number(e.target.value))}>{MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
          </label>
          <label style={sx('flex: 0 1 120px;')}>Año
            <select value={anio} onChange={(e) => setAnio(Number(e.target.value))}>{[hoy.getFullYear() - 1, hoy.getFullYear(), hoy.getFullYear() + 1].map((a) => <option key={a} value={a}>{a}</option>)}</select>
          </label>
          <Boton onClick={crear} cargando={cargando}>+ Nuevo calendario</Boton>
        </div>
        <Aviso texto={error} />
      </div>
    </Panel>
  );
}
