import { NextRequest, NextResponse } from 'next/server';
import { LeadSubmissionSchema } from '@/lib/validation';
import { dispatchLeadNotifications } from '@/lib/notifications';
import { createLeadInDb } from '@/db/leads-repository';
import { isDatabaseConfigured } from '@/db';
import { incrementPromoCodeUse, validatePromoCode } from '@/db/growth-repository';
import {
  checkRateLimit,
  getClientIp,
  isAllowedOrigin,
  parseJsonBody,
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

    const rawBody = await parseJsonBody(request);
    if (!rawBody) {
      return NextResponse.json(
        { ok: false, error: 'Dữ liệu đăng ký không đúng định dạng JSON.' },
        { status: 400 },
      );
    }

    // Bẫy Honeypot chống bot tự động
    if (typeof rawBody.websiteUrl === 'string' && rawBody.websiteUrl.trim().length > 0) {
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

    // Kiểm tra & giữ lượt mã ưu đãi theo kiểu atomic (chống race condition vượt maxUses BUG-13)
    let verifiedPromoCode = parsed.data.promoCodeUsed;
    if (verifiedPromoCode && isDatabaseConfigured()) {
      const promoCheck = await validatePromoCode(verifiedPromoCode);
      if (!promoCheck.valid) {
        return NextResponse.json(
          { ok: false, error: promoCheck.error || 'Mã ưu đãi không hợp lệ.' },
          { status: 400 },
        );
      }
      verifiedPromoCode = promoCheck.code || verifiedPromoCode;
      const claimed = await incrementPromoCodeUse(verifiedPromoCode);
      if (!claimed) {
        return NextResponse.json(
          { ok: false, error: 'Mã ưu đãi vừa hết lượt sử dụng. Bạn có thể bỏ trống mã để tiếp tục đăng ký.' },
          { status: 400 },
        );
      }
    }

    const leadData = { ...parsed.data, promoCodeUsed: verifiedPromoCode };

    // Bước 1: Ghi vào Postgres Database trước (nguồn sự thật bền vững số 1)
    const dbResult = await createLeadInDb(leadData);

    // Bước 2: Gửi thông báo song song Telegram + Google Sheets (bản sao phụ)
    const notifyResult = await dispatchLeadNotifications(leadData);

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
