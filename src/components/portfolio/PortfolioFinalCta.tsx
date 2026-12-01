'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildRegistrationUrl, type RegistrationSegment } from '@/lib/registration-params';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

interface PortfolioFinalCtaProps {
  defaultSegment?: RegistrationSegment;
}

const ONBOARDING_STEPS = [
  {
    step: '01',
    title: 'Chọn Gói & Gửi Mục Tiêu',
    desc: 'Chọn Gói Cừu Non (16 buổi) hoặc Gói Sư Tử (24 buổi). Các chỉ số TDEE / tư thế bạn vừa tính được tự động mang sang.',
  },
  {
    step: '02',
    title: 'Chốt Lịch 90p & Thanh Toán Minh Bạch',
    desc: 'Chọn khung giờ trực tiếp tại 100 Bàu Bàng hoặc xác nhận qua Zalo 0962.708.054 cùng mã VietQR chính chủ.',
  },
  {
    step: '03',
    title: 'Mở Cổng Học Viên & Bắt Đầu Tập',
    desc: 'Nhận tài khoản riêng xem giáo án, mục tiêu Macro dinh dưỡng, biểu đồ cân nặng và chủ động dời lịch trước 4 giờ.',
  },
];

export function PortfolioFinalCta({ defaultSegment = 'office' }: PortfolioFinalCtaProps) {
  const registerHref = buildRegistrationUrl({
    segment: defaultSegment === 'student' ? 'student' : undefined,
  });
  const scheduleHref = buildRegistrationUrl({
    segment: defaultSegment === 'student' ? 'student' : undefined,
    tab: 'schedule',
  });

  return (
    <Scroll3DSection className="relative overflow-hidden bg-[#050914] text-white py-20 md:py-28 px-4 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-science-grid opacity-60" />
      <div className="pointer-events-none absolute -top-28 left-1/4 w-[28rem] h-[28rem] rounded-full bg-emerald-500/20 blur-[120px] animate-aurora" />
      <div className="pointer-events-none absolute -bottom-28 right-1/4 w-[26rem] h-[26rem] rounded-full bg-cyan-500/15 blur-[120px] animate-aurora" />

      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="p-[2px] rounded-[2.4rem] bg-shine-border shadow-[0_24px_80px_rgba(16,185,129,0.22)]">
          <Tilt3DCard
            intensity={5}
            className="rounded-[2.3rem] bg-[#070d1b]/95 backdrop-blur-xl p-7 sm:p-11 md:p-14 border border-white/10"
          >
            <DepthLayer depth={22} className="space-y-8">
              <div className="text-center max-w-2xl mx-auto space-y-4">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Cổng Đăng Ký Huấn Luyện 1:1 Chính Thức
                </span>

                <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-[1.16] text-white">
                  Sẵn Sàng Bắt Đầu Lộ Trình Khoa Học Cùng{' '}
                  <span className="bg-gradient-to-r from-emerald-400 via-teal-200 to-cyan-400 bg-clip-text text-transparent">
                    {PT_PROFILE.shortName}
                  </span>
                  ?
                </h2>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {defaultSegment === 'student'
                    ? 'Trang đăng ký riêng biệt hỗ trợ áp dụng ngay ưu đãi Sinh viên -20% (chỉ từ 76.000đ/buổi 90p), chọn lịch tập thử và gửi thẳng hồ sơ về hệ thống quản lý của mình.'
                    : 'Toàn bộ quy trình đăng ký gói tập, chọn khung giờ tập thử 90 phút và theo dõi giáo án được tách sang không gian làm việc riêng — gọn gàng, bảo mật và gửi thẳng vào hồ sơ của mình.'}
                </p>
              </div>

              {/* 3 bước minh bạch sau khi bấm chuyển trang */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ONBOARDING_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl bg-white/[0.04] border border-white/10 hover:border-emerald-400/40 p-5 space-y-2 transition-colors"
                  >
                    <span className="font-mono text-lg font-black text-emerald-400">
                      {item.step}
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Khối nút hành động chuyển sang Không gian Web App (/dang-ky) */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  href={registerHref}
                  className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-sm sm:text-base shadow-[0_12px_35px_rgba(16,185,129,0.35)] transition-all hover:-translate-y-0.5"
                >
                  {defaultSegment === 'student'
                    ? 'Đăng Ký Gói Sinh Viên (-20%)'
                    : 'Mở Trang Đăng Ký Gói Tập 1:1'}
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href={scheduleHref}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm sm:text-base transition-all hover:-translate-y-0.5"
                >
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  Chọn Khung Giờ Tập Thử 90p
                </Link>

                <a
                  href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-200 font-bold text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-sky-400" />
                  Nhắn Zalo {PT_PROFILE.displayPhone}
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 border-t border-white/10 text-[11px] sm:text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  100% Kèm riêng 1:1 bởi {PT_PROFILE.fullName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Không ghép nhóm • Không bán chéo dữ liệu
                </span>
                <Link
                  href="/hoc-vien/login"
                  className="text-emerald-400 hover:text-emerald-300 font-bold underline underline-offset-4"
                >
                  Đã là học viên? Mở Cổng Học Viên →
                </Link>
              </div>
            </DepthLayer>
          </Tilt3DCard>
        </div>
      </div>
    </Scroll3DSection>
  );
}
