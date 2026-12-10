import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAnonServerClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`forgot:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Please wait before requesting another reset.' }, { status: 429 });
  }

  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
  }

  const supabase = getSupabaseAnonServerClient();
  if (!supabase) return supabaseNotConfiguredResponse();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email.trim().toLowerCase(), {
    redirectTo: `${appUrl}/auth/login`,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    message: 'If an account exists for this email, a password reset link has been sent.',
  });
}
