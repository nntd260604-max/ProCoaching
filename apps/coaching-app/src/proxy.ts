import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '@/lib/admin-auth';
import { CLIENT_COOKIE_NAME } from '@/lib/client-auth';

/**
 * Next.js 16 Proxy: Bảo vệ sơ bộ cho /admin và /hoc-vien (xác thực HMAC đầy đủ vẫn chạy trên Server).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!adminCookie || !adminCookie.includes('.')) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (pathname.startsWith('/hoc-vien') && pathname !== '/hoc-vien/login') {
    const clientCookie = request.cookies.get(CLIENT_COOKIE_NAME)?.value;
    if (!clientCookie || !clientCookie.includes('.')) {
      return NextResponse.redirect(new URL('/hoc-vien/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/hoc-vien/:path*'],
};
