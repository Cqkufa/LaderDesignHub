'use client';

import { useState } from 'react';
import { useHub } from '@/components/hub';
import { logoBg, pill, portada } from '@/components/marca-util';
import { Chips, Encabezado, HLink, iniciales, norm, sx } from '@/components/ui';

export default function Clientes() {
  const { marcas } = useHub();
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('Todas');
  const nq = norm(q);
  const lista = marcas
    .filter((m) => estado === 'Todas' || m.estado === estado)
    .filter((m) => !nq || norm(m.nombre + ' ' + m.sector).includes(nq));

  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1240px;')}>
      <Encabezado titulo="Clientes" bajada="Todo lo necesario para trabajar cada cliente, en un solo lugar." ancho={48} />

      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin: 36px 0 0; padding-bottom: 26px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
        <div style={sx('display: flex; align-items: center; gap: 12px; padding: 12px 16px; flex: 1 1 280px; max-width: 400px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); border-radius: 14px;')}>
          <span style={sx('font-size: 14px; color: #A8A2AE;')}>⌕</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente o sector..." style={sx('flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font-size: 14px; color: #221F26;')} />
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 7px;')}>
          <Chips list={['Todas', 'Activa', 'Onboarding', 'En pausa']} active={estado} set={setEstado} />
        </div>
      </div>

      <p style={sx('margin: 20px 0 22px; font-size: 11.5px; font-weight: 500; letter-spacing: .1em; color: #A8A2AE;')}>{lista.length} {lista.length === 1 ? 'CLIENTE' : 'CLIENTES'}</p>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;')}>
        {lista.map((m) => {
          const txt = m.logo_url ? '' : m.iniciales || iniciales(m.nombre);
          const links = m.marca_links.length;
          const resumen = m.marca_piezas.length ? `${links} links · ${m.marca_piezas.length} piezas` : `${links} ${links === 1 ? 'link' : 'links'}`;
          return (
            <HLink key={m.id} href={`/clientes/${m.id}`} s="display: flex; flex-direction: column; padding: 0; border: 1px solid rgba(34,31,38,.09); border-radius: 22px; background: #FFFFFF; color: #221F26; overflow: hidden; cursor: pointer; text-align: left; transition: transform .2s ease, box-shadow .2s ease;" h="transform: translateY(-4px); box-shadow: 0 24px 50px -32px rgba(34,31,38,.5); color: #221F26;">
              <span style={sx(`position: relative; display: block; height: 138px; background: ${portada(m)};`)}>
                <span style={sx(`position: absolute; left: 18px; bottom: -26px; width: 58px; height: 58px; display: grid; place-items: center; border-radius: 16px; background: ${logoBg(m)}; box-shadow: 0 8px 20px -10px rgba(34,31,38,.4); font-size: 18px; font-weight: 600; letter-spacing: -.02em; color: ${m.colores[0]};`)}>{txt}</span>
                <span style={sx(pill(m.estado, true))}>{m.estado}</span>
              </span>
              <span style={sx('display: flex; flex-direction: column; gap: 4px; padding: 38px 20px 18px;')}>
                <span style={sx('font-size: 17px; font-weight: 500; letter-spacing: -.015em;')}>{m.nombre}</span>
                <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .12em; color: #A8A2AE;')}>{m.sector.toUpperCase()}</span>
              </span>
              <span style={sx('display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 20px; border-top: 1px solid rgba(34,31,38,.07);')}>
                <span style={sx('display: flex; gap: 4px;')}>
                  {m.colores.map((c, i) => <span key={i} style={sx(`width: 14px; height: 14px; border-radius: 100px; border: 1px solid rgba(34,31,38,.1); background: ${c};`)} />)}
                </span>
                <span style={sx('font-size: 11px; color: #A8A2AE;')}>{resumen}</span>
              </span>
            </HLink>
          );
        })}
      </div>
      {marcas.length > 0 && lista.length === 0 && <p style={sx('margin: 0; padding: 40px 0; font-size: 14px; color: #A8A2AE;')}>No hay clientes que coincidan con la búsqueda.</p>}
      {marcas.length === 0 && <p style={sx('margin: 0; padding: 40px 0; font-size: 14px; color: #A8A2AE;')}>Todavía no hay clientes cargados.</p>}
    </section>
  );
}
