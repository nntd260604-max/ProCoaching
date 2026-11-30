import { NextRequest, NextResponse } from 'next/server';
import { LeadSubmissionSchema } from '@/lib/validation';
import { dispatchLeadNotifications } from '@/lib/notifications';
import { createLeadInDb } from '@/db/leads-repository';
import {
  checkRateLimit,
  getClientIp,
  isAllowedOrigin,
  verifyTurnstileToken,
} from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: 'Nguồn truy cập không hợp lệ.' },
        { status: 403 },
      );
    }

    const clientIp = getClientIp(request);
    const rateCheck = await checkRateLimit(`lead:${clientIp}`, 6, 600);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Bạn đã gửi yêu cầu quá nhiều lần liên tiếp. Vui lòng thử lại sau ít phút hoặc nhắn trực tiếp qua Zalo.',
        },
        { status: 429 },
      );
    }

    const rawBody = await request.json();

    // Bẫy Honeypot chống bot tự động
    if (rawBody && typeof rawBody.websiteUrl === 'string' && rawBody.websiteUrl.trim().length > 0) {
      return NextResponse.json({ ok: true, delivered: true });
    }

    const parsed = LeadSubmissionSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Thông tin đăng ký chưa hợp lệ.';
      return NextResponse.json({ ok: false, error: firstError }, { status: 400 });
    }

    // Xác thực Cloudflare Turnstile (tự kích hoạt khi đã cài TURNSTILE_SECRET_KEY)
    const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken, clientIp);
    if (!turnstile.ok) {
      return NextResponse.json({ ok: false, error: turnstile.error }, { status: 400 });
    }

    // Bước 1: Ghi vào Postgres Database trước (nguồn sự thật bền vững số 1)
    const dbResult = await createLeadInDb(parsed.data);

    // Bước 2: Gửi thông báo song song Telegram + Google Sheets (bản sao phụ)
    const notifyResult = await dispatchLeadNotifications(parsed.data);

    const delivered = dbResult.status === 'saved' || notifyResult.delivered;

    return NextResponse.json({
      ok: true,
      delivered,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Không thể xử lý dữ liệu lúc này. Vui lòng nhắn trực tiếp qua Zalo để được hỗ trợ ngay.',
      },
      { status: 500 },
    );
  }
}
