import { NextRequest, NextResponse } from 'next/server';
import { LeadSubmissionSchema } from '@/lib/validation';
import { dispatchLeadNotifications } from '@/lib/notifications';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 6;
const MAX_TRACKED_IPS = 500;
const ipSubmissionMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  // Dọn dẹp bộ nhớ nếu Map vượt ngưỡng để tránh rò rỉ RAM
  if (ipSubmissionMap.size > MAX_TRACKED_IPS) {
    for (const [key, list] of ipSubmissionMap.entries()) {
      const active = list.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (active.length === 0) {
        ipSubmissionMap.delete(key);
      } else {
        ipSubmissionMap.set(key, active);
      }
    }
  }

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

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) {
    // Cho phép server-side test hoặc trình duyệt cùng nguồn không gửi Origin
    return true;
  }
  try {
    const originUrl = new URL(origin);
    const host = request.headers.get('host') || '';
    if (originUrl.host === host) return true;
    if (originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1') return true;
    if (originUrl.hostname.endsWith('.vercel.app')) return true;

    const configuredSite = process.env.NEXT_PUBLIC_SITE_URL;
    if (configuredSite && originUrl.host === new URL(configuredSite).host) return true;

    return false;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: 'Nguồn truy cập không hợp lệ.' },
        { status: 403 },
      );
    }

    const forwardedFor = request.headers.get('x-forwarded-for');
    const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : 'local-client';

    if (isRateLimited(clientIp)) {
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

    const result = await dispatchLeadNotifications(parsed.data);

    // Không lộ chi tiết cấu hình kênh nội bộ ra trình duyệt (chỉ trả boolean delivered)
    return NextResponse.json({
      ok: true,
      delivered: result.delivered,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Không thể xử lý dữ liệu lúc này. Vui lòng nhắn trực tiếp qua Zalo để được hỗ trợ ngay.',
      },
      { status: 500 },
    );
  }
}
