import React from 'react';
import Link from 'next/link';
import { ExternalLink, MapPin, Phone } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';

export function Footer() {
  const registerUrl = buildCoachingAppUrl({ path: '/dang-ky' });
  const scheduleUrl = buildCoachingAppUrl({ path: '/dang-ky', tab: 'schedule' });
  const portalUrl = buildCoachingAppUrl({ path: '/hoc-vien/login' });

  return (
    <footer className="bg-slate-950 text-slate-400 pt-12 pb-28 md:pb-12 border-t border-slate-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="text-xl font-extrabold text-white tracking-tight">
              {PT_PROFILE.brandName}
            </span>
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-bold">
              • {PT_PROFILE.slogan}
            </span>
          </div>
          <div className="text-xs sm:text-sm text-slate-300 font-semibold">
            Founder &amp; Coach trực tiếp: {PT_PROFILE.fullName}
          </div>
          <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            {PT_PROFILE.address}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm">
            <a
              href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white font-semibold hover:text-emerald-400 inline-flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              Zalo / SĐT: {PT_PROFILE.displayPhone}
            </a>
            <a
              href={PT_PROFILE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white font-semibold hover:text-emerald-400 inline-flex items-center gap-1.5"
            >
              Facebook Chính Chủ
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-300">
          <Link href="/" className="hover:text-emerald-400">
            Portfolio
          </Link>
          <Link href="/dan-van-phong" className="hover:text-emerald-400">
            Dân Văn Phòng
          </Link>
          <Link href="/sinh-vien" className="hover:text-emerald-400">
            Sinh Viên (-20%)
          </Link>
          <Link href="/kien-thuc" className="hover:text-emerald-400">
            Kiến thức
          </Link>
          <a href={registerUrl} className="text-emerald-400 hover:text-emerald-300 font-bold">
            Đăng Ký 1:1 ↗
          </a>
          <a href={scheduleUrl} className="hover:text-emerald-400">
            Đặt lịch 90p ↗
          </a>
          <a href={portalUrl} className="hover:text-emerald-400">
            Cổng Học Viên ↗
          </a>
          <Link href="/chinh-sach-bao-mat" className="hover:text-emerald-400">
            Chính sách bảo mật
          </Link>
        </div>
      </div>
    </footer>
  );
}
