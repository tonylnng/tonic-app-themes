import crypto from 'node:crypto';

export function verifyReviewPin(providedPin, expectedPin) {
  if (typeof providedPin !== 'string' || typeof expectedPin !== 'string') return false;
  if (!expectedPin.trim() || !providedPin.trim()) return false;
  const h1 = crypto.createHash('sha256').update(providedPin).digest();
  const h2 = crypto.createHash('sha256').update(expectedPin).digest();
  return crypto.timingSafeEqual(h1, h2);
}

export class SlidingRateLimiter {
  constructor({ windowMs = 60_000, maxHits = 30 } = {}) {
    this.windowMs = windowMs;
    this.maxHits = maxHits;
    this.buckets = new Map();
  }

  check(key) {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const hits = (this.buckets.get(key) || []).filter((ts) => ts > cutoff);
    if (hits.length >= this.maxHits) {
      this.buckets.set(key, hits);
      return { allowed: false, remaining: 0 };
    }
    hits.push(now);
    this.buckets.set(key, hits);
    return { allowed: true, remaining: this.maxHits - hits.length };
  }
}
