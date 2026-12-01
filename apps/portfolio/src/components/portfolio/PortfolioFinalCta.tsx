'use client';

import React from 'react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl, type RegistrationSegment } from '@/lib/coaching-app-url';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

interface PortfolioFinalCtaProps {
  defaultSegment?: RegistrationSegment;
}

const ONBOARDING_STEPS = [
  {
    step: '01',
    title: 'Chọn Gói & Gửi Mục Tiêu',
    desc: 'Mở Web App ProCoaching riêng biệt để chọn Gói Cừu Non (16 buổi) hoặc Gói Sư Tử (24 buổi). Chỉ số TDEE / tư thế được tự động mang theo.',
  },
  {
    step: '02',
    title: 'Chốt Lịch 90p & Thanh Toán Minh Bạch',
    desc: 'Chọn khung giờ tập thử trực tiếp tại 100 Bàu Bàng hoặc xác nhận qua Zalo 0962.708.054 cùng mã VietQR chính chủ.',
  },
  {
    step: '03',
    title: 'Vào Web App Lịch Tập & Ăn Uống',
    desc: 'Nhận tài khoản Cổng Học Viên để theo dõi giáo án tập, thực đơn & Macro ăn uống, biểu đồ cân nặng và chủ động dời lịch trước 4 giờ.',
  },
];

export function PortfolioFinalCta({ defaultSegment = 'office' }: PortfolioFinalCtaProps) {
  const registerUrl = buildCoachingAppUrl({
    path: '/dang-ky',
    segment: defaultSegment === 'student' ? 'student' : undefined,
  });
  const scheduleUrl = buildCoachingAppUrl({
    path: '/dang-ky',
    segment: defaultSegment === 'student' ? 'student' : undefined,
    tab: 'schedule',
  });
  const portalUrl = buildCoachingAppUrl({ path: '/hoc-vien/login' });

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
                  Web App Đăng Ký &amp; Lịch Tập Ăn Uống Riêng Biệt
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
                    ? 'Chuyển sang Web App ProCoaching để áp dụng ngay ưu đãi Sinh viên -20% (chỉ từ 76.000đ/buổi 90p), chọn lịch tập thử và nhận lộ trình tập luyện & dinh dưỡng riêng.'
                    : 'Bấm bên dưới để chuyển sang Web App ProCoaching — nơi bạn đăng ký gói 1:1, chọn khung giờ tập thử 90 phút và quản lý toàn bộ lịch tập, thực đơn ăn uống của mình.'}
                </p>
              </div>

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

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={registerUrl}
                  className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-sm sm:text-base shadow-[0_12px_35px_rgba(16,185,129,0.35)] transition-all hover:-translate-y-0.5"
                >
                  {defaultSegment === 'student'
                    ? 'Đăng Ký Gói Sinh Viên (-20%)'
                    : 'Mở Web Đăng Ký Gói Tập 1:1'}
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={scheduleUrl}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm sm:text-base transition-all hover:-translate-y-0.5"
                >
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  Chọn Khung Giờ Tập Thử 90p
                </a>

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
                <a
                  href={portalUrl}
                  className="text-emerald-400 hover:text-emerald-300 font-bold underline underline-offset-4"
                >
                  Đã là học viên? Mở Cổng Lịch Tập &amp; Ăn Uống ↗
                </a>
              </div>
            </DepthLayer>
          </Tilt3DCard>
        </div>
      </div>
    </Scroll3DSection>
  );
}
