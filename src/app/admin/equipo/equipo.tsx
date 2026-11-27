'use client';

import { useState, useTransition } from 'react';
import { sx } from '@/components/ui';
import type { Perfil, Rol } from '@/lib/types';
import { borrarInvitacion, cambiarRol, invitar, quitarAcceso } from '../actions';
import { Aviso, Boton, BTN_MINI, Panel } from '../ui';

const ROLES: [Rol, string][] = [['editor', 'Editor · carga y edita contenido'], ['admin', 'Admin · además maneja el equipo']];

export function Equipo({ yo, perfiles, pendientes }: { yo: string; perfiles: Perfil[]; pendientes: { email: string; rol: Rol }[] }) {
  const [email, setEmail] = useState('');
  const [rol, setRol] = useState<Rol>('editor');
  const [msg, setMsg] = useState({ texto: '', tipo: 'ok' as 'ok' | 'error' });
  const [pendiente, start] = useTransition();
  const correr = (fn: () => Promise<{ error?: string }>, ok: string) => start(async () => {
    const r = await fn();
    setMsg(r.error ? { texto: r.error, tipo: 'error' } : { texto: ok, tipo: 'ok' });
  });

  return (
    <>
      <h1 style={sx('margin: 0; font-size: 40px; font-weight: 600; letter-spacing: -.03em;')}>Equipo</h1>
      <p style={sx('margin: 10px 0 0; font-size: 14.5px; line-height: 1.6; color: #6E6873; max-width: 66ch;')}>
        El hub lo puede ver cualquiera con el link, sin entrar. Acá elegís quién puede <strong>editarlo</strong>: invitá su email y avisale que entre a <strong>/login</strong> → “Me invitaron” para crear su contraseña.
      </p>

      <Panel titulo="INVITAR">
        <form onSubmit={(e) => { e.preventDefault(); correr(async () => { const r = await invitar(email, rol); if (!r.error) setEmail(''); return r; }, '✓ Invitación guardada. Ya puede crear su contraseña en /login.'); }} style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px;')}>
          <label style={sx('flex: 1 1 260px;')}>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="persona@email.com" /></label>
          <label style={sx('flex: 0 1 300px;')}>Rol
            <select value={rol} onChange={(e) => setRol(e.target.value as Rol)}>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <Boton type="submit" cargando={pendiente}>Invitar</Boton>
        </form>
        <div style={sx('margin-top: 12px;')}><Aviso texto={msg.texto} tipo={msg.tipo} /></div>
        <p style={sx('margin: 12px 0 0; font-size: 12.5px; color: #A8A2AE;')}>No se manda ningún mail: pasale el link del hub y que entre en “Acceso del equipo” → “Me invitaron”.</p>
      </Panel>

      <Panel titulo={`CON ACCESO · ${perfiles.length}`}>
        <div style={sx('display: flex; flex-direction: column; gap: 8px;')}>
          {perfiles.map((p) => (
            <div key={p.id} style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 10px 14px; border: 1px solid rgba(34,31,38,.09); border-radius: 14px;')}>
              <span style={sx('flex: 1 1 220px; min-width: 0; font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis;')}>{p.email}{p.id === yo && <span style={sx('font-weight: 400; color: #A8A2AE;')}> · vos</span>}</span>
              <select value={p.rol} disabled={p.id === yo || pendiente} onChange={(e) => correr(() => cambiarRol(p.id, e.target.value as Rol), `✓ ${p.email} ahora es ${e.target.value}`)} style={sx('width: auto;')}>
                {ROLES.map(([v]) => <option key={v} value={v}>{v}</option>)}
              </select>
              {p.id !== yo && (
                <button type="button" title="Quitar acceso" disabled={pendiente} onClick={() => { if (confirm(`¿Quitarle el acceso a ${p.email}?`)) correr(() => quitarAcceso(p.id, p.email), `✓ ${p.email} ya no tiene acceso`); }} style={sx(BTN_MINI)}>✕</button>
              )}
            </div>
          ))}
        </div>
      </Panel>

      {pendientes.length > 0 && (
        <Panel titulo={`INVITADOS QUE TODAVÍA NO ENTRARON · ${pendientes.length}`}>
          <div style={sx('display: flex; flex-direction: column; gap: 8px;')}>
            {pendientes.map((i) => (
              <div key={i.email} style={sx('display: flex; align-items: center; gap: 12px; padding: 10px 14px; border: 1px dashed rgba(34,31,38,.16); border-radius: 14px;')}>
                <span style={sx('flex: 1; min-width: 0; font-size: 14px; overflow: hidden; text-overflow: ellipsis;')}>{i.email}</span>
                <span style={sx('font-size: 12px; color: #A8A2AE;')}>{i.rol}</span>
                <button type="button" title="Cancelar invitación" disabled={pendiente} onClick={() => correr(() => borrarInvitacion(i.email), '✓ Invitación cancelada')} style={sx(BTN_MINI)}>✕</button>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </>
  );
}
