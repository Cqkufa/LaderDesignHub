'use client';

import { useState } from 'react';
import { Bloque, Encabezado, HA, HButton, HLink, sx, TAB, TAB_ON, useCopiar } from '@/components/ui';

// Guía armada a partir de la ayuda oficial de Claude (diciembre 2026). Los nombres
// de botones van tal cual aparecen en Claude, que hoy los muestra en inglés.

interface Paso { t: string; d: string; prompt?: string; ui?: string[] }

const JUNTAR: [string, string][] = [
  ['Manual de marca', 'El PDF o la presentación de identidad del cliente.'],
  ['Logos', 'Versiones principal, secundaria y en positivo/negativo.'],
  ['Paleta', 'Los códigos de color (HEX) con su uso: principal, secundarios, fondos.'],
  ['Tipografías', 'Los nombres de las fuentes y, si se puede, los archivos.'],
  ['Piezas reales', 'Posteos, carruseles, landings o decks ya aprobados. Enseñan más que las especificaciones.'],
  ['Figma o código', 'Opcional: el archivo de Figma o el repositorio si el cliente ya tiene componentes.']
];

const EN_CLAUDE: Paso[] = [
  { t: 'Revisá que esté activado', d: 'En Claude, andá a Settings → Capabilities y tocá Manage al lado de “Design systems”. Si no aparece ahí, buscalo en Settings → Design systems.', ui: ['Settings', 'Capabilities', 'Design systems'] },
  { t: 'Abrí una conversación nueva y subí el material', d: 'Arrastrá los archivos que juntaste (manual, logos, piezas, fuentes). También podés pasarle un archivo de Figma o una app conectada, como Drive.' },
  {
    t: 'Pedile que arme el sistema de diseño',
    d: 'Claude analiza el material y extrae colores, tipografía, componentes y reglas de diseño. Copiá este pedido y completá el nombre del cliente:',
    prompt: 'Armá un sistema de diseño para [CLIENTE] a partir de estos archivos. Incluí la paleta con sus usos, la tipografía (familias, tamaños y pesos), los logos, los componentes principales (botones, tarjetas, encabezados) y las reglas de espaciado y grilla. Usá los mismos nombres de colores y tipografías que el manual.'
  },
  { t: 'Revisá lo que generó', d: 'Chequeá que la paleta, las tipografías, los componentes y los espaciados coincidan con el manual. Si algo no está bien, pedíselo a Claude en el mismo chat o subí más piezas de ejemplo.' },
  {
    t: 'Probalo con una pieza de prueba',
    d: 'Antes de publicarlo, pedile algo real y compará el resultado con la marca:',
    prompt: 'Usando el sistema de diseño de [CLIENTE], armá un posteo de Instagram 4:5 anunciando [TEMA].'
  },
  { t: 'Publicalo', d: 'Cuando esté bien, activá el interruptor “Published”. Desde ese momento, los diseños nuevos del equipo usan este sistema en lugar del genérico.', ui: ['Published'] },
  { t: 'Usalo en el día a día', d: 'Para diseñar, en la caja de mensaje elegí Output → Design, o entrá a la pestaña Artifacts y elegí la plantilla Design. Nombrá los componentes en el pedido, por ejemplo: “usá el botón principal”.', ui: ['Output', 'Design', 'Artifacts'] }
];

const EN_CODE: Paso[] = [
  { t: 'Cuándo conviene', d: 'Si el cliente ya tiene su sistema en código (componentes de React, un repositorio en GitHub) o el proyecto es muy grande. Claude Code lee los colores, tipografías y componentes directo del código.' },
  { t: 'Abrí Claude Code en el proyecto', d: 'En la terminal, en la app de escritorio o en claude.ai/code, con el repositorio del cliente abierto.' },
  { t: 'Corré /design-sync', d: 'Escribí el comando y seguí lo que te pide. Sirve para traer uno o varios sistemas desde un repositorio de GitHub, archivos de diseño, archivos sueltos o el código local.', prompt: '/design-sync' },
  { t: 'Revisalo y publicalo', d: 'El sistema queda disponible en Claude. Revisalo y publicalo igual que en los pasos 4 a 6 de la otra pestaña.' }
];

const MUDAR: Paso[] = [
  { t: 'Antes del 14 de diciembre de 2026', d: 'Claude Design como sitio aparte (claude.ai/design) cierra ese día. Los sistemas que estén ahí hay que pasarlos a Claude antes.' },
  { t: 'Abrí la pestaña Design', d: 'En Claude, abajo de todo en la barra lateral, entrá a la pestaña “Design”.', ui: ['Design'] },
  { t: 'Tocá “Move team design systems”', d: 'Está en el aviso de arriba. Cada sistema pasa a ser un artifact que Claude puede usar en cualquier conversación y en Claude Code.', ui: ['Move team design systems'] },
  { t: 'Ordenalo', d: 'Cada sistema mudado muestra el botón “Let Claude clean it up”, que ordena su guía, colores y componentes.', ui: ['Let Claude clean it up'] },
  { t: 'Abrilo de vez en cuando', d: 'Si la organización tiene un período de retención para artifacts, un sistema que nadie abre durante ese tiempo se puede borrar. Usar un diseño que lo aplica no cuenta como abrirlo.' }
];

const TIPS = [
  'Subí piezas reales terminadas, no solo la paleta: una landing o un carrusel aprobado le enseña más que una lista de colores.',
  'El resultado es tan bueno como el material: si el manual está incompleto, el sistema también.',
  'Se pueden tener varios sistemas, uno por cliente.',
  'Todavía no hay historial de versiones: antes de cambios grandes, guardá una copia del material.',
  'Está en beta en los planes Pro, Max, Ultra, Team y Enterprise. En Enterprise lo activa un admin en Organization settings → Artifacts.'
];

const FUENTES: [string, string][] = [
  ['Configurar tu sistema de diseño', 'https://support.claude.com/es/articles/14604397'],
  ['Primeros pasos con Claude Design', 'https://support.claude.com/es/articles/14604416'],
  ['Guía para admins (Team y Enterprise)', 'https://support.claude.com/es/articles/14604406']
];

export default function SistemasDeDiseno() {
  const [tab, setTab] = useState('claude');
  const pasos = tab === 'claude' ? EN_CLAUDE : tab === 'code' ? EN_CODE : MUDAR;
  return (
    <section className="sec sec-top" style={sx('padding: 72px 56px 0; max-width: 1060px;')}>
      <Encabezado titulo="Sistemas de diseño" bajada="Cómo cargar los colores, tipografías y componentes de un cliente en Claude para que todo lo que diseñe salga con su marca." ancho={58} />

      <div style={sx('display: flex; gap: 14px; align-items: flex-start; margin-top: 30px; padding: 18px 22px; border-radius: 18px; background: rgba(229,30,155,.06); border: 1px solid rgba(229,30,155,.2);')}>
        <span style={sx('font-size: 15px; color: #E51E9B;')}>!</span>
        <p style={sx('margin: 0; font-size: 14px; line-height: 1.6; color: #221F26;')}>
          <strong>Claude Design como sitio aparte (claude.ai/design) cierra el 14 de diciembre de 2026.</strong> Desde ahí, los sistemas de diseño se cargan y se usan dentro de Claude. Si tenés sistemas en Claude Design, pasalos antes con la pestaña <em>“Pasar desde Claude Design”</em>.
        </p>
      </div>

      <div style={sx('margin-top: 48px;')}>
        <Bloque titulo="ANTES DE EMPEZAR: QUÉ JUNTAR" dato="Con una sola fuente alcanza; cuanto más, mejor" />
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px;')}>
          {JUNTAR.map(([t, d]) => (
            <div key={t} style={sx('display: flex; flex-direction: column; gap: 6px; padding: 16px 18px; border-radius: 16px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09);')}>
              <span style={sx('font-size: 14.5px; font-weight: 500;')}>{t}</span>
              <span style={sx('font-size: 12.5px; line-height: 1.5; color: #6E6873;')}>{d}</span>
            </div>
          ))}
        </div>
        <p style={sx('margin: 14px 4px 0; font-size: 12.5px; color: #6E6873;')}>
          Los manuales y carpetas de identidad de cada cliente están en <HLink href="/clientes" s="font-weight: 500; color: #5B10E8;" h="color: #E51E9B;">Clientes →</HLink>
        </p>
      </div>

      <div className="sticky-tabs" style={sx('position: sticky; top: 0; z-index: 5; display: flex; gap: 4px; margin: 52px 0 0; padding: 10px 0; background: #FFF6F2; border-bottom: 1px solid rgba(34,31,38,.1); overflow-x: auto;')}>
        {[['claude', 'En Claude (chat)'], ['code', 'En Claude Code'], ['mudar', 'Pasar desde Claude Design']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} style={sx(tab === id ? TAB_ON : TAB)}>{label}</button>
        ))}
      </div>

      <div key={tab} style={sx('margin-top: 26px; display: flex; flex-direction: column; gap: 12px; animation: up .25s ease;')}>
        {pasos.map((p, i) => <PasoCard key={p.t} n={i + 1} p={p} />)}
      </div>

      <div style={sx('margin-top: 52px;')}>
        <Bloque titulo="TIPS" />
        <ul style={sx('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px;')}>
          {TIPS.map((t) => <li key={t} style={sx('display: flex; gap: 10px; font-size: 14px; line-height: 1.55; color: #6E6873;')}><span style={sx('color: #5B10E8;')}>—</span><span>{t}</span></li>)}
        </ul>
      </div>

      <p style={sx('margin: 40px 0 0; font-size: 12px; line-height: 1.7; color: #A8A2AE;')}>
        Basado en la ayuda oficial de Claude (diciembre 2026). Los botones pueden cambiar de lugar con las actualizaciones:{' '}
        {FUENTES.map(([t, u], i) => (
          <span key={u}>{i > 0 && ' · '}<HA href={u} s="color: #6E6873; text-decoration: underline;" h="color: #5B10E8;">{t}</HA></span>
        ))}
      </p>
    </section>
  );
}

function PasoCard({ n, p }: { n: number; p: Paso }) {
  const { copiado, copiar } = useCopiar();
  return (
    <div style={sx('display: flex; gap: 22px; padding: 22px 26px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.09); border-radius: 20px;')}>
      <span style={sx('flex: 0 0 auto; font-size: 11px; font-weight: 600; letter-spacing: .14em; color: #5B10E8; padding-top: 3px;')}>PASO {String(n).padStart(2, '0')}</span>
      <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px;')}>
        <span style={sx('font-size: 16.5px; font-weight: 500; letter-spacing: -.012em;')}>{p.t}</span>
        <span style={sx('font-size: 14px; line-height: 1.6; color: #6E6873;')}>{p.d}</span>
        {p.ui && (
          <span style={sx('display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px;')}>
            {p.ui.map((u) => <span key={u} style={sx('font-size: 11.5px; font-weight: 500; color: #221F26; background: #FFF6F2; border: 1px solid rgba(34,31,38,.12); border-radius: 7px; padding: 3px 8px; font-family: ui-monospace, monospace;')}>{u}</span>)}
          </span>
        )}
        {p.prompt && (
          <div style={sx('margin-top: 6px; padding: 18px 20px; border-radius: 16px; background: #221F26; color: #FFF6F2;')}>
            <p style={sx('margin: 0; font-size: 13.5px; line-height: 1.65; font-weight: 300; white-space: pre-wrap;')}>{p.prompt}</p>
            <div style={sx('display: flex; align-items: center; gap: 12px; margin-top: 14px;')}>
              <HButton onClick={() => copiar(p.prompt!, 'p')} s="padding: 9px 16px; border: 0; border-radius: 100px; background: #FFF6F2; color: #221F26; font-size: 11px; font-weight: 600; letter-spacing: .1em; cursor: pointer;" h="background: #5B10E8; color: #FFF6F2;">COPIAR</HButton>
              {copiado === 'p' && <span style={sx('font-size: 12px; font-weight: 500; color: #C9E265; animation: fade .2s ease;')}>✓ Copiado</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
