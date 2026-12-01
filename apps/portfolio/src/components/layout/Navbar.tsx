'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === '/';
  const registerAppUrl = buildCoachingAppUrl({
    path: '/dang-ky',
    segment: pathname === '/sinh-vien' ? 'student' : undefined,
  });

  const navLinks = [
    { href: isHome ? '#ho-so' : '/#ho-so', label: 'Hồ sơ', matchPath: '/' },
    {
      href: isHome ? '#nang-luc-chuyen-mon' : '/#nang-luc-chuyen-mon',
      label: 'Năng lực',
      matchPath: '',
    },
    {
      href: isHome ? '#lo-trinh-90-phut' : '/#lo-trinh-90-phut',
      label: 'Lộ trình 90p',
      matchPath: '',
    },
    {
      href: isHome ? '#goi-huan-luyen' : '/#goi-huan-luyen',
      label: 'Gói tập 1:1',
      matchPath: '',
    },
    { href: isHome ? '#cong-cu-tdee' : '/#cong-cu-tdee', label: 'Tính TDEE', matchPath: '' },
    { href: '/kien-thuc', label: 'Kiến thức', matchPath: '/kien-thuc' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#050914]/90 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-9 h-9 rounded-full overflow-hidden border border-emerald-400/50 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
            <Image
              src={PT_PROFILE.avatarImage}
              alt={PT_PROFILE.fullName}
              fill
              sizes="36px"
              className="object-cover object-center"
            />
          </div>
          <div>
            <div className="text-base font-extrabold text-white tracking-tight leading-none group-hover:text-emerald-300 transition-colors">
              {PT_PROFILE.brandName}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 font-bold mt-1">
              {PT_PROFILE.slogan}
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5 bg-white/[0.06] p-1 rounded-full border border-white/10">
          {navLinks.map((item) => {
            const isActive =
              item.matchPath !== '' &&
              (item.matchPath === '/'
                ? pathname === '/'
                : pathname === item.matchPath || pathname.startsWith(`${item.matchPath}/`));
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center shrink-0">
          <a
            href={registerAppUrl}
            className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-extrabold transition-all shadow-[0_4px_20px_rgba(16,185,129,0.3)]"
          >
            Đăng Ký 1:1
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-full border border-white/15 bg-white/5 text-white"
          aria-label="Mở menu điều hướng"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="lg:hidden bg-[#070d1b] border-b border-white/10 px-4 pt-2 pb-5 space-y-1.5">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-2xl text-sm font-bold text-slate-200 hover:bg-white/10 hover:text-emerald-300"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2">
            <a
              href={registerAppUrl}
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 text-xs font-extrabold"
            >
              Mở Web Đăng Ký 1:1
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
