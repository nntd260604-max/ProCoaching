import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'procoaching_admin_session';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 ngày

function sha256Buffer(input: string): Buffer {
  return createHash('sha256').update(input, 'utf8').digest();
}

function getSigningSecret(): string | null {
  const explicitSecret = process.env.AUTH_SECRET?.trim();
  if (explicitSecret && explicitSecret.length >= 16) {
    return explicitSecret;
  }
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!adminPassword) {
    return null;
  }
  return createHash('sha256')
    .update(`procoaching-session-key::${adminPassword}`)
    .digest('hex');
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

/**
 * Kiểm tra thông tin đăng nhập Admin theo chế độ fail-closed + timingSafeEqual
 */
export function verifyAdminCredentials(email: string, password: string): boolean {
  const expectedPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!expectedPassword || !password) {
    return false;
  }

  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (expectedEmail && email.trim().toLowerCase() !== expectedEmail) {
    return false;
  }

  const providedHash = sha256Buffer(password);
  const expectedHash = sha256Buffer(expectedPassword);
  return timingSafeEqual(providedHash, expectedHash);
}

interface SessionPayload {
  sub: string;
  exp: number;
}

export function createAdminSessionToken(email: string, nowMs = Date.now()): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const payload: SessionPayload = {
    sub: email.trim().toLowerCase() || 'admin@procoaching.vn',
    exp: nowMs + SESSION_TTL_SECONDS * 1000,
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string | undefined,
  nowMs = Date.now(),
): { valid: true; email: string } | { valid: false } {
  const secret = getSigningSecret();
  if (!secret || !token) return { valid: false };

  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return { valid: false };

  const expectedSig = createHmac('sha256', secret).update(encoded).digest('base64url');

  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length || !timingSafeEqual(sigBufA, sigBufB)) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as Partial<SessionPayload>;

    if (
      typeof decoded.sub !== 'string' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp <= nowMs
    ) {
      return { valid: false };
    }

    return { valid: true, email: decoded.sub };
  } catch {
    return { valid: false };
  }
}

export async function getAdminSession(): Promise<
  { authenticated: true; email: string } | { authenticated: false }
> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifyAdminSessionToken(token);
  if (!verified.valid) {
    return { authenticated: false };
  }
  return { authenticated: true, email: verified.email };
}
