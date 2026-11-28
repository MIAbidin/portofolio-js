// lib/rate-limit.ts
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Fixed-window rate limiter berbasis memori.
 * Catatan: di Vercel (serverless) setiap instance punya memori sendiri,
 * jadi ini perlindungan dasar. Untuk perlindungan ketat, pakai Upstash Redis nanti.
 */
export function rateLimit(
  key: string,
  max: number,
  windowMs: number
): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }

  if (bucket.count >= max) {
    return { ok: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  bucket.count++;
  return { ok: true, retryAfterSec: 0 };
}

/** Ambil IP pertama dari header x-forwarded-for. */
export function ipFromHeader(value: unknown): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== 'string' || !raw) return 'unknown';
  return raw.split(',')[0].trim() || 'unknown';
}