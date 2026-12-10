import { NextResponse } from 'next/server';
import { clearAuthCookies, getSessionUser, recordAuditLog } from '@/lib/auth/session';
import { getClientIp } from '@/lib/security/rate-limit';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (user) {
    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: 'user_logout',
      resourceType: 'auth',
      resourceId: user.id,
      ipAddress: getClientIp(req),
    });
  }
  const res = NextResponse.json({ ok: true });
  clearAuthCookies(res);
  return res;
}
