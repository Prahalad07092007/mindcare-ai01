import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { recordAuditLog, setAuthCookies, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many login attempts. Please wait a minute.' }, { status: 429 });
  }

  const status = getIntegrationStatus();
  if (!status.supabase.configured) {
    return supabaseNotConfiguredResponse();
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Valid email and password are required.' }, { status: 400 });
  }

  const supabase = getSupabaseAnonServerClient();
  if (!supabase) return supabaseNotConfiguredResponse();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.trim().toLowerCase(),
    password: parsed.data.password,
  });

  if (error || !data.session || !data.user) {
    return NextResponse.json({ error: error?.message || 'Invalid credentials' }, { status: 401 });
  }

  const reader = getSupabaseServiceClient() || supabase;
  const { data: profile } = await reader
    .from('profiles')
    .select('id, email, full_name, role, preferred_language, is_active')
    .eq('id', data.user.id)
    .single();

  if (profile && profile.is_active === false) {
    return NextResponse.json({ error: 'This account has been deactivated.' }, { status: 403 });
  }

  await recordAuditLog({
    actorId: data.user.id,
    actorRole: profile?.role || 'patient',
    action: 'user_login',
    resourceType: 'auth',
    resourceId: data.user.id,
    ipAddress: ip,
  });

  const res = NextResponse.json({
    user: {
      id: data.user.id,
      email: profile?.email || data.user.email,
      fullName: profile?.full_name || 'MindCare User',
      role: profile?.role || 'patient',
      preferredLanguage: profile?.preferred_language || 'en',
    },
  });

  setAuthCookies(res, data.session.access_token, data.session.refresh_token);
  return res;
}
