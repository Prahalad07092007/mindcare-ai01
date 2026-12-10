import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, recordAuditLog, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { callGeminiAI } from '@/lib/ai/safety';
import { dispatchNotification } from '@/lib/notifications/dispatcher';
import { sanitizeText } from '@/lib/security/sanitize';

async function requireAdmin() {
  if (!getIntegrationStatus().supabase.configured) {
    return { error: supabaseNotConfiguredResponse(), user: null, admin: null };
  }
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Admin authorization required' }, { status: 403 }), user: null, admin: null };
  }
  const admin = getSupabaseServiceClient();
  if (!admin) {
    return {
      error: NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY is required for admin operations' }, { status: 503 }),
      user: null,
      admin: null,
    };
  }
  return { error: null, user, admin };
}

export async function GET() {
  const ctx = await requireAdmin();
  if (ctx.error || !ctx.admin) return ctx.error!;

  const admin = ctx.admin;

  // Note: Admins NEVER fetch private journal_entries or private ai_messages.
  const [
    usersRes,
    doctorsRes,
    apptsRes,
    hospitalsRes,
    helplinesRes,
    reportsRes,
    articlesRes,
    smsRes,
    emailRes,
    auditRes,
  ] = await Promise.all([
    admin.from('profiles').select('id, email, full_name, role, is_active, created_at').order('created_at', { ascending: false }).limit(50),
    admin.from('doctors').select('*').order('created_at', { ascending: false }),
    admin.from('appointments').select('id, booking_code, status, consultation_type, created_at').order('created_at', { ascending: false }).limit(50),
    admin.from('hospitals').select('*').order('created_at', { ascending: false }),
    admin.from('helplines').select('*').order('created_at', { ascending: false }),
    admin.from('community_reports').select('*').order('created_at', { ascending: false }).limit(50),
    admin.from('wellness_articles').select('id, slug, title, category, status, ai_generated, created_at').order('created_at', { ascending: false }),
    admin.from('sms_logs').select('*').order('created_at', { ascending: false }).limit(30),
    admin.from('email_logs').select('*').order('created_at', { ascending: false }).limit(30),
    admin.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
  ]);

  const users = (usersRes.data || []) as { id: string; email: string; full_name: string; role: string; is_active: boolean; created_at: string }[];
  const doctors = (doctorsRes.data || []) as { id: string; display_name: string; specialty: string; license_number: string; verification_status: string }[];
  const appointments = (apptsRes.data || []) as { id: string; booking_code: string; status: string; consultation_type: string; created_at: string }[];

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      patients: users.filter((u) => u.role === 'patient').length,
      doctors: doctors.length,
      pendingVerifications: doctors.filter((d) => d.verification_status === 'pending').length,
      totalAppointments: appointments.length,
      confirmedAppointments: appointments.filter((a) => a.status === 'confirmed').length,
    },
    users,
    doctors,
    appointments,
    hospitals: hospitalsRes.data || [],
    helplines: helplinesRes.data || [],
    reports: reportsRes.data || [],
    articles: articlesRes.data || [],
    smsLogs: smsRes.data || [],
    emailLogs: emailRes.data || [],
    auditLogs: auditRes.data || [],
    integrations: getIntegrationStatus(),
  });
}

const adminActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('verify_doctor'),
    doctorId: z.string().uuid(),
    decision: z.enum(['verified', 'rejected', 'suspended']),
    notes: z.string().max(400).optional(),
  }),
  z.object({
    action: z.literal('toggle_user_active'),
    userId: z.string().uuid(),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal('moderate_report'),
    reportId: z.string().uuid(),
    resolution: z.enum(['resolved', 'dismissed']),
    removePostId: z.string().uuid().optional(),
  }),
  z.object({
    action: z.literal('upsert_helpline'),
    name: z.string().min(2).max(150),
    organization: z.string().min(2).max(150),
    phone: z.string().min(3).max(30),
    availabilityHours: z.string().min(2).max(120),
    category: z.enum(['emergency', 'mental_health', 'suicide_prevention', 'youth', 'women', 'substance_support']),
    description: z.string().min(5).max(500),
    languages: z.array(z.string()).default(['English', 'Hindi']),
    is24x7: z.boolean().default(false),
  }),
  z.object({
    action: z.literal('generate_article_draft'),
    topic: z.string().min(3).max(200),
    category: z.enum(['stress', 'anxiety', 'depression', 'sleep', 'self_care', 'professional_help', 'family_support', 'mindfulness']),
    language: z.enum(['en', 'kn', 'hi']).default('en'),
  }),
  z.object({
    action: z.literal('publish_article'),
    articleId: z.string().uuid(),
    status: z.enum(['published', 'archived']),
  }),
]);

export async function POST(req: Request) {
  const ctx = await requireAdmin();
  if (ctx.error || !ctx.admin || !ctx.user) return ctx.error!;

  const body = await req.json().catch(() => null);
  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid admin action', details: parsed.error.flatten() }, { status: 400 });
  }

  const { admin, user } = ctx;
  const payload = parsed.data;

  if (payload.action === 'verify_doctor') {
    const { data: doc, error } = await admin
      .from('doctors')
      .update({ verification_status: payload.decision })
      .eq('id', payload.doctorId)
      .select('id, user_id, display_name')
      .single();
    if (error || !doc) return NextResponse.json({ error: error?.message || 'Doctor not found' }, { status: 404 });

    await admin
      .from('doctor_verifications')
      .update({
        status: payload.decision === 'verified' ? 'verified' : 'rejected',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        notes: payload.notes ? sanitizeText(payload.notes, 400) : null,
      })
      .eq('doctor_id', doc.id);

    await dispatchNotification({
      userId: doc.user_id,
      title: `Credential Verification: ${payload.decision.toUpperCase()}`,
      message:
        payload.decision === 'verified'
          ? 'Your professional credentials have been verified by MindCare Admin. Your profile is now visible in the Doctor Directory.'
          : `Your verification status was updated to ${payload.decision}. ${payload.notes || ''}`,
      type: 'verification',
      actionUrl: '/dashboard/doctor',
    });

    await recordAuditLog({
      actorId: user.id,
      actorRole: 'admin',
      action: `doctor_${payload.decision}`,
      resourceType: 'doctors',
      resourceId: doc.id,
    });
    return NextResponse.json({ ok: true });
  }

  if (payload.action === 'toggle_user_active') {
    await admin.from('profiles').update({ is_active: payload.isActive }).eq('id', payload.userId);
    await recordAuditLog({
      actorId: user.id,
      actorRole: 'admin',
      action: payload.isActive ? 'user_activated' : 'user_deactivated',
      resourceType: 'profiles',
      resourceId: payload.userId,
    });
    return NextResponse.json({ ok: true });
  }

  if (payload.action === 'moderate_report') {
    await admin
      .from('community_reports')
      .update({ status: payload.resolution, reviewed_by: user.id })
      .eq('id', payload.reportId);

    if (payload.removePostId) {
      await admin.from('community_posts').update({ moderation_status: 'removed' }).eq('id', payload.removePostId);
    }
    await recordAuditLog({
      actorId: user.id,
      actorRole: 'admin',
      action: 'community_report_moderated',
      resourceType: 'community_reports',
      resourceId: payload.reportId,
    });
    return NextResponse.json({ ok: true });
  }

  if (payload.action === 'upsert_helpline') {
    const { data, error } = await admin
      .from('helplines')
      .insert({
        name: sanitizeText(payload.name, 150),
        organization: sanitizeText(payload.organization, 150),
        phone: sanitizeText(payload.phone, 30),
        availability_hours: sanitizeText(payload.availabilityHours, 120),
        category: payload.category,
        description: sanitizeText(payload.description, 500),
        languages: payload.languages,
        is_24x7: payload.is24x7,
        is_verified: true,
        is_active: true,
      })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ helpline: data }, { status: 201 });
  }

  if (payload.action === 'generate_article_draft') {
    const aiRes = await callGeminiAI({
      systemInstruction:
        'Draft an evidence-informed mental health educational article for MindCare. Clearly state it is educational, avoid diagnostic claims, and include a helpful summary.',
      userPrompt: `Topic: ${payload.topic}\nCategory: ${payload.category}\nLanguage: ${payload.language}`,
    });
    if (!aiRes.configured || !aiRes.ok || !aiRes.text) {
      return NextResponse.json({ error: aiRes.error || 'Gemini AI not configured' }, { status: aiRes.configured ? 502 : 503 });
    }
    const slug = `${payload.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50)}-${Date.now().toString(36)}`;
    const { data, error } = await admin
      .from('wellness_articles')
      .insert({
        slug,
        title: sanitizeText(payload.topic, 180),
        category: payload.category,
        summary: aiRes.text.slice(0, 220),
        content: aiRes.text,
        language: payload.language,
        author_id: user.id,
        status: 'pending_review', // Requires human admin approval before publication
        ai_generated: true,
      })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ article: data, message: 'Draft saved for human review before publishing.' }, { status: 201 });
  }

  // publish_article
  await admin
    .from('wellness_articles')
    .update({
      status: payload.status,
      reviewed_by: user.id,
      published_at: payload.status === 'published' ? new Date().toISOString() : null,
    })
    .eq('id', payload.articleId);
  return NextResponse.json({ ok: true });
}
