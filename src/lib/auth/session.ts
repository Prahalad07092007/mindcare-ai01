import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';

export type UserRole = 'patient' | 'doctor' | 'admin';

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  preferredLanguage: 'en' | 'kn' | 'hi';
  phone?: string | null;
  city?: string | null;
  state?: string | null;
  accessToken: string;
}

export const ACCESS_TOKEN_COOKIE = 'mc_access_token';
export const REFRESH_TOKEN_COOKIE = 'mc_refresh_token';

export async function getSessionUser(): Promise<SessionUser | null> {
  const status = getIntegrationStatus();
  if (!status.supabase.configured) return null;

  const cookieStore = cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) return null;

  const supabase = getSupabaseAnonServerClient(accessToken);
  if (!supabase) return null;

  const { data: userData, error: userErr } = await supabase.auth.getUser(accessToken);
  if (userErr || !userData.user) return null;

  const reader = getSupabaseServiceClient() || supabase;
  const { data: profile } = await reader
    .from('profiles')
    .select('id, email, full_name, role, preferred_language, phone, city, state, is_active')
    .eq('id', userData.user.id)
    .single();

  if (profile && profile.is_active === false) return null;

  return {
    id: userData.user.id,
    email: profile?.email || userData.user.email || '',
    fullName: profile?.full_name || (userData.user.user_metadata?.full_name as string) || 'MindCare User',
    role: (profile?.role as UserRole) || 'patient',
    preferredLanguage: (profile?.preferred_language as 'en' | 'kn' | 'hi') || 'en',
    phone: profile?.phone || null,
    city: profile?.city || null,
    state: profile?.state || null,
    accessToken,
  };
}

export function setAuthCookies(res: NextResponse, accessToken: string, refreshToken?: string) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  if (refreshToken) {
    res.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_TOKEN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  res.cookies.set(REFRESH_TOKEN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}

export function supabaseNotConfiguredResponse() {
  const status = getIntegrationStatus();
  return NextResponse.json(
    {
      error: 'Database & authentication service is not configured.',
      configured: false,
      missingEnv: status.supabase.missingVars,
      setupInstructions:
        'Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.local and run the SQL migrations in supabase/migrations/.',
    },
    { status: 503 }
  );
}

export async function recordAuditLog(params: {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    const admin = getSupabaseServiceClient();
    if (!admin) return;
    await admin.from('audit_logs').insert({
      actor_id: params.actorId || null,
      actor_role: params.actorRole || null,
      action: params.action,
      resource_type: params.resourceType,
      resource_id: params.resourceId || null,
      metadata: params.metadata || {},
      ip_address: params.ipAddress || null,
    });
  } catch {
    // Non-blocking audit logger
  }
}
