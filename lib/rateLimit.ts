// Simple in-memory rate limiter — 3 requests per IP per 24h
// For production at scale, swap this with Upstash Redis (see README)

interface Record {
  count: number;
  resetAt: number;
}

const store = new Map<string, Record>();

export const FREE_LIMIT = 3;
const WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = store.get(ip);

  if (!record || now > record.resetAt) {
    store.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: FREE_LIMIT - 1 };
  }

  if (record.count >= FREE_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  record.count += 1;
  return { allowed: true, remaining: FREE_LIMIT - record.count };
}
