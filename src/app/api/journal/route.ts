import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { sanitizeText } from '@/lib/security/sanitize';
import { callGeminiAI } from '@/lib/ai/safety';

const createJournalSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
  moodTag: z.string().max(40).optional(),
  requestAiSummary: z.boolean().optional(),
});

export async function GET(req: Request) {
  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim();
  const exportMode = searchParams.get('export') === 'true';

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  let query = client
    .from('journal_entries')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (q) {
    query = query.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (exportMode) {
    return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), entries: data || [] }, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="mindcare-journal-export.json"',
      },
    });
  }

  return NextResponse.json({ entries: data || [] });
}

export async function POST(req: Request) {
  if (!getIntegrationStatus().supabase.configured) {
    return supabaseNotConfiguredResponse();
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createJournalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid journal entry', details: parsed.error.flatten() }, { status: 400 });
  }

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  let aiSummary: string | null = null;
  let aiNotice: string | null = null;

  if (parsed.data.requestAiSummary) {
    const { data: consent } = await client
      .from('user_consents')
      .select('allow_ai_journal_summary')
      .eq('user_id', user.id)
      .single();

    if (!consent?.allow_ai_journal_summary) {
      aiNotice = 'AI journal summarization requires enabling consent in Privacy & Consent Settings.';
    } else {
      const aiRes = await callGeminiAI({
        systemInstruction:
          'Summarize the user’s private journal reflection in 2-3 compassionate, non-diagnostic sentences highlighting themes and strengths.',
        userPrompt: `Title: ${parsed.data.title}\n\nEntry:\n${parsed.data.content}`,
      });
      if (aiRes.ok && aiRes.text) aiSummary = aiRes.text;
      else aiNotice = aiRes.error || null;
    }
  }

  const { data: created, error } = await client
    .from('journal_entries')
    .insert({
      user_id: user.id,
      title: sanitizeText(parsed.data.title, 200),
      content: sanitizeText(parsed.data.content, 10000),
      mood_tag: parsed.data.moodTag ? sanitizeText(parsed.data.moodTag, 40) : null,
      ai_summary: aiSummary,
      is_private: true,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ entry: created, aiNotice }, { status: 201 });
}
