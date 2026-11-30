import { NextRequest, NextResponse } from 'next/server';
import { LeadSubmissionSchema } from '@/lib/validation';
import { dispatchLeadNotifications } from '@/lib/notifications';

// Bộ giới hạn tần suất gửi theo IP (chống spam lạm dụng API)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 phút
const MAX_REQUESTS_PER_WINDOW = 6;
const ipSubmissionMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = ipSubmissionMap.get(ip) || [];
  const validTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipSubmissionMap.set(ip, validTimestamps);
    return true;
  }

  validTimestamps.push(now);
  ipSubmissionMap.set(ip, validTimestamps);
  return false;
}

export async function POST(request: NextRequest) {
  try {
    const forwardedFor = request.headers.get('x-forwarded-for');
    const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : 'local-client';

    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Bạn đã gửi yêu cầu quá nhiều lần liên tiếp. Vui lòng thử lại sau ít phút hoặc nhắn trực tiếp qua Zalo.',
        },
        { status: 429 },
      );
    }

    const rawBody = await request.json();

    // Kiểm tra bẫy Honeypot chống bot tự động
    if (rawBody && typeof rawBody.websiteUrl === 'string' && rawBody.websiteUrl.trim().length > 0) {
      return NextResponse.json({ ok: true, botFiltered: true });
    }

    const parsed = LeadSubmissionSchema.safeParse(rawBody);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Thông tin đăng ký chưa hợp lệ.';
      return NextResponse.json({ ok: false, error: firstError }, { status: 400 });
    }

    const delivery = await dispatchLeadNotifications(parsed.data);

    return NextResponse.json({
      ok: true,
      delivery,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Không thể xử lý dữ liệu lúc này. Vui lòng thử lại hoặc liên hệ trực tiếp Zalo.',
      },
      { status: 500 },
    );
  }
}
