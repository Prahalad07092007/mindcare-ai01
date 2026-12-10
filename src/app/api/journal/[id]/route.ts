import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { isValidUuid, sanitizeText } from '@/lib/security/sanitize';

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).max(10000).optional(),
  moodTag: z.string().max(40).nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!isValidUuid(params.id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const updates: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updates.title = sanitizeText(parsed.data.title, 200);
  if (parsed.data.content !== undefined) updates.content = sanitizeText(parsed.data.content, 10000);
  if (parsed.data.moodTag !== undefined)
    updates.mood_tag = parsed.data.moodTag ? sanitizeText(parsed.data.moodTag, 40) : null;

  const { data, error } = await client
    .from('journal_entries')
    .update(updates)
    .eq('id', params.id)
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error || !data) return NextResponse.json({ error: error?.message || 'Entry not found' }, { status: 404 });
  return NextResponse.json({ entry: data });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!isValidUuid(params.id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { error } = await client
    .from('journal_entries')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
