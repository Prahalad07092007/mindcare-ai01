import { NextResponse } from 'next/server';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const status = getIntegrationStatus();
  if (!status.supabase.configured) {
    return NextResponse.json({
      configured: false,
      doctors: [],
      message:
        'Connect Supabase (.env.local) to browse live verified doctors. MindCare never fabricates doctor credentials.',
    });
  }

  const { searchParams } = new URL(req.url);
  const specialty = searchParams.get('specialty')?.trim();
  const city = searchParams.get('city')?.trim();
  const language = searchParams.get('language')?.trim();
  const consultationType = searchParams.get('consultationType')?.trim();
  const q = searchParams.get('q')?.trim();
  const mine = searchParams.get('mine') === 'true';

  const user = await getSessionUser();
  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user?.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  let query = client
    .from('doctors')
    .select('id, user_id, display_name, photo_url, qualifications, specialty, experience_years, languages, consultation_types, consultation_fee, currency, city, state, clinic_address, bio, verification_status, is_sample, created_at');

  if (mine && user) {
    query = query.eq('user_id', user.id);
  } else {
    query = query.eq('verification_status', 'verified');
  }

  if (specialty && specialty !== 'all') {
    query = query.ilike('specialty', `%${specialty}%`);
  }
  if (city) {
    query = query.ilike('city', `%${city}%`);
  }
  if (language) {
    query = query.contains('languages', [language]);
  }
  if (consultationType && consultationType !== 'all') {
    query = query.contains('consultation_types', [consultationType]);
  }
  if (q) {
    query = query.or(`display_name.ilike.%${q}%,specialty.ilike.%${q}%,city.ilike.%${q}%`);
  }

  const { data: doctors, error } = await query.order('created_at', { ascending: false });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ configured: true, doctors: doctors || [] });
}
