import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { sanitizeText } from '@/lib/security/sanitize';

const createTaskSchema = z.object({
  title: z.string().min(1).max(160),
  category: z.enum(['mindfulness', 'sleep', 'exercise', 'hydration', 'break', 'journaling', 'custom']),
  targetDate: z.string().optional(),
  reminderTime: z.string().optional(),
  notes: z.string().max(400).optional(),
});

const patchTaskSchema = z.object({
  id: z.string().uuid(),
  isCompleted: z.boolean().optional(),
  title: z.string().min(1).max(160).optional(),
});

export async function GET() {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data: goals, error } = await client
    .from('wellness_goals')
    .select('*')
    .eq('user_id', user.id)
    .order('target_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tasks: goals || [] });
}

export async function POST(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid task input' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { data, error } = await client
    .from('wellness_goals')
    .insert({
      user_id: user.id,
      title: sanitizeText(parsed.data.title, 160),
      category: parsed.data.category,
      target_date: parsed.data.targetDate || new Date().toISOString().slice(0, 10),
      reminder_time: parsed.data.reminderTime || null,
      notes: parsed.data.notes ? sanitizeText(parsed.data.notes, 400) : null,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ task: data }, { status: 201 });
}

export async function PATCH(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = patchTaskSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid update' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const updates: Record<string, unknown> = {};
  if (parsed.data.isCompleted !== undefined) {
    updates.is_completed = parsed.data.isCompleted;
    updates.completed_at = parsed.data.isCompleted ? new Date().toISOString() : null;
  }
  if (parsed.data.title !== undefined) {
    updates.title = sanitizeText(parsed.data.title, 160);
  }

  const { data, error } = await client
    .from('wellness_goals')
    .update(updates)
    .eq('id', parsed.data.id)
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ task: data });
}

export async function DELETE(req: Request) {
  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Task ID is required' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const { error } = await client
    .from('wellness_goals')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
