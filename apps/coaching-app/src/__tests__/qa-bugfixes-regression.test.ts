import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculateScientificTdee } from '@/lib/fitness-math';
import { buildVnDateTime, isValidYmdDate } from '@/lib/booking-rules';
import { extractTransferCodeFromDescription } from '@/lib/vietqr';
import { isAllowedOrigin } from '@/lib/security';
import { ADMIN_COOKIE_NAME, createAdminSessionToken } from '@/lib/admin-auth';
import { CLIENT_COOKIE_NAME, createClientSessionToken } from '@/lib/client-auth';
import { POST as paymentWebhookPOST } from '@/app/api/webhooks/payment/route';
import { GET as cronRemindersGET } from '@/app/api/cron/reminders/route';
import { GET as bookingsGET, POST as bookingsPOST } from '@/app/api/bookings/route';
import { POST as leadsPOST } from '@/app/api/leads/route';
import { POST as clientProgressPOST } from '@/app/api/client/progress/route';
import { POST as adminPromosPOST } from '@/app/api/admin/promos/route';

const cookieMap = new Map<string, string>();

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const val = cookieMap.get(name);
      return val ? { name, value: val } : undefined;
    },
  })),
}));

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  cookieMap.clear();
});

describe('QA Bugfix Regression Suite (BUG-07 to BUG-17)', () => {
  it('BUG-07: Payment webhook rejects missing, NaN, zero, or negative transferAmount with 400 and parses underscore memos', async () => {
    process.env.PAYMENT_WEBHOOK_SECRET = 'wh-secret-2026';

    expect(extractTransferCodeFromDescription('MBVCB_12345_PC8K4M2A')).toBe('PC8K4M2A');
    expect(extractTransferCodeFromDescription('NGUYENVANA.PC9B3C4D')).toBe('PC9B3C4D');

    for (const badBody of [
      { content: 'PC8K4M2A', transferAmount: 'not-a-number' },
      { content: 'PC8K4M2A', transferAmount: 0 },
      { content: 'PC8K4M2A', transferAmount: -500000 },
      { content: 'PC8K4M2A' },
    ]) {
      const req = new NextRequest(
        'https://procoaching-ngonguyenthanhdat.vercel.app/api/webhooks/payment',
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: 'Apikey wh-secret-2026',
          },
          body: JSON.stringify(badBody),
        },
      );
      const res = await paymentWebhookPOST(req);
      expect(res.status).toBe(400);
    }
  });

  it('BUG-08: /api/client/progress rejects path traversal loggedAt, invalid calendar dates, and completely empty logs before Blob upload', async () => {
    process.env.AUTH_SECRET = 'qa-regression-secret-2026-long-key';
    const token = createClientSessionToken('11111111-1111-4111-8111-111111111111', '0962708054');
    cookieMap.set(CLIENT_COOKIE_NAME, token!);

    const makeReq = (body: Record<string, unknown>) =>
      new NextRequest('https://procoaching-ngonguyenthanhdat.vercel.app/api/client/progress', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
        },
        body: JSON.stringify(body),
      });

    // Path traversal loggedAt bị chặn 400
    expect((await clientProgressPOST(makeReq({ loggedAt: '../../evil', weightKg: 65 }))).status).toBe(400);
    // Ngày không tồn tại 2026-02-31 bị chặn 400
    expect((await clientProgressPOST(makeReq({ loggedAt: '2026-02-31', weightKg: 65 }))).status).toBe(400);
    // Bản ghi rỗng hoàn toàn bị chặn 400
    expect((await clientProgressPOST(makeReq({ loggedAt: '2026-12-01', notes: '' }))).status).toBe(400);
  });

  it('BUG-09: isValidYmdDate rejects empty & nonexistent calendar dates and GET /api/bookings rejects 2026-02-31', async () => {
    expect(isValidYmdDate('')).toBe(false);
    expect(isValidYmdDate('2026-02-31')).toBe(false);
    expect(isValidYmdDate('2026-13-01')).toBe(false);
    expect(isValidYmdDate('2026-12-01')).toBe(true);
    expect(isValidYmdDate('2028-02-29')).toBe(true);
    expect(Number.isNaN(buildVnDateTime('', 18, 0).getTime())).toBe(true);

    const req = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/bookings?date=2026-02-31',
      { method: 'GET' },
    );
    expect((await bookingsGET(req)).status).toBe(400);
  });

  it('BUG-10: isAllowedOrigin rejects unrelated *.vercel.app origins and Cron fails closed without CRON_SECRET', async () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://procoaching-ngonguyenthanhdat.vercel.app';

    const evilReq = new NextRequest('https://procoaching-ngonguyenthanhdat.vercel.app/api/leads', {
      method: 'POST',
      headers: {
        origin: 'https://evil-attacker.vercel.app',
        host: 'procoaching-ngonguyenthanhdat.vercel.app',
      },
    });
    expect(isAllowedOrigin(evilReq)).toBe(false);

    const goodReq = new NextRequest('https://procoaching-ngonguyenthanhdat.vercel.app/api/leads', {
      method: 'POST',
      headers: {
        origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
        host: 'procoaching-ngonguyenthanhdat.vercel.app',
      },
    });
    expect(isAllowedOrigin(goodReq)).toBe(true);

    // Cron phải từ chối 401 ngay cả khi kẻ tấn công giả mạo header x-vercel-cron: 1
    delete process.env.CRON_SECRET;
    const spoofCron = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/cron/reminders',
      {
        method: 'GET',
        headers: { 'x-vercel-cron': '1' },
      },
    );
    expect((await cronRemindersGET(spoofCron)).status).toBe(401);
  });

  it('BUG-11: POST /api/bookings rejects past timestamps and Sunday slots on the server', async () => {
    delete process.env.DATABASE_URL;
    delete process.env.TURNSTILE_SECRET_KEY;

    const pastReq = new NextRequest('https://procoaching-ngonguyenthanhdat.vercel.app/api/bookings', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
        host: 'procoaching-ngonguyenthanhdat.vercel.app',
        'x-forwarded-for': '203.0.113.50',
      },
      body: JSON.stringify({
        fullName: 'QA Booking',
        phone: '0962708054',
        segment: 'office',
        selectedPackageId: 'goi-cuu-non',
        startsAtIso: '2020-01-01T11:00:00.000Z',
        consentGiven: true,
      }),
    });
    expect((await bookingsPOST(pastReq)).status).toBe(409);

    // Chủ Nhật trong tương lai xa: 2028-01-02 (Sunday) 18:00 VN = 11:00 UTC
    const sundayReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/bookings',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
          'x-forwarded-for': '203.0.113.51',
        },
        body: JSON.stringify({
          fullName: 'QA Sunday',
          phone: '0962708054',
          segment: 'office',
          selectedPackageId: 'goi-cuu-non',
          startsAtIso: '2028-01-02T11:00:00.000Z',
          consentGiven: true,
        }),
      },
    );
    expect((await bookingsPOST(sundayReq)).status).toBe(409);
  });

  it('BUG-13 & BUG-14: /api/admin/promos rejects percent > 50 and malformed JSON returns 400 across routes', async () => {
    process.env.ADMIN_PASSWORD = 'StrongTestPassword2026!';
    process.env.AUTH_SECRET = 'qa-regression-secret-2026-long-key';
    const adminToken = createAdminSessionToken('admin@procoaching.vn');
    cookieMap.set(ADMIN_COOKIE_NAME, adminToken!);

    const badPercentReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/admin/promos',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
        },
        body: JSON.stringify({
          code: 'HUGE90',
          discountType: 'percent',
          discountValue: 90,
          maxUses: 10,
        }),
      },
    );
    expect((await adminPromosPOST(badPercentReq)).status).toBe(400);

    const malformedPromoReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/admin/promos',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
        },
        body: '{invalid-json',
      },
    );
    expect((await adminPromosPOST(malformedPromoReq)).status).toBe(400);

    const malformedLeadReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/leads',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
          'x-forwarded-for': '203.0.113.52',
        },
        body: '{bad',
      },
    );
    expect((await leadsPOST(malformedLeadReq)).status).toBe(400);
  });

  it('BUG-17: calculateScientificTdee safely clamps zero, negative, and NaN inputs without returning NaN or Infinity', () => {
    const res = calculateScientificTdee({
      gender: 'female',
      age: Number.NaN,
      heightCm: 0,
      weightKg: -50,
      activityMultiplier: 1.2,
      goal: 'fat-loss',
      audienceMode: 'office',
    });

    expect(Number.isFinite(res.bmi)).toBe(true);
    expect(Number.isFinite(res.bmr)).toBe(true);
    expect(Number.isFinite(res.tdee)).toBe(true);
    expect(res.targetCalories).toBeGreaterThanOrEqual(1200);
    expect(res.macros.proteinG).toBeGreaterThan(0);
    expect(res.macros.carbsG).toBeGreaterThan(0);
    expect(res.macros.fatG).toBeGreaterThan(0);
  });
});
