import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser, supabaseNotConfiguredResponse } from '@/lib/auth/session';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { sanitizeText } from '@/lib/security/sanitize';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const postSchema = z.object({
  action: z.enum(['create_post', 'create_comment', 'react_support', 'report']),
  topic: z.enum(['general', 'stress', 'sleep', 'anxiety', 'gratitude', 'encouragement']).optional(),
  title: z.string().min(3).max(160).optional(),
  content: z.string().min(3).max(2000).optional(),
  anonymousAlias: z.string().min(2).max(40).optional(),
  postId: z.string().uuid().optional(),
  commentId: z.string().uuid().optional(),
  reason: z.string().min(3).max(300).optional(),
});

export async function GET() {
  if (!getIntegrationStatus().supabase.configured) {
    return NextResponse.json({
      configured: false,
      posts: [],
      message: 'Connect Supabase (.env.local) to load and share anonymous community posts.',
    });
  }

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient();
  if (!client) return supabaseNotConfiguredResponse();

  // Explicitly select only anonymous fields — NEVER return user_id!
  const { data: posts, error } = await client
    .from('community_posts')
    .select('id, anonymous_alias, topic, title, content, support_count, created_at')
    .eq('moderation_status', 'approved')
    .order('created_at', { ascending: false })
    .limit(40);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: comments } = await client
    .from('community_comments')
    .select('id, post_id, anonymous_alias, content, created_at')
    .eq('moderation_status', 'approved')
    .order('created_at', { ascending: true });

  return NextResponse.json({ configured: true, posts: posts || [], comments: comments || [] });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`community:${ip}`, 15, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: 'Slow down—please wait a moment.' }, { status: 429 });

  if (!getIntegrationStatus().supabase.configured) return supabaseNotConfiguredResponse();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Please sign in to participate in the community.' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid community request' }, { status: 400 });

  const client = getSupabaseServiceClient() || getSupabaseAnonServerClient(user.accessToken);
  if (!client) return supabaseNotConfiguredResponse();

  const alias = sanitizeText(
    parsed.data.anonymousAlias || `CalmListener-${user.id.slice(0, 4).toUpperCase()}`,
    40
  );

  if (parsed.data.action === 'create_post') {
    if (!parsed.data.title || !parsed.data.content || !parsed.data.topic) {
      return NextResponse.json({ error: 'Title, topic, and content are required.' }, { status: 400 });
    }
    const { data, error } = await client
      .from('community_posts')
      .insert({
        user_id: user.id,
        anonymous_alias: alias,
        topic: parsed.data.topic,
        title: sanitizeText(parsed.data.title, 160),
        content: sanitizeText(parsed.data.content, 2000),
      })
      .select('id, anonymous_alias, topic, title, content, support_count, created_at')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ post: data }, { status: 201 });
  }

  if (parsed.data.action === 'create_comment') {
    if (!parsed.data.postId || !parsed.data.content) {
      return NextResponse.json({ error: 'Post ID and comment content are required.' }, { status: 400 });
    }
    const { data, error } = await client
      .from('community_comments')
      .insert({
        post_id: parsed.data.postId,
        user_id: user.id,
        anonymous_alias: alias,
        content: sanitizeText(parsed.data.content, 1000),
      })
      .select('id, post_id, anonymous_alias, content, created_at')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ comment: data }, { status: 201 });
  }

  if (parsed.data.action === 'react_support') {
    if (!parsed.data.postId) return NextResponse.json({ error: 'Post ID required' }, { status: 400 });
    const { data: existing } = await client
      .from('community_posts')
      .select('support_count')
      .eq('id', parsed.data.postId)
      .single();
    if (!existing) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    const { error } = await client
      .from('community_posts')
      .update({ support_count: (existing.support_count || 0) + 1 })
      .eq('id', parsed.data.postId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  // Report content
  if (!parsed.data.reason) return NextResponse.json({ error: 'Report reason is required' }, { status: 400 });
  const { error } = await client.from('community_reports').insert({
    reporter_id: user.id,
    post_id: parsed.data.postId || null,
    comment_id: parsed.data.commentId || null,
    reason: sanitizeText(parsed.data.reason, 300),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, message: 'Report submitted for moderator review.' }, { status: 201 });
}
