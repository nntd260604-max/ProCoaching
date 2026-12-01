'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarCheck, MessageCircle } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';

const FUNNEL_PATHS = new Set(['/', '/dan-van-phong', '/sinh-vien']);

export function FloatingActions() {
  const pathname = usePathname();

  // Không hiện thanh nổi ở trang Cảm ơn, Chính sách bảo mật, Admin, Cổng Học Viên & VietQR
  if (
    pathname === '/cam-on' ||
    pathname === '/chinh-sach-bao-mat' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/hoc-vien') ||
    pathname.startsWith('/thanh-toan')
  ) {
    return null;
  }

  const zaloUrl = `https://zalo.me/${PT_PROFILE.zaloPhone}`;
  const ctaHref = FUNNEL_PATHS.has(pathname) ? '#dang-ky-tu-van' : '/#dang-ky-tu-van';

  return (
    <>
      {/* Desktop Floating Action Buttons */}
      <div className="hidden md:flex fixed bottom-6 right-12 z-40 flex-col gap-3">
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold shadow-lg shadow-sky-600/25 transition-all"
        >
          <MessageCircle className="w-4 h-4" />
          Chat Zalo {PT_PROFILE.shortName}
        </a>
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg shadow-slate-900/25 transition-all"
        >
          <CalendarCheck className="w-4 h-4 text-emerald-400" />
          Đặt Lịch Tư Vấn 1:1
        </Link>
      </div>

      {/* Mobile Thumb-Zone Sticky Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 shadow-2xl">
        <div className="grid grid-cols-12 gap-2.5 max-w-md mx-auto">
          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="col-span-5 py-3 px-3 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            Nhắn Zalo
          </a>
          <Link
            href={ctaHref}
            className="col-span-7 py-3 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            Đăng Ký Tư Vấn 1:1
          </Link>
        </div>
      </div>
    </>
  );
}
