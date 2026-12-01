'use client';

import React from 'react';
import Image from 'next/image';
import { ExternalLink, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

export function OwnerIdentityCard() {
  return (
    <Scroll3DSection id="ve-toi" className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <Tilt3DCard
          intensity={7}
          className="rounded-[2.25rem] bg-slate-950 text-white p-6 sm:p-10 md:p-12 border border-slate-800 shadow-2xl overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
            {/* Ảnh chân dung chính chủ Ngô Nguyễn Thành Đạt */}
            <div className="md:col-span-5">
              <DepthLayer depth={32}>
                <div className="relative aspect-[5/4] w-full rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-black">
                  <Image
                    src={PT_PROFILE.portraitImage}
                    alt={PT_PROFILE.fullName}
                    fill
                    sizes="(max-width: 768px) 90vw, 400px"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      CHỦ DUY NHẤT • KÈM 1:1
                    </div>
                  </div>
                </div>
              </DepthLayer>
            </div>

            {/* Thông tin cá nhân tối giản, trực diện */}
            <div className="md:col-span-7 space-y-5">
              <DepthLayer depth={22} className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                  Người trực tiếp đồng hành cùng bạn
                </span>

                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {PT_PROFILE.fullName}
                </h2>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {PT_PROFILE.ownerStatement}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs text-slate-400">Chuyên môn &amp; Kinh nghiệm</div>
                    <div className="text-sm font-bold text-white mt-1">
                      3+ năm kinh nghiệm • Science-Based Nutrition &amp; Training Coach
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Địa chỉ tập trực tiếp
                    </div>
                    <div className="text-sm font-bold text-white mt-1">
                      100 Bàu Bàng, P. Thủ Dầu Một, TP.HCM
                    </div>
                  </div>
                </div>

                {/* Nút liên hệ chính chủ: Zalo & Facebook */}
                <div className="flex flex-wrap gap-3 pt-3">
                  <a
                    href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Zalo: {PT_PROFILE.displayPhone}
                  </a>

                  <a
                    href={PT_PROFILE.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition-all"
                  >
                    Facebook Cá Nhân
                    <ExternalLink className="w-4 h-4 text-emerald-400" />
                  </a>
                </div>
              </DepthLayer>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </Scroll3DSection>
  );
}
