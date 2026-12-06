import type { NextRequest } from "next/server";

interface RateLimitEntry {
  failures: number[];
  blockedUntil: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minute cooldown after exceeding attempts

const globalForLimiter = globalThis as typeof globalThis & {
  __portfolioRateLimiter?: Map<string, RateLimitEntry>;
};

function getLimiterStore(): Map<string, RateLimitEntry> {
  if (!globalForLimiter.__portfolioRateLimiter) {
    globalForLimiter.__portfolioRateLimiter = new Map<string, RateLimitEntry>();
  }
  return globalForLimiter.__portfolioRateLimiter;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-client";
}

function pruneStore(now: number): void {
  const store = getLimiterStore();
  if (store.size < 200) return;

  for (const [key, entry] of store.entries()) {
    const freshFailures = entry.failures.filter((ts) => now - ts < WINDOW_MS);
    if (freshFailures.length === 0 && entry.blockedUntil <= now) {
      store.delete(key);
    } else {
      entry.failures = freshFailures;
    }
  }
}

export function checkLoginRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  pruneStore(now);
  const store = getLimiterStore();
  const entry = store.get(ip);

  if (!entry) {
    return {
      allowed: true,
      remaining: MAX_FAILURES,
      retryAfterSeconds: 0,
    };
  }

  if (entry.blockedUntil > now) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((entry.blockedUntil - now) / 1000),
    };
  }

  entry.failures = entry.failures.filter((ts) => now - ts < WINDOW_MS);
  const remaining = Math.max(0, MAX_FAILURES - entry.failures.length);
  return {
    allowed: remaining > 0,
    remaining,
    retryAfterSeconds: 0,
  };
}

export function recordFailedLoginAttempt(ip: string): RateLimitResult {
  const now = Date.now();
  const store = getLimiterStore();
  const existing = store.get(ip) ?? { failures: [], blockedUntil: 0 };

  existing.failures = existing.failures.filter((ts) => now - ts < WINDOW_MS);
  existing.failures.push(now);

  if (existing.failures.length >= MAX_FAILURES) {
    existing.blockedUntil = now + LOCKOUT_MS;
    store.set(ip, existing);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(LOCKOUT_MS / 1000),
    };
  }

  store.set(ip, existing);
  return {
    allowed: true,
    remaining: Math.max(0, MAX_FAILURES - existing.failures.length),
    retryAfterSeconds: 0,
  };
}

export function clearFailedLoginAttempts(ip: string): void {
  getLimiterStore().delete(ip);
}
