'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';
import { DepthLayer, Tilt3DCard } from '@/components/motion/Motion3D';

export function PortfolioHero() {
  return (
    <section
      id="ho-so"
      className="relative overflow-hidden bg-[#050914] text-white pt-10 pb-16 md:pt-16 md:pb-24 px-4 sm:px-6"
    >
      {/* Nền lưới tọa độ khoa học + quầng sáng Aurora */}
      <div className="pointer-events-none absolute inset-0 bg-science-grid opacity-70" />
      <div className="pointer-events-none absolute -top-32 -left-24 w-[32rem] h-[32rem] rounded-full bg-emerald-500/20 blur-[120px] animate-aurora" />
      <div className="pointer-events-none absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-cyan-500/15 blur-[120px] animate-aurora" />

      <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Cột trái: Giới thiệu bản thân chính chủ & CTA */}
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-wrap items-center gap-2.5"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-mono font-bold tracking-wider uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              {PT_PROFILE.brandName} • PERSONAL PORTFOLIO
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-[11px] font-mono font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Đang nhận kèm 1:1 trực tiếp
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-white tracking-tight leading-[1.16]"
          >
            Mình là{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-200 to-cyan-400 bg-clip-text text-transparent animate-gradient-text">
              {PT_PROFILE.fullName}
            </span>{' '}
            — Founder tại {PT_PROFILE.brandName},
            <span className="block text-lg sm:text-xl lg:text-[1.45rem] font-bold text-slate-300 mt-3.5 leading-snug">
              Science-based lifter và Nutrition &amp; Training Coach với hơn 3 năm kinh nghiệm.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="text-sm sm:text-base lg:text-lg text-slate-300/90 leading-relaxed max-w-xl"
          >
            Mình trực tiếp đồng hành và tối ưu hóa hành trình thay đổi hình thể của bạn bằng những phương pháp đã được kiểm chứng.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-200 bg-white/[0.06] backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10"
          >
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            {PT_PROFILE.address}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 }}
            className="flex flex-wrap gap-3 pt-1"
          >
            <a
              href="#goi-huan-luyen"
              className="btn-shimmer inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-sm sm:text-base transition-all shadow-[0_10px_30px_rgba(16,185,129,0.35)] hover:-translate-y-0.5"
            >
              Xem 2 Gói Tập 1:1
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href={buildCoachingAppUrl({ path: '/dang-ky', tab: 'schedule' })}
              className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm sm:text-base backdrop-blur-md transition-all hover:-translate-y-0.5"
            >
              <Calendar className="w-4 h-4 text-emerald-400" />
              Đặt Lịch Tập Thử 90p
            </a>

            <a
              href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-4 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-200 font-bold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-sky-400" />
              Zalo {PT_PROFILE.displayPhone}
            </a>

            <a
              href={PT_PROFILE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-4 rounded-2xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 font-semibold text-sm transition-colors"
            >
              Facebook
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </motion.div>

          {/* 4 chỉ số thật của Thành Đạt dạng Glass Stat Tiles */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.35 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2"
          >
            {PT_PROFILE.stats.map((st, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-sm hover:border-emerald-400/40 transition-colors"
              >
                <div className="font-mono text-lg sm:text-xl font-extrabold text-emerald-400">
                  {st.value}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{st.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Cột phải: Chân dung gốc 100% nguyên bản trong khung 3D viền phát sáng */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 relative"
        >
          {/* Floating badge phía trên góc phải */}
          <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-950/90 border border-emerald-400/40 backdrop-blur-md text-[11px] font-mono font-bold text-emerald-300 shadow-2xl absolute -top-4 -right-3 z-20 animate-float-slow">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            SCIENCE-BASED LIFTER
          </div>

          <div className="p-[2px] rounded-[2.35rem] bg-shine-border shadow-[0_20px_70px_rgba(16,185,129,0.25)]">
            <Tilt3DCard
              intensity={12}
              className="rounded-[2.25rem] bg-[#070d1b] p-3"
            >
              <div className="relative aspect-[5/4] sm:aspect-[4/4] w-full rounded-[1.85rem] overflow-hidden bg-black">
                <Image
                  src={PT_PROFILE.portraitImage}
                  alt={PT_PROFILE.fullName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 440px"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050914]/95 via-[#050914]/15 to-transparent" />
              </div>

              <DepthLayer
                depth={42}
                className="relative -mt-14 mx-3 mb-2 p-4 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-emerald-400/25 text-white shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono text-[10px] font-black text-emerald-400 uppercase tracking-[0.22em]">
                    {PT_PROFILE.slogan}
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                    FOUNDER
                  </span>
                </div>
                <div className="text-base sm:text-lg font-extrabold mt-1">
                  {PT_PROFILE.fullName}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  Nutrition &amp; Training Coach • Zalo {PT_PROFILE.displayPhone}
                </div>
              </DepthLayer>
            </Tilt3DCard>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
