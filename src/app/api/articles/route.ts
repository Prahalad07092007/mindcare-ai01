import { NextResponse } from 'next/server';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { EDUCATIONAL_ARTICLES } from '@/lib/data/verified-helplines';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const slug = searchParams.get('slug');

  let articles: typeof EDUCATIONAL_ARTICLES = EDUCATIONAL_ARTICLES;
  if (getIntegrationStatus().supabase.configured) {
    const client = getSupabaseServiceClient() || getSupabaseAnonServerClient();
    if (client) {
      const { data } = await client
        .from('wellness_articles')
        .select('slug, title, category, summary, content, language, sources, read_time_minutes')
        .eq('status', 'published')
        .order('published_at', { ascending: false });
      if (data && data.length > 0) {
        articles = data;
      }
    }
  }

  if (slug) {
    const found = articles.find((a) => a.slug === slug);
    if (!found) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    return NextResponse.json({ article: found });
  }

  const filtered =
    category && category !== 'all' ? articles.filter((a) => a.category === category) : articles;
  return NextResponse.json({ articles: filtered });
}
