import type { NextRequest } from 'next/server';

/** Origen tal como lo ve el navegador (detrás de Vercel o en local). */
export function origenPublico(request: NextRequest) {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '');
  return host ? `${proto}://${host}` : request.nextUrl.origin;
}
