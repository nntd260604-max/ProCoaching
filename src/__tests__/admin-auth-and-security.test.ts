import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from '@/lib/admin-auth';
import { verifyTurnstileToken } from '@/lib/security';
import { POST as loginPOST } from '@/app/api/admin/login/route';

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe('Admin HMAC Session Security (P1.4)', () => {
  it('fails closed when ADMIN_PASSWORD is not configured', () => {
    delete process.env.ADMIN_PASSWORD;
    delete process.env.AUTH_SECRET;
    expect(verifyAdminCredentials('admin@procoaching.vn', 'anything')).toBe(false);
    expect(createAdminSessionToken('admin@procoaching.vn')).toBeNull();
  });

  it('verifies password + optional email and rejects wrong credentials', () => {
    process.env.ADMIN_PASSWORD = 'SuperStrongPTPassword2026!';
    process.env.ADMIN_EMAIL = 'dat@procoaching.vn';

    expect(verifyAdminCredentials('dat@procoaching.vn', 'SuperStrongPTPassword2026!')).toBe(true);
    expect(verifyAdminCredentials('DAT@PROCOACHING.VN', 'SuperStrongPTPassword2026!')).toBe(true);
    expect(verifyAdminCredentials('other@procoaching.vn', 'SuperStrongPTPassword2026!')).toBe(false);
    expect(verifyAdminCredentials('dat@procoaching.vn', 'WrongPassword')).toBe(false);
  });

  it('signs, validates, and rejects tampered or expired session tokens', () => {
    process.env.ADMIN_PASSWORD = 'TestPassword123!';
    process.env.AUTH_SECRET = 'a-very-long-random-secret-key-for-hmac-signing-2026';

    const now = 1_700_000_000_000;
    const token = createAdminSessionToken('dat@procoaching.vn', now);
    expect(token).toBeTruthy();

    // Token hợp lệ
    const valid = verifyAdminSessionToken(token!, now + 60_000);
    expect(valid).toEqual({ valid: true, email: 'dat@procoaching.vn' });

    // Token bị sửa chữ ký
    const tampered = token!.slice(0, -2) + 'xx';
    expect(verifyAdminSessionToken(tampered, now + 60_000)).toEqual({ valid: false });

    // Token hết hạn (sau 8 ngày)
    expect(verifyAdminSessionToken(token!, now + 8 * 86400 * 1000)).toEqual({ valid: false });
  });

  it('POST /api/admin/login returns 503 if unconfigured, 401 on bad pass, and sets HttpOnly cookie on success', async () => {
    delete process.env.ADMIN_PASSWORD;

    const req503 = new NextRequest('https://procoaching-ngonguyenthanhdat.vercel.app/api/admin/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
        host: 'procoaching-ngonguyenthanhdat.vercel.app',
      },
      body: JSON.stringify({ password: 'test' }),
    });
    expect((await loginPOST(req503)).status).toBe(503);

    process.env.ADMIN_PASSWORD = 'ExactAdminSecret#99';
    delete process.env.ADMIN_EMAIL;

    const req401 = new NextRequest('https://procoaching-ngonguyenthanhdat.vercel.app/api/admin/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
        host: 'procoaching-ngonguyenthanhdat.vercel.app',
        'x-forwarded-for': '198.51.100.10',
      },
      body: JSON.stringify({ password: 'wrong' }),
    });
    expect((await loginPOST(req401)).status).toBe(401);

    const req200 = new NextRequest('https://procoaching-ngonguyenthanhdat.vercel.app/api/admin/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
        host: 'procoaching-ngonguyenthanhdat.vercel.app',
        'x-forwarded-for': '198.51.100.11',
      },
      body: JSON.stringify({ password: 'ExactAdminSecret#99' }),
    });
    const res200 = await loginPOST(req200);
    expect(res200.status).toBe(200);
    const setCookie = res200.headers.get('set-cookie') || '';
    expect(setCookie).toContain(`${ADMIN_COOKIE_NAME}=`);
    expect(setCookie.toLowerCase()).toContain('httponly');
  });

  it('verifyTurnstileToken skips when unconfigured and rejects empty token when secret is set', async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    expect((await verifyTurnstileToken('')).skipped).toBe(true);

    process.env.TURNSTILE_SECRET_KEY = 'turnstile-secret-test';
    const res = await verifyTurnstileToken('');
    expect(res.ok).toBe(false);
  });
});
