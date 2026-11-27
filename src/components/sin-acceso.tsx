import Link from 'next/link';
import { sx } from './sx';

export function SinAcceso({ email }: { email: string }) {
  return (
    <main style={sx('min-height: 100vh; display: grid; place-items: center; padding: 24px; text-align: center;')}>
      <div style={sx('max-width: 420px;')}>
        <p style={sx('margin: 0 0 18px; font-size: 10.5px; font-weight: 600; letter-spacing: .22em; color: #A8A2AE;')}>LADER DESIGN HUB</p>
        <h1 style={sx('margin: 0; font-size: 30px; font-weight: 600; letter-spacing: -.03em;')}>Todavía no tenés acceso</h1>
        <p style={sx('margin: 16px 0 28px; font-size: 15px; line-height: 1.6; color: #6E6873;')}>
          Entraste como <strong>{email}</strong>. Para editar el hub, pedile a un admin que te invite desde Administrar → Equipo.
        </p>
        <Link href="/" style={sx('display: inline-block; margin-right: 10px; padding: 12px 22px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13px; font-weight: 500;')}>Ir al hub</Link>
        <form action="/auth/salir" method="post" style={sx('display: inline-block;')}>
          <button type="submit" style={sx('padding: 12px 22px; border: 1px solid rgba(34,31,38,.14); border-radius: 100px; background: transparent; font-size: 13px; font-weight: 500; cursor: pointer;')}>Salir</button>
        </form>
      </div>
    </main>
  );
}
