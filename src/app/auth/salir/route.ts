import { NextResponse, type NextRequest } from 'next/server';
import { origenPublico } from '@/lib/origen';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(`${origenPublico(request)}/login`, { status: 303 });
}
