import { createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

export const CLIENT_COOKIE_NAME = 'procoaching_client_session';
export const CLIENT_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 ngày cho học viên tiện đăng nhập điện thoại

function getClientSigningSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim() || process.env.ADMIN_PASSWORD?.trim();
  if (!secret) return null;
  return createHash('sha256')
    .update(`procoaching-client-portal-key::${secret}`)
    .digest('hex');
}

/**
 * Sinh mã truy cập 6 ký tự dễ nhập cho học viên (VD: 847291)
 */
export function generateClientPortalPin(): string {
  const bytes = randomBytes(4);
  const num = (bytes.readUInt32BE(0) % 900000) + 100000;
  return String(num);
}

interface ClientSessionPayload {
  clientId: string;
  phone: string;
  exp: number;
}

export function createClientSessionToken(
  clientId: string,
  phone: string,
  nowMs = Date.now(),
): string | null {
  const secret = getClientSigningSecret();
  if (!secret) return null;

  const payload: ClientSessionPayload = {
    clientId,
    phone,
    exp: nowMs + CLIENT_SESSION_TTL_SECONDS * 1000,
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyClientSessionToken(
  token: string | undefined,
  nowMs = Date.now(),
): { valid: true; clientId: string; phone: string } | { valid: false } {
  const secret = getClientSigningSecret();
  if (!secret || !token) return { valid: false };

  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };

  const [encoded, sig] = parts;
  if (!encoded || !sig) return { valid: false };

  const expectedSig = createHmac('sha256', secret).update(encoded).digest('base64url');
  const bufA = Buffer.from(sig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !timingSafeEqual(bufA, bufB)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as Partial<ClientSessionPayload>;

    if (
      typeof parsed.clientId !== 'string' ||
      typeof parsed.phone !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= nowMs
    ) {
      return { valid: false };
    }

    return { valid: true, clientId: parsed.clientId, phone: parsed.phone };
  } catch {
    return { valid: false };
  }
}

export async function getClientSession(): Promise<
  { authenticated: true; clientId: string; phone: string } | { authenticated: false }
> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLIENT_COOKIE_NAME)?.value;
  const verified = verifyClientSessionToken(token);
  if (!verified.valid) return { authenticated: false };
  return { authenticated: true, clientId: verified.clientId, phone: verified.phone };
}
