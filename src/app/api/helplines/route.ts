import { NextResponse } from 'next/server';
import { getSupabaseAnonServerClient, getSupabaseServiceClient } from '@/lib/supabase/clients';
import { getIntegrationStatus } from '@/lib/env';
import { VERIFIED_INDIA_HELPLINES } from '@/lib/data/verified-helplines';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const q = searchParams.get('q')?.trim().toLowerCase();

  let helplines = VERIFIED_INDIA_HELPLINES;
  let source: 'database' | 'verified_static_registry' = 'verified_static_registry';

  if (getIntegrationStatus().supabase.configured) {
    const client = getSupabaseServiceClient() || getSupabaseAnonServerClient();
    if (client) {
      const { data } = await client
        .from('helplines')
        .select('*')
        .eq('is_active', true)
        .order('is_24x7', { ascending: false });
      if (data && data.length > 0) {
        helplines = data;
        source = 'database';
      }
    }
  }

  const filtered = helplines.filter((h) => {
    if (category && category !== 'all' && h.category !== category) return false;
    if (q) {
      const hay = `${h.name} ${h.organization} ${h.description} ${h.region} ${h.languages.join(' ')}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  return NextResponse.json({ helplines: filtered, source });
}
