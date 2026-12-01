import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { normalizeVietnamesePhone, VIETNAMESE_PHONE_REGEX } from '@/lib/validation';
import {
  checkRateLimit,
  getClientIp,
  isAllowedOrigin,
  parseJsonBody,
  verifyTurnstileToken,
} from '@/lib/security';
import { isValidYmdDate } from '@/lib/booking-rules';
import {
  createTrialBookingRecord,
  getAvailableSlotsForDate,
} from '@/db/operations-repository';
import { escapeHtml, sendRawTelegramHtml } from '@/lib/notifications';

const DateParamSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Định dạng ngày YYYY-MM-DD');

const CreateBookingSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên của bạn.').max(80),
  phone: z
    .string()
    .transform(normalizeVietnamesePhone)
    .refine((v) => VIETNAMESE_PHONE_REGEX.test(v), {
      message: 'Vui lòng nhập số điện thoại Zalo 10 chữ số hợp lệ.',
    }),
  segment: z.enum(['office', 'student']),
  selectedPackageId: z.enum(['goi-cuu-non', 'goi-su-tu']).default('goi-cuu-non'),
  startsAtIso: z.string().datetime('Khung giờ chưa hợp lệ.'),
  note: z.string().trim().max(400).optional().default(''),
  consentGiven: z.literal(true, {
    error: 'Vui lòng đồng ý Chính sách bảo mật dữ liệu trước khi đặt lịch.',
  }),
  turnstileToken: z.string().max(2048).optional().default(''),
  websiteUrl: z.string().max(200).optional().default(''),
});

export async function GET(request: NextRequest) {
  const dateParam = request.nextUrl.searchParams.get('date') || '';
  if (!DateParamSchema.safeParse(dateParam).success || !isValidYmdDate(dateParam)) {
    return NextResponse.json(
      { ok: false, error: 'Thiếu hoặc sai ngày hợp lệ (YYYY-MM-DD).' },
      { status: 400 },
    );
  }

  const data = await getAvailableSlotsForDate(dateParam);
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    }

    const clientIp = getClientIp(request);
    const rl = await checkRateLimit(`booking:${clientIp}`, 5, 600);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.' },
        { status: 429 },
      );
    }

    const rawBody = await parseJsonBody(request);
    if (!rawBody) {
      return NextResponse.json(
        { ok: false, error: 'Dữ liệu đặt lịch không đúng định dạng JSON.' },
        { status: 400 },
      );
    }
    if (typeof rawBody.websiteUrl === 'string' && rawBody.websiteUrl.trim()) {
      return NextResponse.json({ ok: true, delivered: true });
    }

    const parsed = CreateBookingSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Thông tin đặt lịch chưa hợp lệ.' },
        { status: 400 },
      );
    }

    const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken, clientIp);
    if (!turnstile.ok) {
      return NextResponse.json({ ok: false, error: turnstile.error }, { status: 400 });
    }

    const record = await createTrialBookingRecord(parsed.data);
    if (!record.ok) {
      return NextResponse.json({ ok: false, error: record.error }, { status: 409 });
    }

    const timeVN = new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date(parsed.data.startsAtIso));

    const tgMessage = [
      `<b>📅 LỊCH HẸN TẬP THỬ / TƯ VẤN MỚI (90 PHÚT)</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `• <b>Khách hàng:</b> ${escapeHtml(parsed.data.fullName)}`,
      `• <b>SĐT Zalo:</b> <code>${escapeHtml(parsed.data.phone)}</code>`,
      `• <b>Tệp:</b> ${parsed.data.segment === 'student' ? 'Sinh viên (-20%)' : 'Dân văn phòng'}`,
      `• <b>Khung giờ chọn:</b> <b>${escapeHtml(timeVN)}</b>`,
      `• <b>Gói quan tâm:</b> ${parsed.data.selectedPackageId === 'goi-su-tu' ? 'Gói Sư Tử' : 'Gói Cừu Non'}`,
      parsed.data.note ? `• <b>Ghi chú:</b> ${escapeHtml(parsed.data.note)}` : null,
      `━━━━━━━━━━━━━━━━━━`,
      `👉 <a href="https://zalo.me/${encodeURIComponent(parsed.data.phone)}">Nhắn Zalo Xác Nhận Lịch Ngay</a>`,
    ]
      .filter(Boolean)
      .join('\n');

    const tgStatus = await sendRawTelegramHtml(tgMessage);
    const delivered = record.savedToDb || tgStatus === 'sent';

    return NextResponse.json({ ok: true, delivered, bookingId: record.bookingId });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Không thể đặt lịch lúc này. Vui lòng nhắn Zalo trực tiếp nhé!' },
      { status: 500 },
    );
  }
}
