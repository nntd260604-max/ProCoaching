import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { normalizeVietnamesePhone, VIETNAMESE_PHONE_REGEX } from '@/lib/validation';
import { checkRateLimit, getClientIp, isAllowedOrigin } from '@/lib/security';
import {
  CLIENT_COOKIE_NAME,
  CLIENT_SESSION_TTL_SECONDS,
  createClientSessionToken,
} from '@/lib/client-auth';
import { authenticateClientByPhoneAndPin } from '@/db/portal-repository';

const ClientLoginSchema = z.object({
  phone: z
    .string()
    .transform(normalizeVietnamesePhone)
    .refine((v) => VIETNAMESE_PHONE_REGEX.test(v), {
      message: 'Vui lòng nhập SĐT Zalo 10 chữ số hợp lệ.',
    }),
  pin: z.string().trim().min(4, 'Vui lòng nhập mã PIN 6 chữ số do Coach cấp.').max(12),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    }

    const ip = getClientIp(request);
    const rl = await checkRateLimit(`client_login:${ip}`, 8, 900);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau 15 phút.' },
        { status: 429 },
      );
    }

    const body = await request.json();
    const parsed = ClientLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Thông tin đăng nhập chưa hợp lệ.' },
        { status: 400 },
      );
    }

    const auth = await authenticateClientByPhoneAndPin(parsed.data.phone, parsed.data.pin);
    if (!auth.ok || !auth.clientId || !auth.phone) {
      return NextResponse.json(
        { ok: false, error: 'Số điện thoại hoặc mã truy cập chưa đúng. Hãy kiểm tra lại với Thành Đạt.' },
        { status: 401 },
      );
    }

    const token = createClientSessionToken(auth.clientId, auth.phone);
    if (!token) {
      return NextResponse.json(
        { ok: false, error: 'Hệ thống xác thực chưa được cấu hình (thiếu AUTH_SECRET / ADMIN_PASSWORD).' },
        { status: 503 },
      );
    }

    const response = NextResponse.json({ ok: true, fullName: auth.fullName });
    response.cookies.set(CLIENT_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: CLIENT_SESSION_TTL_SECONDS,
      path: '/',
    });

    return response;
  } catch {
    return NextResponse.json({ ok: false, error: 'Lỗi đăng nhập.' }, { status: 500 });
  }
}
