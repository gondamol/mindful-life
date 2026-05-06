/**
 * Tiny in-memory token-bucket rate limiter for AI routes.
 *
 * Constraints:
 * - Single-process only. On Vercel this resets per cold start, which is fine
 *   as a coarse abuse guard for the MVP. For real protection, move to Upstash
 *   or Vercel Runtime Cache.
 * - Keyed by IP from x-forwarded-for; falls back to "anon".
 */

type Bucket = { tokens: number; lastRefill: number };
const buckets = new Map<string, Bucket>();

export interface RateLimitConfig {
  /** Maximum tokens (= max burst). */
  capacity: number;
  /** Tokens added per second. */
  refillPerSecond: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function rateLimit(
  key: string,
  cfg: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { tokens: cfg.capacity, lastRefill: now };
    buckets.set(key, bucket);
  } else {
    const elapsed = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(
      cfg.capacity,
      bucket.tokens + elapsed * cfg.refillPerSecond
    );
    bucket.lastRefill = now;
  }

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return {
      allowed: true,
      remaining: Math.floor(bucket.tokens),
      retryAfterSeconds: 0,
    };
  }

  const needed = 1 - bucket.tokens;
  const retryAfterSeconds = Math.ceil(needed / cfg.refillPerSecond);
  return { allowed: false, remaining: 0, retryAfterSeconds };
}

/** Pull a stable-ish key out of a Next.js request. */
export function clientKey(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  return "anon";
}
