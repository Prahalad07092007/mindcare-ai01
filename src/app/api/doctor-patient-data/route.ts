import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { sanitizeText } from '@/lib/security/sanitize';

// Allows patients to save/approve consultation summaries, and allows verified doctors
// to read ONLY explicitly consented patient summaries/moods/assessments.

export async function GET() {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  if (user.role === 'patient') {
    const [summaries, notes] = await Promise.all([
      client.from('consultation_summaries').select('*').eq('patient_id', user.id).order('created_at', { ascending: false }),
      client
        .from('doctor_notes')
        .select('*, doctor:doctors(display_name, specialty)')
        .eq('patient_id', user.id)
        .eq('shared_with_patient', true)
        .order('created_at', { ascending: false }),
    ]);
    return NextResponse.json({ summaries: summaries.data || [], doctorNotes: notes.data || [] });
  }

  if (user.role === 'doctor') {
    const { data: doc } = await client.from('doctors').select('id').eq('user_id', user.id).single();
    if (!doc) return NextResponse.json({ summaries: [], consentedMoods: [] });

    const { data: approvedSummaries } = await client
      .from('consultation_summaries')
      .select('*, patient:profiles!consultation_summaries_patient_id_fkey(full_name)')
      .eq('doctor_id', doc.id)
      .eq('patient_approved_to_share', true)
      .order('created_at', { ascending: false });

    // Only fetch moods for patients who both have an appointment with this doctor AND consented
    const { data: appts } = await client
      .from('appointments')
      .select('patient_id')
      .eq('doctor_id', doc.id)
      .in('status', ['confirmed', 'completed']);

    const patientIds = Array.from(new Set(((appts || []) as { patient_id: string }[]).map((a) => a.patient_id)));
    const consentedMoods: Record<string, unknown>[] = [];

    for (const pid of patientIds) {
      const { data: consent } = await client
        .from('user_consents')
        .select('share_mood_with_doctors')
        .eq('user_id', pid)
        .single();
      if (consent?.share_mood_with_doctors) {
        const { data: moods } = await client
          .from('mood_entries')
          .select('entry_date, mood_label, mood_score, stress_level, sleep_hours')
          .eq('user_id', pid)
          .order('entry_date', { ascending: false })
          .limit(7);
        if (moods?.length) {
          consentedMoods.push({ patientId: pid, moods });
        }
      }
    }

    return NextResponse.json({ summaries: approvedSummaries || [], consentedMoods });
  }

  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

const createSummarySchema = z.object({
  doctorId: z.string().uuid().optional(),
  concernsSummary: z.string().min(5).max(3000),
  questionsToAsk: z.array(z.string().max(300)).max(12).optional(),
  topicsToDiscuss: z.array(z.string().max(200)).max(12).optional(),
  patientApprovedToShare: z.boolean().default(false),
});

export async function POST(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createSummarySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data, error } = await client
    .from('consultation_summaries')
    .insert({
      patient_id: user.id,
      doctor_id: parsed.data.doctorId || null,
      concerns_summary: sanitizeText(parsed.data.concernsSummary, 3000),
      questions_to_ask: parsed.data.questionsToAsk || [],
      topics_to_discuss: parsed.data.topicsToDiscuss || [],
      patient_approved_to_share: parsed.data.patientApprovedToShare,
      approved_at: parsed.data.patientApprovedToShare ? new Date().toISOString() : null,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ summary: data }, { status: 201 });
}
