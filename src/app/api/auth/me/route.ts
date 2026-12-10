import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getIntegrationStatus();
  if (!status.supabase.configured) {
    return NextResponse.json({ user: null, configured: false });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, configured: true });
  }

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  let consents = null;
  if (client) {
    const { data } = await client.from('user_consents').select('*').eq('user_id', user.id).single();
    consents = data;
  }

  return NextResponse.json({
    configured: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      preferredLanguage: user.preferredLanguage,
      phone: user.phone,
      city: user.city,
      state: user.state,
    },
    consents,
  });
}
