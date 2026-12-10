import { checkRateLimit } from '@/lib/security/rate-limit';
import { isValidUuid, sanitizeText } from '@/lib/security/sanitize';
import { getIntegrationStatus } from '@/lib/env';

describe('Security, Validation & Environment Diagnostics', () => {
  test('rate limiter enforces max requests per window', () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    const third = checkRateLimit(key, 2, 10_000);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });

  test('sanitizeText escapes HTML angle brackets and trims length', () => {
    const dirty = '  <script>alert("xss")</script> Hello  ';
    const clean = sanitizeText(dirty, 50);
    expect(clean).not.toContain('<script>');
    expect(clean).toContain('&lt;script&gt;');
  });

  test('isValidUuid validates UUIDs accurately', () => {
    expect(isValidUuid('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isValidUuid('not-a-uuid')).toBe(false);
  });

  test('getIntegrationStatus treats placeholder env vars as unconfigured', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://your-project-ref.supabase.co';
    process.env.GEMINI_API_KEY = 'your-google-gemini-api-key';
    const status = getIntegrationStatus();
    expect(status.supabase.configured).toBe(false);
    expect(status.gemini.configured).toBe(false);
    expect(status.maps.provider).toBe('osm');
  });
});
