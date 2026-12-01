import { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const MAX_MEMORY_KEYS = 500;
const memoryBuckets = new Map<string, number[]>();

let cachedUpstashRedis: Redis | null | undefined;
const upstashLimiters = new Map<string, Ratelimit>();

export function isUpstashConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}

export function isTurnstileConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

function getUpstashLimiter(maxRequests: number, windowSeconds: number): Ratelimit | null {
  if (!isUpstashConfigured()) return null;

  if (cachedUpstashRedis === undefined) {
    cachedUpstashRedis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!.trim(),
      token: process.env.UPSTASH_REDIS_REST_TOKEN!.trim(),
    });
  }
  if (!cachedUpstashRedis) return null;

  const cacheKey = `${maxRequests}:${windowSeconds}`;
  let limiter = upstashLimiters.get(cacheKey);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: cachedUpstashRedis,
      limiter: Ratelimit.slidingWindow(maxRequests, `${windowSeconds} s`),
      prefix: 'procoaching_rl',
    });
    upstashLimiters.set(cacheKey, limiter);
  }
  return limiter;
}

/**
 * Giới hạn tần suất phân tán bằng Upstash Redis khi có biến môi trường,
 * tự động dự phòng về bộ nhớ cục bộ có kiểm soát dung lượng khi chạy local/dev.
 */
export async function checkRateLimit(
  identifier: string,
  maxRequests = 6,
  windowSeconds = 600,
): Promise<{ allowed: boolean; backend: 'upstash' | 'memory' }> {
  const upstash = getUpstashLimiter(maxRequests, windowSeconds);
  if (upstash) {
    try {
      const { success } = await upstash.limit(identifier);
      return { allowed: success, backend: 'upstash' };
    } catch {
      // Nếu mạng Upstash tạm thời chập chờn, rơi về kiểm tra bộ nhớ an toàn
    }
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  if (memoryBuckets.size > MAX_MEMORY_KEYS) {
    for (const [key, list] of memoryBuckets.entries()) {
      const active = list.filter((t) => now - t < windowMs);
      if (active.length === 0) {
        memoryBuckets.delete(key);
      } else {
        memoryBuckets.set(key, active);
      }
    }
  }

  const existing = memoryBuckets.get(identifier) || [];
  const active = existing.filter((t) => now - t < windowMs);

  if (active.length >= maxRequests) {
    memoryBuckets.set(identifier, active);
    return { allowed: false, backend: 'memory' };
  }

  active.push(now);
  memoryBuckets.set(identifier, active);
  return { allowed: true, backend: 'memory' };
}

/**
 * Xác thực Cloudflare Turnstile trên server khi đã cấu hình TURNSTILE_SECRET_KEY
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string,
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }

  if (!token || token.trim().length < 10) {
    return {
      ok: false,
      error: 'Vui lòng hoàn tất bước xác minh bảo mật chống bot trước khi gửi.',
    };
  }

  try {
    const body = new URLSearchParams();
    body.append('secret', secret);
    body.append('response', token.trim());
    if (remoteIp && remoteIp !== 'local-client') {
      body.append('remoteip', remoteIp);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return {
        ok: false,
        error: 'Xác minh chống bot chưa hợp lệ hoặc đã hết hạn. Vui lòng thử lại.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Không thể kiểm tra xác minh chống bot lúc này. Vui lòng thử lại.',
    };
  }
}

export function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const host = request.headers.get('host') || '';
    if (host && originUrl.host === host) return true;
    if (originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1') return true;

    const allowedHosts = [
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined,
    ];

    for (const candidate of allowedHosts) {
      if (!candidate) continue;
      try {
        if (originUrl.host === new URL(candidate).host) return true;
      } catch {
        // Bỏ qua biến URL sai định dạng
      }
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Đọc JSON body an toàn cho Route Handler (trả null thay vì crash 500 khi JSON lỗi cú pháp)
 */
export async function parseJsonBody<T = Record<string, unknown>>(
  request: NextRequest,
): Promise<T | null> {
  try {
    const data = await request.json();
    if (data && typeof data === 'object') {
      return data as T;
    }
    return null;
  } catch {
    return null;
  }
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'local-client';
}
