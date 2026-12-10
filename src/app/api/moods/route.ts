import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { sanitizeText } from '@/lib/security/sanitize';
import { callGeminiAI } from '@/lib/ai/safety';

const moodSchema = z.object({
  entryDate: z.string().optional(),
  moodLabel: z.enum(['joyful', 'calm', 'neutral', 'anxious', 'stressed', 'sad', 'overwhelmed']),
  moodScore: z.coerce.number().int().min(1).max(10),
  stressLevel: z.coerce.number().int().min(1).max(10),
  sleepHours: z.coerce.number().min(0).max(24).optional(),
  emotionTags: z.array(z.string().max(40)).max(10).optional(),
  notes: z.string().max(1500).optional(),
});

export async function GET() {
  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data: entries, error } = await client
    .from('mood_entries')
    .select('*')
    .eq('user_id', user.id)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(90);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ entries: entries || [] });
}

export async function POST(req: Request) {
  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = moodSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid mood entry', details: parsed.error.flatten() }, { status: 400 });
  }

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data: consent } = await client
    .from('user_consents')
    .select('allow_ai_mood_observations, allow_wellness_change_alerts')
    .eq('user_id', user.id)
    .single();

  let aiObservation: string | null = null;
  if (consent?.allow_ai_mood_observations && getIntegrationStatus().gemini.configured) {
    const aiRes = await callGeminiAI({
      systemInstruction:
        'Provide a brief, gentle 2-sentence wellness observation based on self-reported mood, stress, and sleep. Clearly distinguish observations from medical conclusions. Never diagnose.',
      userPrompt: `Mood: ${parsed.data.moodLabel} (${parsed.data.moodScore}/10), Stress: ${parsed.data.stressLevel}/10, Sleep: ${parsed.data.sleepHours ?? 'not provided'} hours, Tags: ${(parsed.data.emotionTags || []).join(', ')}.`,
      temperature: 0.4,
    });
    if (aiRes.ok && aiRes.text) {
      aiObservation = aiRes.text;
    }
  }

  const { data: created, error } = await client
    .from('mood_entries')
    .insert({
      user_id: user.id,
      entry_date: parsed.data.entryDate || new Date().toISOString().slice(0, 10),
      mood_label: parsed.data.moodLabel,
      mood_score: parsed.data.moodScore,
      stress_level: parsed.data.stressLevel,
      sleep_hours: parsed.data.sleepHours ?? null,
      emotion_tags: parsed.data.emotionTags || [],
      notes: parsed.data.notes ? sanitizeText(parsed.data.notes, 1500) : null,
      ai_observation: aiObservation,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Optional neutral wellness change alert if user enabled it
  if (consent?.allow_wellness_change_alerts && (parsed.data.stressLevel >= 8 || parsed.data.moodScore <= 3)) {
    await client.from('notifications').insert({
      user_id: user.id,
      title: 'Gentle Wellness Check-In',
      message:
        'You logged a high stress or low mood entry today. Consider a 4-minute breathing exercise in the Relaxation Room or connecting with a professional or trusted contact.',
      type: 'wellness_alert',
      action_url: '/wellness/relaxation',
    });
  }

  return NextResponse.json({ entry: created }, { status: 201 });
}
