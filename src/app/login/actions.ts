'use server';

import { clienteServicio } from '@/lib/supabase/servicio';

/** Crea la cuenta del panel ya confirmada, sin mandar mails. Solo para emails habilitados. */
export async function crearCuenta(email: string, clave: string): Promise<{ error?: string }> {
  const correo = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return { error: 'El email no es válido.' };
  if (clave.length < 8) return { error: 'La contraseña tiene que tener al menos 8 caracteres.' };
  const admin = clienteServicio();
  if (!admin) return { error: 'Falta configurar el servidor (SUPABASE_SERVICE_ROLE_KEY).' };
  const { data: permitido } = await admin.rpc('puede_ingresar', { correo });
  if (!permitido) return { error: 'Ese email no está invitado. Pedile a un admin que te sume desde Administrar → Equipo.' };
  const { error } = await admin.auth.admin.createUser({ email: correo, password: clave, email_confirm: true });
  if (error) {
    if (/registered|exists/i.test(error.message)) return { error: 'Ese email ya tiene cuenta. Entrá con “Ya tengo cuenta”.' };
    return { error: error.message };
  }
  return {};
}
