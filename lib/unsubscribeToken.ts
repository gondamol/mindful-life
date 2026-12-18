import { createHmac, timingSafeEqual } from 'crypto';

/**
 * HMAC-signed unsubscribe tokens, so only someone holding a link we emailed
 * (or the server) can unsubscribe an address. Server-side only.
 *
 * Requires UNSUBSCRIBE_SECRET. When it is missing, token creation returns null
 * and verification always fails (fail closed).
 */
function secret(): string | null {
  const s = process.env.UNSUBSCRIBE_SECRET?.trim();
  return s && s.length >= 16 ? s : null;
}

export function createUnsubscribeToken(email: string): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac('sha256', key).update(email.trim().toLowerCase()).digest('base64url');
}

export function verifyUnsubscribeToken(email: string, token: string): boolean {
  const expected = createUnsubscribeToken(email);
  if (!expected || typeof token !== 'string') return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isUnsubscribeConfigured(): boolean {
  return secret() !== null;
}
