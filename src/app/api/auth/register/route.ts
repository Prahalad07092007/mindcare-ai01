import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { recordAuditLog, setAuthCookies, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getIntegrationStatus } from '@/lib/env';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { sanitizeText } from '@/lib/security/sanitize';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2).max(120),
  phone: z.string().max(24).optional(),
  role: z.enum(['patient', 'doctor']).default('patient'),
  preferredLanguage: z.enum(['en', 'kn', 'hi']).default('en'),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  // Doctor credential fields (required when role === 'doctor')
  qualifications: z.string().max(200).optional(),
  specialty: z.string().max(120).optional(),
  licenseNumber: z.string().max(80).optional(),
  issuingCouncil: z.string().max(150).optional(),
  experienceYears: z.coerce.number().int().min(0).max(70).optional(),
  languages: z.array(z.string()).optional(),
  consultationFee: z.coerce.number().int().min(0).max(50000).optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many registration attempts. Please wait a minute.' }, { status: 429 });
  }

  const status = getIntegrationStatus();
  if (!status.supabase.configured) {
    return supabaseNotConfiguredResponse();
  }

  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.role === 'doctor') {
    if (!data.qualifications || !data.specialty || !data.licenseNumber || !data.issuingCouncil) {
      return NextResponse.json(
        { error: 'Doctors must provide qualifications, specialty, license number, and issuing council for verification.' },
        { status: 400 }
      );
    }
  }

  const supabase = getSupabaseAnonServerClient();
  if (!supabase) return supabaseNotConfiguredResponse();

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: data.email.trim().toLowerCase(),
    password: data.password,
    options: {
      data: {
        full_name: sanitizeText(data.fullName, 120),
        role: data.role,
        preferred_language: data.preferredLanguage,
      },
    },
  });

  if (signUpError || !signUpData.user) {
    return NextResponse.json(
      { error: signUpError?.message || 'Unable to register account' },
      { status: 400 }
    );
  }

  const userId = signUpData.user.id;
  const admin = getSupabaseServiceClient();
  if (admin) {
    await admin
      .from('profiles')
      .upsert({
        id: userId,
        email: data.email.trim().toLowerCase(),
        full_name: sanitizeText(data.fullName, 120),
        phone: data.phone ? sanitizeText(data.phone, 24) : null,
        role: data.role,
        preferred_language: data.preferredLanguage,
        city: data.city ? sanitizeText(data.city, 80) : null,
        state: data.state ? sanitizeText(data.state, 80) : null,
      });

    await admin
      .from('user_consents')
      .upsert({ user_id: userId, privacy_policy_accepted_at: new Date().toISOString() });

    if (data.role === 'doctor') {
      const { data: docRow } = await admin
        .from('doctors')
        .insert({
          user_id: userId,
          display_name: sanitizeText(data.fullName, 120),
          qualifications: sanitizeText(data.qualifications!, 200),
          specialty: sanitizeText(data.specialty!, 120),
          experience_years: data.experienceYears ?? 0,
          languages: data.languages?.length ? data.languages : ['English'],
          consultation_fee: data.consultationFee ?? null,
          city: sanitizeText(data.city || 'Bengaluru', 80),
          state: data.state ? sanitizeText(data.state, 80) : null,
          license_number: sanitizeText(data.licenseNumber!, 80),
          verification_status: 'pending',
          is_sample: false,
        })
        .select('id')
        .single();

      if (docRow) {
        await admin.from('doctor_verifications').insert({
          doctor_id: docRow.id,
          license_number: sanitizeText(data.licenseNumber!, 80),
          issuing_council: sanitizeText(data.issuingCouncil!, 150),
          status: 'pending',
        });
      }
    } else {
      await admin.from('patients').upsert({ user_id: userId });
      await admin.from('wellness_profiles').upsert({ user_id: userId });
    }
  }

  await recordAuditLog({
    actorId: userId,
    actorRole: data.role,
    action: 'user_registered',
    resourceType: 'profiles',
    resourceId: userId,
    ipAddress: ip,
  });

  const res = NextResponse.json(
    {
      message: signUpData.session
        ? 'Account created and signed in.'
        : 'Account created. Please check your email to confirm your address before signing in.',
      requiresEmailConfirmation: !signUpData.session,
      user: {
        id: userId,
        email: data.email,
        role: data.role,
        fullName: data.fullName,
      },
    },
    { status: 201 }
  );

  if (signUpData.session?.access_token) {
    setAuthCookies(res, signUpData.session.access_token, signUpData.session.refresh_token);
  }
  return res;
}
