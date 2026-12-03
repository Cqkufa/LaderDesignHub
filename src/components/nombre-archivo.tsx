'use client';

import { useState } from 'react';
import { useHub } from './hub';
import { HButton, sx, useCopiar } from './ui';

type Opcion = [label: string, codigo: string];
type Canal = 'Orgánico' | 'Pauta';

// Plataformas y formatos cambian según el canal: en pauta todo es "anuncio".
const PLATAFORMAS: Record<Canal, Opcion[]> = {
  Orgánico: [['Instagram', 'IG'], ['Facebook', 'FB'], ['TikTok', 'TT'], ['LinkedIn', 'LI'], ['YouTube', 'YT'], ['Web', 'WEB']],
  Pauta: [['Meta Ads', 'META'], ['Google Ads', 'GOOGLE'], ['TikTok Ads', 'TT'], ['LinkedIn Ads', 'LI']]
};
const FORMATOS: Record<Canal, Opcion[]> = {
  Orgánico: [['Feed', 'FEED'], ['Carrusel', 'CARRUSEL'], ['Story', 'STORY'], ['Reel', 'REEL'], ['Portada de reel', 'PORTADA']],
  Pauta: [['Anuncio imagen', 'ANUNCIO'], ['Anuncio carrusel', 'ANUNCIO-CARRUSEL'], ['Anuncio story', 'ANUNCIO-STORY'], ['Anuncio video', 'ANUNCIO-VIDEO']]
};
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Mayúsculas, sin tildes ni símbolos. Las palabras se unen con `unir`. */
const codigo = (s: string, unir = '') =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim().split(' ').filter(Boolean).join(unir);

const LABEL = 'display: flex; flex-direction: column; gap: 6px; font-size: 10px; font-weight: 600; letter-spacing: .14em; color: #A8A2AE;';
const CAMPO = 'width: 100%; padding: 10px 12px; border: 1px solid rgba(34,31,38,.12); border-radius: 10px; background: #FFFFFF; font-size: 13.5px; font-weight: 400; letter-spacing: 0; color: #221F26; outline: none; font-family: Poppins, sans-serif;';

export function GeneradorNombre() {
  const { marcas } = useHub();
  const hoy = new Date();
  const [clienteId, setClienteId] = useState(marcas[0]?.id ?? '');
  const [canal, setCanal] = useState<Canal>('Orgánico');
  const [plataforma, setPlataforma] = useState(0);
  const [formato, setFormato] = useState(0);
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth());
  const [descripcion, setDescripcion] = useState('');
  const { copiado, copiar } = useCopiar();

  const cliente = marcas.find((m) => m.id === clienteId);
  const elegirCanal = (c: Canal) => { setCanal(c); setPlataforma(0); setFormato(0); };

  const partes: [string, string, string][] = [
    ['CLIENTE', codigo(cliente?.nombre ?? '') || 'CLIENTE', '#C9E265'],
    ['PLATAFORMA', PLATAFORMAS[canal][plataforma][1], '#FFF6F2'],
    ['FORMATO', FORMATOS[canal][formato][1], '#FF8AC4'],
    ['AÑO', String(anio), '#FFF6F2'],
    ['MES', String(mes + 1).padStart(2, '0'), '#FFF6F2'],
    ['DESCRIPCIÓN', codigo(descripcion, '-') || 'DESCRIPCION', descripcion.trim() ? '#C9E265' : 'rgba(255,246,242,.35)']
  ];
  const nombre = partes.map(([, v]) => v).join('_');
  const listo = !!cliente && !!codigo(descripcion);

  return (
    <div style={sx('display: flex; flex-direction: column; gap: 12px;')}>
      <div style={sx('padding: 20px 22px; border-radius: 20px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09); display: flex; flex-direction: column; gap: 16px;')}>
        <div style={sx('display: inline-flex; align-self: flex-start; gap: 4px; padding: 4px; background: #FFF6F2; border: 1px solid rgba(34,31,38,.1); border-radius: 12px;')}>
          {(['Orgánico', 'Pauta'] as Canal[]).map((c) => (
            <button key={c} type="button" onClick={() => elegirCanal(c)} style={sx(`border: 0; border-radius: 9px; padding: 8px 16px; font-size: 13px; cursor: pointer; font-family: Poppins, sans-serif; ${canal === c ? 'background: #221F26; color: #FFF6F2; font-weight: 500;' : 'background: transparent; color: #6E6873; font-weight: 400;'}`)}>{c}</button>
          ))}
        </div>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px;')}>
          <label style={sx(LABEL)}>CLIENTE
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} style={sx(CAMPO)}>
              {marcas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          </label>
          <label style={sx(LABEL)}>PLATAFORMA
            <select value={plataforma} onChange={(e) => setPlataforma(Number(e.target.value))} style={sx(CAMPO)}>
              {PLATAFORMAS[canal].map(([l], i) => <option key={l} value={i}>{l}</option>)}
            </select>
          </label>
          <label style={sx(LABEL)}>FORMATO
            <select value={formato} onChange={(e) => setFormato(Number(e.target.value))} style={sx(CAMPO)}>
              {FORMATOS[canal].map(([l], i) => <option key={l} value={i}>{l}</option>)}
            </select>
          </label>
          <label style={sx(LABEL)}>AÑO
            <select value={anio} onChange={(e) => setAnio(Number(e.target.value))} style={sx(CAMPO)}>
              {[hoy.getFullYear() - 1, hoy.getFullYear(), hoy.getFullYear() + 1].map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <label style={sx(LABEL)}>MES
            <select value={mes} onChange={(e) => setMes(Number(e.target.value))} style={sx(CAMPO)}>
              {MESES.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </label>
        </div>
        <label style={sx(LABEL)}>DESCRIPCIÓN
          <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={60} placeholder="Ej: promo navidad" style={sx(CAMPO)} />
        </label>
      </div>

      <div style={sx('padding: 24px 26px; border-radius: 22px; background: #221F26;')}>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; gap: 4px 6px;')}>
          {partes.map(([k, v, color], i) => (
            <span key={k} style={sx('display: flex; align-items: flex-end; gap: 6px;')}>
              <span style={sx('display: flex; flex-direction: column; gap: 8px; min-width: 0;')}>
                <span style={sx(`font-size: clamp(14px, 1.7vw, 20px); font-weight: 500; letter-spacing: .02em; color: ${color}; overflow-wrap: anywhere;`)}>{v}</span>
                <span style={sx('font-size: 9.5px; font-weight: 600; letter-spacing: .14em; color: rgba(255,246,242,.5);')}>{k}</span>
              </span>
              {i < partes.length - 1 && <span style={sx('font-size: clamp(14px, 1.7vw, 20px); color: rgba(255,246,242,.35); padding-bottom: 22px;')}>_</span>}
            </span>
          ))}
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 22px;')}>
          <HButton onClick={() => listo && copiar(nombre, 'nombre')} s={`padding: 12px 20px; border: 0; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 12px; font-weight: 600; letter-spacing: .1em; cursor: pointer;${listo ? '' : ' opacity: .45; cursor: default;'}`} h={listo ? 'background: #5B10E8; color: #FFF6F2;' : ''}>COPIAR NOMBRE</HButton>
          {copiado === 'nombre' && <span style={sx('font-size: 12.5px; font-weight: 500; color: #C9E265; animation: fade .2s ease;')}>✓ Nombre copiado</span>}
          {!listo && <span style={sx('font-size: 12.5px; color: rgba(255,246,242,.55);')}>Escribí una descripción para copiarlo.</span>}
        </div>
        <p style={sx('margin: 18px 0 0; font-size: 12.5px; line-height: 1.6; color: rgba(255,246,242,.6);')}>Mayúsculas, sin espacios ni tildes, partes separadas por guion bajo y palabras de la descripción por guion medio. La extensión (.png, .mp4) la pone el programa al exportar.</p>
      </div>
    </div>
  );
}
