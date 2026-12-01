import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, UserCheck } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { getPortfolioBaseUrl } from '@/lib/portfolio-url';

export default function NotFound() {
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 min-h-[70vh] flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-[2rem] border border-slate-200 p-8 text-center shadow-xl space-y-5">
        <div className="font-mono text-5xl font-black text-emerald-600">404</div>
        <h1 className="text-2xl font-extrabold text-slate-950">Không tìm thấy trang này</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Đường dẫn không tồn tại trên hệ thống Web App <strong>{PT_PROFILE.brandName}</strong>.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-slate-950 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
          >
            <Calendar className="w-4 h-4" /> Đăng Ký &amp; Lịch 90p
          </Link>
          <Link
            href="/hoc-vien/login"
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors"
          >
            <UserCheck className="w-4 h-4" /> Cổng Học Viên
          </Link>
        </div>
        <div className="pt-1">
          <a
            href={getPortfolioBaseUrl()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-emerald-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại trang Portfolio {PT_PROFILE.shortName}
          </a>
        </div>
      </div>
    </section>
  );
}
