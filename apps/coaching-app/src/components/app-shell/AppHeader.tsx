'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  CalendarCheck,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildPortfolioUrl, getPortfolioBaseUrl } from '@/lib/portfolio-url';

export function AppHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const portfolioUrl = getPortfolioBaseUrl();
  const isRegistrationArea = pathname === '/' || pathname === '/dang-ky' || pathname === '/dat-lich';
  const isPortalArea = pathname.startsWith('/hoc-vien');
  const isAdminArea = pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-slate-200 shadow-2xs">
            <Image
              src={PT_PROFILE.avatarImage}
              alt={PT_PROFILE.fullName}
              fill
              sizes="36px"
              className="object-cover object-center"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold text-slate-950 tracking-tight leading-none group-hover:text-emerald-700 transition-colors">
                {PT_PROFILE.brandName} App
              </span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold uppercase text-emerald-700">
                {isAdminArea ? 'Coach CRM' : 'Lịch Tập & Ăn Uống'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-0.5">
              Đăng ký 1:1 · Lịch tập 90p · Thực đơn &amp; Giáo án
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-full border border-slate-200/80">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              isRegistrationArea
                ? 'bg-slate-950 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-white'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            Đăng Ký &amp; Lịch 90p
          </Link>
          <Link
            href="/hoc-vien"
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              isPortalArea
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950 hover:bg-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Cổng Học Viên (Lịch &amp; Ăn Uống)
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <a
            href={portfolioUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-950 hover:text-white hover:border-slate-950 text-slate-700 text-xs font-bold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Xem Portfolio
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800"
          aria-label="Mở điều hướng ứng dụng"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold ${
              isRegistrationArea ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-800'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            Đăng Ký &amp; Đặt Lịch 90p
          </Link>
          <Link
            href="/hoc-vien"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold ${
              isPortalArea ? 'bg-emerald-600 text-white' : 'bg-slate-50 text-slate-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Cổng Học Viên (Lịch tập &amp; Ăn uống)
          </Link>
          <a
            href={portfolioUrl}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang Portfolio
          </a>
        </div>
      ) : null}
    </header>
  );
}

export function AppFooter() {
  const portfolioUrl = getPortfolioBaseUrl();
  const privacyUrl = buildPortfolioUrl('/chinh-sach-bao-mat');

  return (
    <footer className="bg-white border-t border-slate-200/90 py-8 px-4 sm:px-6 text-xs text-slate-500">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>
              {PT_PROFILE.brandName} App • Coach {PT_PROFILE.fullName}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              {PT_PROFILE.address}
            </span>
            <a
              href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-emerald-700"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              Zalo hỗ trợ: {PT_PROFILE.displayPhone}
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-600">
          <a href={portfolioUrl} className="hover:text-emerald-700">
            ← Trang Portfolio
          </a>
          <Link href="/" className="hover:text-emerald-700">
            Đăng ký 1:1
          </Link>
          <Link href="/hoc-vien" className="hover:text-emerald-700">
            Cổng Học Viên
          </Link>
          <a
            href={privacyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-emerald-700"
          >
            Chính sách bảo mật
          </a>
        </div>
      </div>
    </footer>
  );
}
