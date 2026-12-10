import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getSessionUser, recordAuditLog, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getIntegrationStatus } from '@/lib/env';
import { isValidUuid, sanitizeText } from '@/lib/security/sanitize';

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }
  if (!isValidUuid(params.id)) {
    return NextResponse.json({ error: 'Invalid doctor ID' }, { status: 400 });
  }

  const user = await getSessionUser();
  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user?.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data: doctor, error } = await client
    .from('doctors')
    .select('id, user_id, display_name, photo_url, qualifications, specialty, experience_years, languages, consultation_types, consultation_fee, currency, city, state, clinic_address, bio, verification_status, is_sample')
    .eq('id', params.id)
    .single();

  if (error || !doctor) {
    return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
  }

  const isOwnerOrAdmin = user && (user.id === doctor.user_id || user.role === 'admin');
  if (doctor.verification_status !== 'verified' && !isOwnerOrAdmin) {
    return NextResponse.json({ error: 'Doctor profile is pending verification' }, { status: 403 });
  }

  const { data: slots } = await client
    .from('appointment_slots')
    .select('*')
    .eq('doctor_id', doctor.id)
    .eq('is_available', true)
    .gt('slot_start', new Date().toISOString())
    .order('slot_start', { ascending: true })
    .limit(40);

  return NextResponse.json({ doctor, slots: slots || [] });
}

const doctorUpdateSchema = z.object({
  bio: z.string().max(1500).optional(),
  clinicAddress: z.string().max(300).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  consultationFee: z.coerce.number().int().min(0).max(50000).optional(),
  consultationTypes: z.array(z.enum(['video', 'audio', 'in_person'])).optional(),
  languages: z.array(z.string()).optional(),
  newSlot: z
    .object({
      slotStart: z.string(),
      slotEnd: z.string(),
      consultationType: z.enum(['video', 'audio', 'in_person']),
      timezone: z.string().default('Asia/Kolkata'),
    })
    .optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!isValidUuid(params.id)) return NextResponse.json({ error: 'Invalid doctor ID' }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = doctorUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
  }

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data: doctor } = await client.from('doctors').select('id, user_id').eq('id', params.id).single();
  if (!doctor || (doctor.user_id !== user.id && user.role !== 'admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.bio !== undefined) updates.bio = sanitizeText(parsed.data.bio, 1500);
  if (parsed.data.clinicAddress !== undefined) updates.clinic_address = sanitizeText(parsed.data.clinicAddress, 300);
  if (parsed.data.city !== undefined) updates.city = sanitizeText(parsed.data.city, 80);
  if (parsed.data.state !== undefined) updates.state = sanitizeText(parsed.data.state, 80);
  if (parsed.data.consultationFee !== undefined) updates.consultation_fee = parsed.data.consultationFee;
  if (parsed.data.consultationTypes !== undefined) updates.consultation_types = parsed.data.consultationTypes;
  if (parsed.data.languages !== undefined) updates.languages = parsed.data.languages;

  if (Object.keys(updates).length > 0) {
    const { error: updErr } = await client.from('doctors').update(updates).eq('id', params.id);
    if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  if (parsed.data.newSlot) {
    const start = new Date(parsed.data.newSlot.slotStart);
    const end = new Date(parsed.data.newSlot.slotEnd);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      return NextResponse.json({ error: 'Slot end time must be after start time' }, { status: 400 });
    }
    const { error: slotErr } = await client.from('appointment_slots').insert({
      doctor_id: params.id,
      slot_start: start.toISOString(),
      slot_end: end.toISOString(),
      consultation_type: parsed.data.newSlot.consultationType,
      timezone: parsed.data.newSlot.timezone,
      is_available: true,
    });
    if (slotErr) return NextResponse.json({ error: slotErr.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: 'doctor_profile_or_slot_updated',
    resourceType: 'doctors',
    resourceId: params.id,
  });

  return NextResponse.json({ ok: true });
}
