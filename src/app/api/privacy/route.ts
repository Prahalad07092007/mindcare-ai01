import { NextResponse } from 'next/server';
import { z } from 'zod';
import { clearAuthCookies, getSessionUser, recordAuditLog, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { sanitizeText } from '@/lib/security/sanitize';

const consentSchema = z.object({
  share_mood_with_doctors: z.boolean().optional(),
  share_assessment_with_doctors: z.boolean().optional(),
  allow_ai_mood_observations: z.boolean().optional(),
  allow_ai_journal_summary: z.boolean().optional(),
  allow_wellness_change_alerts: z.boolean().optional(),
  allow_sms_reminders: z.boolean().optional(),
  allow_email_reminders: z.boolean().optional(),
  wearable_data_consent: z.boolean().optional(),
  profileUpdate: z
    .object({
      fullName: z.string().min(2).max(120).optional(),
      phone: z.string().max(24).nullable().optional(),
      city: z.string().max(80).nullable().optional(),
      state: z.string().max(80).nullable().optional(),
      preferredLanguage: z.enum(['en', 'kn', 'hi']).optional(),
    })
    .optional(),
});

export async function GET(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const exportAll = searchParams.get('export') === 'true';

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data: consents } = await client
    .from('user_consents')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (exportAll) {
    const [profile, moods, journals, assessments, goals, appointments, contacts] = await Promise.all([
      client.from('profiles').select('id, email, full_name, phone, role, preferred_language, city, state, created_at').eq('id', user.id).single(),
      client.from('mood_entries').select('*').eq('user_id', user.id),
      client.from('journal_entries').select('*').eq('user_id', user.id),
      client.from('wellness_assessments').select('*').eq('user_id', user.id),
      client.from('wellness_goals').select('*').eq('user_id', user.id),
      client.from('appointments').select('*').eq('patient_id', user.id),
      client.from('trusted_contacts').select('*').eq('user_id', user.id),
    ]);

    return new NextResponse(
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          profile: profile.data,
          consents,
          moods: moods.data || [],
          journals: journals.data || [],
          assessments: assessments.data || [],
          goals: goals.data || [],
          appointments: appointments.data || [],
          trustedContacts: contacts.data || [],
        },
        null,
        2
      ),
      {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="mindcare-personal-data-export.json"',
        },
      }
    );
  }

  return NextResponse.json({ consents });
}

export async function PATCH(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid settings' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { profileUpdate, ...consentFields } = parsed.data;

  if (Object.keys(consentFields).length > 0) {
    await client.from('user_consents').upsert({
      user_id: user.id,
      ...consentFields,
    });
  }

  if (profileUpdate) {
    const pUpd: Record<string, unknown> = {};
    if (profileUpdate.fullName !== undefined) pUpd.full_name = sanitizeText(profileUpdate.fullName, 120);
    if (profileUpdate.phone !== undefined) pUpd.phone = profileUpdate.phone ? sanitizeText(profileUpdate.phone, 24) : null;
    if (profileUpdate.city !== undefined) pUpd.city = profileUpdate.city ? sanitizeText(profileUpdate.city, 80) : null;
    if (profileUpdate.state !== undefined) pUpd.state = profileUpdate.state ? sanitizeText(profileUpdate.state, 80) : null;
    if (profileUpdate.preferredLanguage !== undefined) pUpd.preferred_language = profileUpdate.preferredLanguage;
    if (Object.keys(pUpd).length > 0) {
      await client.from('profiles').update(pUpd).eq('id', user.id);
    }
  }

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: 'privacy_or_profile_updated',
    resourceType: 'user_consents',
    resourceId: user.id,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const admin = getSupabaseServiceClient();
  if (!admin) {
    return NextResponse.json(
      { error: 'Account deletion requires SUPABASE_SERVICE_ROLE_KEY on the server.' },
      { status: 503 }
    );
  }

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: 'account_deleted',
    resourceType: 'profiles',
    resourceId: user.id,
  });

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const res = NextResponse.json({ ok: true, message: 'Your account and associated data have been deleted.' });
  clearAuthCookies(res);
  return res;
}
