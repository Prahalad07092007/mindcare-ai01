import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { sanitizeText } from '@/lib/security/sanitize';

const actionSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('contact'),
    name: z.string().min(2).max(100),
    relationship: z.string().min(2).max(60),
    phone: z.string().min(5).max(24),
    email: z.string().email().optional().or(z.literal('')),
  }),
  z.object({
    kind: z.literal('save_doctor'),
    doctorId: z.string().uuid(),
  }),
  z.object({
    kind: z.literal('save_hospital'),
    name: z.string().min(2).max(160),
    address: z.string().max(300).optional(),
    phone: z.string().max(30).nullable().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
  }),
]);

export async function GET() {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const [contacts, savedDoctors, savedHospitals] = await Promise.all([
    client.from('trusted_contacts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    client
      .from('saved_doctors')
      .select('id, doctor_id, doctor:doctors(id, display_name, specialty, city, qualifications)')
      .eq('user_id', user.id),
    client.from('saved_hospitals').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    contacts: contacts.data || [],
    savedDoctors: savedDoctors.data || [],
    savedHospitals: savedHospitals.data || [],
  });
}

export async function POST(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  if (parsed.data.kind === 'contact') {
    const { data, error } = await client
      .from('trusted_contacts')
      .insert({
        user_id: user.id,
        name: sanitizeText(parsed.data.name, 100),
        relationship: sanitizeText(parsed.data.relationship, 60),
        phone: sanitizeText(parsed.data.phone, 24),
        email: parsed.data.email || null,
      })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ contact: data }, { status: 201 });
  }

  if (parsed.data.kind === 'save_doctor') {
    const { data, error } = await client
      .from('saved_doctors')
      .upsert({ user_id: user.id, doctor_id: parsed.data.doctorId }, { onConflict: 'user_id,doctor_id' })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ savedDoctor: data }, { status: 201 });
  }

  const { data, error } = await client
    .from('saved_hospitals')
    .insert({
      user_id: user.id,
      external_name: sanitizeText(parsed.data.name, 160),
      external_address: parsed.data.address ? sanitizeText(parsed.data.address, 300) : null,
      external_phone: parsed.data.phone || null,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
    })
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ savedHospital: data }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get('kind');
  const id = searchParams.get('id');
  if (!kind || !id) return NextResponse.json({ error: 'kind and id required' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const table =
    kind === 'contact'
      ? 'trusted_contacts'
      : kind === 'save_doctor'
      ? 'saved_doctors'
      : 'saved_hospitals';

  const { error } = await client.from(table).delete().eq('id', id).eq('user_id', user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
