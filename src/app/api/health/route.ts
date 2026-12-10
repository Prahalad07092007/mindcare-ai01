import { NextResponse } from 'next/server';
import { getIntegrationStatus } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getIntegrationStatus();
  return NextResponse.json({
    app: 'MindCare',
    developer: 'Kishor M V',
    timestamp: new Date().toISOString(),
    integrations: status,
  });
}
