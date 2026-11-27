'use client';

import { useState } from 'react';
import { useHub } from '@/components/hub';
import { recursoLogo, Tags } from '@/components/tarjetas';
import { Chips, Encabezado, HLink, norm, sx } from '@/components/ui';
import { CAT_REC } from '@/lib/contenido';

export default function Recursos() {
  const { recursos } = useHub();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Todos');
  const nq = norm(q);
  const lista = recursos
    .filter((r) => cat === 'Todos' || r.cats.includes(cat))
    .filter((r) => !nq || norm(r.nombre + r.descripcion + r.cat_label + r.tags.join(' ') + r.ideal.join(' ')).includes(nq));

  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1240px;')}>
      <Encabezado titulo="Recursos" bajada="Herramientas y recursos que usamos para crear." ancho={42} />

      <div style={sx('display: flex; align-items: center; gap: 12px; margin: 36px 0 20px; padding: 14px 18px; max-width: 460px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); border-radius: 14px;')}>
        <span style={sx('font-size: 14px; color: #A8A2AE;')}>⌕</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar herramientas o recursos..." style={sx('flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font-size: 14px; color: #221F26;')} />
      </div>

      <div style={sx('display: flex; flex-wrap: wrap; gap: 7px; padding-bottom: 26px; border-bottom: 1px solid rgba(34,31,38,.1);')}>
        <Chips list={CAT_REC} active={cat} set={setCat} />
      </div>

      <p style={sx('margin: 20px 0 22px; font-size: 11.5px; font-weight: 500; letter-spacing: .1em; color: #A8A2AE;')}>{lista.length} RECURSOS</p>

      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(268px, 1fr)); gap: 14px;')}>
        {lista.map((r) => (
          <HLink key={r.id} href={`/recursos/${r.id}`} s="display: flex; flex-direction: column; gap: 14px; padding: 20px; border: 1px solid rgba(34,31,38,.09); border-radius: 20px; background: #FFFFFF; color: #221F26; cursor: pointer; text-align: left; transition: transform .18s ease, box-shadow .18s ease;" h="transform: translateY(-3px); box-shadow: 0 20px 40px -30px rgba(34,31,38,.5); color: #221F26;">
            <span style={sx('display: flex; align-items: center; gap: 12px;')}>
              <span style={sx(`flex: 0 0 46px; height: 46px; display: grid; place-items: center; border-radius: 13px; background: ${recursoLogo(r)}; overflow: hidden; color: #FFFFFF; font-size: 15px; font-weight: 600;`)}>{r.logo_url ? '' : r.nombre.slice(0, 1)}</span>
              <span style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0;')}>
                <span style={sx('font-size: 16px; font-weight: 500; letter-spacing: -.012em;')}>{r.nombre}</span>
                <span style={sx('font-size: 10.5px; font-weight: 600; letter-spacing: .12em; color: #5B10E8;')}>{r.cat_label}</span>
              </span>
            </span>
            <span style={sx('font-size: 13px; font-weight: 400; line-height: 1.55; color: #6E6873;')}>{r.descripcion}</span>
            <Tags tags={r.tags} />
            <span style={sx('margin-top: auto; padding-top: 4px; font-size: 12px; font-weight: 500; color: #5B10E8;')}>Ver recurso →</span>
          </HLink>
        ))}
      </div>
    </section>
  );
}
