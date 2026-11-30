'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';

const FUNNEL_PATHS = new Set(['/', '/dan-van-phong', '/sinh-vien']);

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const ctaHref = FUNNEL_PATHS.has(pathname) ? '#dang-ky-tu-van' : '/#dang-ky-tu-van';

  const navLinks = [
    { href: '/', label: 'Trang chủ' },
    { href: '/dan-van-phong', label: 'Văn Phòng' },
    { href: '/sinh-vien', label: 'Sinh Viên -20%' },
    { href: '/kien-thuc', label: 'Kiến thức' },
    { href: '/dat-lich', label: 'Đặt lịch 90p' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-slate-200/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 rounded-full overflow-hidden border border-slate-300 shadow-xs">
            <Image
              src={PT_PROFILE.avatarImage}
              alt={PT_PROFILE.fullName}
              fill
              sizes="36px"
              className="object-cover object-center"
            />
          </div>
          <div>
            <div className="text-base font-extrabold text-slate-950 tracking-tight leading-none">
              {PT_PROFILE.brandName}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 font-bold mt-1">
              {PT_PROFILE.slogan}
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-full border border-slate-200/70">
          {navLinks.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href={ctaHref}
            className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all"
          >
            Đăng Ký 1:1
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-full border border-slate-200 text-slate-800"
          aria-label="Mở menu điều hướng"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-5 space-y-1.5">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-2xl text-sm font-bold ${
                pathname === item.href ? 'bg-slate-950 text-white' : 'text-slate-700'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={ctaHref}
            onClick={() => setMobileOpen(false)}
            className="block text-center mt-2 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-bold"
          >
            Đăng Ký Tập 1:1
          </Link>
        </div>
      ) : null}
    </header>
  );
}
