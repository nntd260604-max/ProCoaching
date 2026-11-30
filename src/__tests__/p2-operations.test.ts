import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buildVnDateTime,
  canRescheduleSession,
  computeDaySlots,
  computePackageDates,
} from '@/lib/booking-rules';
import {
  buildVietQrImageUrl,
  extractTransferCodeFromDescription,
  generateTransferCode,
} from '@/lib/vietqr';
import { POST as paymentWebhookPOST } from '@/app/api/webhooks/payment/route';
import { GET as cronRemindersGET } from '@/app/api/cron/reminders/route';

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe('Booking 90-Minute Rules & 4-Hour Reschedule Policy (P2.3 + P2.4)', () => {
  it('generates 90-minute VN slots and marks conflicting intervals as booked', () => {
    const fakeNow = buildVnDateTime('2026-12-10', 4, 0); // 04:00 sáng VN
    const booked18h = buildVnDateTime('2026-12-10', 18, 0);

    const slots = computeDaySlots({
      dateYmd: '2026-12-10',
      isOpen: true,
      startHour: 6,
      endHour: 21,
      bookedIntervals: [{ startsAt: booked18h, durationMinutes: 90 }],
      now: fakeNow,
    });

    const slot18 = slots.find((s) => s.labelVN === '18:00 – 19:30');
    const slot1630 = slots.find((s) => s.labelVN === '16:30 – 18:00');
    expect(slot18?.available).toBe(false);
    expect(slot18?.reason).toBe('booked');
    expect(slot1630?.available).toBe(true);
  });

  it('enforces minimum 4-hour notice before rescheduling a session', () => {
    const sessionTime = new Date('2026-12-15T11:00:00.000Z'); // 18:00 VN
    const fiveHoursBefore = new Date('2026-12-15T06:00:00.000Z');
    const twoHoursBefore = new Date('2026-12-15T09:00:00.000Z');

    expect(canRescheduleSession(sessionTime, fiveHoursBefore).allowed).toBe(true);
    expect(canRescheduleSession(sessionTime, twoHoursBefore).allowed).toBe(false);
  });

  it('computes 45-day validity for Goi Cuu Non and 60-day validity for Goi Su Tu', () => {
    const start = new Date('2026-12-01T00:00:00.000Z');
    const cuuNon = computePackageDates('goi-cuu-non', start);
    const suTu = computePackageDates('goi-su-tu', start);

    expect(cuuNon.startDate).toBe('2026-12-01');
    expect(cuuNon.expiresAt).toBe('2027-01-15');
    expect(suTu.expiresAt).toBe('2027-01-30');
  });
});

describe('VietQR Payment Generation, Matching & Security (P2.5 + P2.6)', () => {
  it('generates valid PCxxxxxx transfer codes and extracts them from messy bank memos', () => {
    const code = generateTransferCode();
    expect(code).toMatch(/^PC[A-Z0-9]{6}$/);

    const extracted = extractTransferCodeFromDescription(
      'MBVCB.9928172.NGUYEN VAN A chuyen khoan pc8k4m2a hoc phi pt',
    );
    expect(extracted).toBe('PC8K4M2A');
    expect(extractTransferCodeFromDescription('Chuyen tien an trua')).toBeNull();
  });

  it('builds VietQR URL when bank env vars are configured', () => {
    process.env.VIETQR_BANK_BIN = '970422';
    process.env.VIETQR_ACCOUNT_NO = '0962708054';
    process.env.VIETQR_ACCOUNT_NAME = 'NGO NGUYEN THANH DAT';

    const url = buildVietQrImageUrl({ amountVnd: 1280000, transferCode: 'PC9A2B3C' });
    expect(url).toContain('https://img.vietqr.io/image/970422-0962708054-compact2.png');
    expect(url).toContain('amount=1280000');
    expect(url).toContain('addInfo=PC9A2B3C');
  });

  it('rejects unauthorized payment webhooks and cron calls with HTTP 401', async () => {
    process.env.PAYMENT_WEBHOOK_SECRET = 'sepay-secret-123';
    process.env.CRON_SECRET = 'cron-secret-456';

    const badWebhookReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/webhooks/payment',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: 'Apikey wrong-secret',
        },
        body: JSON.stringify({ content: 'PC8K4M2A', transferAmount: 1600000 }),
      },
    );
    expect((await paymentWebhookPOST(badWebhookReq)).status).toBe(401);

    const badCronReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/cron/reminders',
      { method: 'GET' },
    );
    expect((await cronRemindersGET(badCronReq)).status).toBe(401);
  });
});
