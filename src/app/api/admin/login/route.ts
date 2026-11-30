import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminAuthConfigured,
  SESSION_TTL_SECONDS,
  verifyAdminCredentials,
} from '@/lib/admin-auth';
import { checkRateLimit, getClientIp, isAllowedOrigin } from '@/lib/security';

const LoginSchema = z.object({
  email: z.string().trim().max(120).optional().default(''),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu quản trị.').max(200),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: 'Nguồn truy cập không hợp lệ.' },
        { status: 403 },
      );
    }

    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Chưa cài đặt biến môi trường ADMIN_PASSWORD trên hệ thống. Vui lòng thiết lập trong Vercel → Environment Variables trước khi đăng nhập.',
        },
        { status: 503 },
      );
    }

    const clientIp = getClientIp(request);
    const rl = await checkRateLimit(`admin_login:${clientIp}`, 5, 900);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Bạn đã nhập sai quá 5 lần. Vui lòng thử lại sau 15 phút.',
        },
        { status: 429 },
      );
    }

    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Thông tin đăng nhập không hợp lệ.' },
        { status: 400 },
      );
    }

    const valid = verifyAdminCredentials(parsed.data.email, parsed.data.password);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: 'Email hoặc mật khẩu quản trị chưa chính xác.' },
        { status: 401 },
      );
    }

    const token = createAdminSessionToken(
      parsed.data.email || process.env.ADMIN_EMAIL || 'admin@procoaching.vn',
    );
    if (!token) {
      return NextResponse.json(
        { ok: false, error: 'Không thể khởi tạo phiên đăng nhập.' },
        { status: 500 },
      );
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_TTL_SECONDS,
      path: '/',
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Lỗi hệ thống khi đăng nhập.' },
      { status: 500 },
    );
  }
}
