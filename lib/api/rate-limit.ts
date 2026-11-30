import { ApiError } from "@/lib/api/response";

type Bucket = { count: number; resetAt: number };

const globalWithBuckets = globalThis as typeof globalThis & {
  __glowratioRateLimits?: Map<string, Bucket>;
};

const buckets =
  globalWithBuckets.__glowratioRateLimits ??
  (globalWithBuckets.__glowratioRateLimits = new Map<string, Bucket>());

function prune(now: number) {
  if (buckets.size < 2_000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

/**
 * Lightweight in-memory limiter. It protects a single Node process, which is
 * appropriate for this local/self-hosted pre-launch site. For multi-instance
 * deployments, swap the store for a shared one (Redis, etc.).
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  prune(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetAt,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const allowed = existing.count <= limit;

  return {
    allowed,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function enforceRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  message = "Too many attempts. Please wait a moment and try again.",
): void {
  const result = rateLimit(key, limit, windowMs);
  if (!result.allowed) {
    throw new ApiError(429, "RATE_LIMITED", message, {
      retryAfterSeconds: result.retryAfterSeconds,
    });
  }
}
