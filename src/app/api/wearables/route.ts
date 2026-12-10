import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';

const wearableSchema = z.object({
  provider: z.enum(['google_fit', 'apple_health_export', 'fitbit', 'manual_csv']),
  sleepHours: z.coerce.number().min(0).max(24),
  steps: z.coerce.number().int().min(0).max(200000),
  activeMinutes: z.coerce.number().int().min(0).max(1440),
});

export async function GET() {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data } = await client
    .from('wearable_connections')
    .select('*')
    .eq('user_id', user.id)
    .order('synced_at', { ascending: false });

  return NextResponse.json({ connections: data || [] });
}

export async function POST(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = wearableSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid wearable data' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data: consent } = await client
    .from('user_consents')
    .select('wearable_data_consent')
    .eq('user_id', user.id)
    .single();

  if (!consent?.wearable_data_consent) {
    return NextResponse.json(
      { error: 'Please enable Wearable Wellness Consent in Privacy & Consent Settings before syncing.' },
      { status: 403 }
    );
  }

  const { data, error } = await client
    .from('wearable_connections')
    .insert({
      user_id: user.id,
      provider: parsed.data.provider,
      status: 'connected',
      latest_sleep_hours: parsed.data.sleepHours,
      latest_steps: parsed.data.steps,
      latest_active_minutes: parsed.data.activeMinutes,
      synced_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ connection: data }, { status: 201 });
}
