'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { HButton, HLink, sx } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { crearCuenta } from './actions';

/** Ingreso al panel de administración con email y contraseña (sin mails de por medio). */
export function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get('next') || '/admin';
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar');
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setCargando(true);
    const supabase = createClient();
    const correo = email.trim().toLowerCase();
    if (modo === 'crear') {
      const r = await crearCuenta(correo, clave);
      if (r.error) {
        setCargando(false);
        return setError(r.error);
      }
    }
    const { error } = await supabase.auth.signInWithPassword({ email: correo, password: clave });
    setCargando(false);
    if (error) return setError('Email o contraseña incorrectos.');
    router.replace(next);
    router.refresh();
  }

  const INPUT = 'width: 100%; padding: 16px 18px; border: 1px solid rgba(34,31,38,.12); border-radius: 14px; background: #FFFFFF; font-size: 15px; color: #221F26; outline: none;';
  const BOTON = 'width: 100%; padding: 15px 22px; border: 0; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 14px; font-weight: 500; cursor: pointer;';
  const PEST = (on: boolean) => `flex: 1; border: 0; border-radius: 10px; padding: 9px 12px; font-size: 13px; cursor: pointer; ${on ? 'background: #221F26; color: #FFF6F2; font-weight: 500;' : 'background: transparent; color: #6E6873;'}`;

  return (
    <main style={sx('position: relative; overflow: hidden; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #FFF6F2;')}>
      <div style={sx('position: absolute; inset: 0; pointer-events: none; background-repeat: no-repeat; background-image: radial-gradient(40% 36% at 14% 14%, rgba(229,30,155,.16), rgba(229,30,155,0) 70%), radial-gradient(40% 36% at 88% 30%, rgba(122,43,255,.16), rgba(122,43,255,0) 70%), radial-gradient(40% 34% at 46% 92%, rgba(201,226,101,.24), rgba(201,226,101,0) 70%); animation: drift 34s ease-in-out infinite;')} />
      <div style={sx('position: relative; width: 100%; max-width: 400px; text-align: center;')}>
        <p style={sx('margin: 0 0 22px; font-size: 10.5px; font-weight: 600; letter-spacing: .22em; color: #A8A2AE;')}>LADER DESIGN HUB · ADMINISTRAR</p>
        <h1 style={sx('margin: 0; font-size: clamp(30px, 5vw, 40px); line-height: 1; font-weight: 600; letter-spacing: -.04em;')}>Acceso del equipo</h1>
        <p style={sx('margin: 14px 0 0; font-size: 14px; line-height: 1.55; color: #6E6873;')}>Para cargar y editar contenido. Para ver el hub no hace falta entrar.</p>

        <div style={sx('display: flex; gap: 4px; margin-top: 30px; padding: 4px; background: #FFFFFF; border: 1px solid rgba(34,31,38,.1); border-radius: 14px;')}>
          <button type="button" onClick={() => { setModo('entrar'); setError(''); }} style={sx(PEST(modo === 'entrar'))}>Ya tengo cuenta</button>
          <button type="button" onClick={() => { setModo('crear'); setError(''); }} style={sx(PEST(modo === 'crear'))}>Me invitaron</button>
        </div>

        <form onSubmit={enviar} style={sx('display: flex; flex-direction: column; gap: 12px; margin-top: 14px;')}>
          <input type="email" required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" style={sx(INPUT)} />
          <input type="password" required autoComplete={modo === 'crear' ? 'new-password' : 'current-password'} value={clave} onChange={(e) => setClave(e.target.value)} placeholder={modo === 'crear' ? 'Elegí una contraseña (mín. 8)' : 'Contraseña'} style={sx(INPUT)} />
          <HButton type="submit" s={BOTON + (cargando ? ' opacity: .6;' : '')} h="background: #E51E9B;">{cargando ? 'Entrando…' : modo === 'crear' ? 'Crear contraseña y entrar' : 'Entrar'}</HButton>
        </form>
        {error && <p style={sx('margin: 16px 0 0; font-size: 13px; line-height: 1.5; color: #E51E9B;')}>{error}</p>}
        <div style={sx('margin-top: 26px;')}>
          <HLink href="/" s="font-size: 12.5px; font-weight: 500; color: #A8A2AE;" h="color: #5B10E8;">← Volver al hub</HLink>
        </div>
      </div>
    </main>
  );
}
