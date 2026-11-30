import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createClientSessionToken,
  generateClientPortalPin,
  verifyClientSessionToken,
} from '@/lib/client-auth';
import { applyPromoDiscount } from '@/db/growth-repository';
import {
  formatZaloZnsPhone,
  isZaloZnsConfigured,
  sendZaloZnsReminder,
} from '@/lib/zalo-zns';
import { getArticleBySlug, KNOWLEDGE_ARTICLES } from '@/data/articles';
import { POST as clientProgressPOST } from '@/app/api/client/progress/route';
import { POST as adminPromosPOST } from '@/app/api/admin/promos/route';

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    get: () => undefined,
  })),
}));

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe('Client Portal Auth & PIN Security (P3.1)', () => {
  it('generates 6-digit numeric portal PINs', () => {
    for (let i = 0; i < 10; i++) {
      const pin = generateClientPortalPin();
      expect(pin).toMatch(/^\d{6}$/);
    }
  });

  it('signs, validates, and rejects tampered or expired client session tokens', () => {
    process.env.AUTH_SECRET = 'client-portal-hmac-secret-test-2026';
    const now = 1_750_000_000_000;

    const token = createClientSessionToken('client-uuid-1', '0962708054', now);
    expect(token).toBeTruthy();

    expect(verifyClientSessionToken(token!, now + 1000)).toEqual({
      valid: true,
      clientId: 'client-uuid-1',
      phone: '0962708054',
    });

    // Chữ ký bị sửa
    const tampered = token!.slice(0, -3) + 'abc';
    expect(verifyClientSessionToken(tampered, now + 1000)).toEqual({ valid: false });

    // Hết hạn sau 31 ngày
    expect(verifyClientSessionToken(token!, now + 31 * 86400 * 1000)).toEqual({ valid: false });
  });
});

describe('Growth: Promo Discounts, Zalo ZNS & SEO Knowledge Articles (P4.3–P4.5)', () => {
  it('caps percent promo discounts at 50% and floors fixed_vnd discounts at 0', () => {
    expect(applyPromoDiscount(1600000, 'percent', 10)).toBe(1440000);
    expect(applyPromoDiscount(1600000, 'percent', 80)).toBe(800000);
    expect(applyPromoDiscount(1600000, 'fixed_vnd', 150000)).toBe(1450000);
    expect(applyPromoDiscount(100000, 'fixed_vnd', 500000)).toBe(0);
    expect(applyPromoDiscount(1600000, 'fixed_vnd', 0)).toBe(1600000);
  });

  it('normalizes Vietnamese phone numbers to 84... for Zalo ZNS and skips safely when unconfigured', async () => {
    expect(formatZaloZnsPhone('0962.708.054')).toBe('84962708054');
    expect(formatZaloZnsPhone('+84 962 708 054')).toBe('84962708054');

    delete process.env.ZALO_OA_ACCESS_TOKEN;
    delete process.env.ZALO_ZNS_TEMPLATE_ID;
    expect(isZaloZnsConfigured()).toBe(false);

    const status = await sendZaloZnsReminder({
      phone: '0962708054',
      clientName: 'Nguyễn Văn A',
      sessionTimeVN: '18:00 10/12',
      trackingId: 'test_track_1',
    });
    expect(status).toBe('skipped');
  });

  it('provides unique SEO knowledge articles with required metadata', () => {
    expect(KNOWLEDGE_ARTICLES.length).toBeGreaterThanOrEqual(3);
    const slugs = new Set(KNOWLEDGE_ARTICLES.map((a) => a.slug));
    expect(slugs.size).toBe(KNOWLEDGE_ARTICLES.length);

    for (const article of KNOWLEDGE_ARTICLES) {
      expect(article.title.length).toBeGreaterThan(15);
      expect(article.excerpt.length).toBeGreaterThan(30);
      expect(article.sections.length).toBeGreaterThan(0);
      expect(getArticleBySlug(article.slug)?.title).toBe(article.title);
    }
  });
});

describe('P3 & P4 Route Protection (HTTP 401 when unauthenticated)', () => {
  it('rejects unauthenticated POST /api/client/progress and POST /api/admin/promos with 401', async () => {
    process.env.AUTH_SECRET = 'route-protection-secret-2026';

    const progressReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/client/progress',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
        },
        body: JSON.stringify({ loggedAt: '2026-12-01', weightKg: 68 }),
      },
    );
    expect((await clientProgressPOST(progressReq)).status).toBe(401);

    const promoReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/admin/promos',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
        },
        body: JSON.stringify({
          code: 'TEST10',
          discountType: 'percent',
          discountValue: 10,
          maxUses: 10,
        }),
      },
    );
    expect((await adminPromosPOST(promoReq)).status).toBe(401);
  });
});
