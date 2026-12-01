'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, GraduationCap, Sparkles, User } from 'lucide-react';
import { COACHING_TIERS } from '@/data/pt-profile';
import { useFunnel } from '@/context/FunnelContext';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

interface CoachingPackagesProps {
  highlightStudentDiscount?: boolean;
}

export function CoachingPackages({ highlightStudentDiscount = false }: CoachingPackagesProps) {
  const { selectPackageAndScroll } = useFunnel();
  const [studentView, setStudentView] = useState<boolean>(highlightStudentDiscount);

  return (
    <Scroll3DSection id="goi-huan-luyen" className="py-16 md:py-24 px-4 sm:px-6 bg-slate-50">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-extrabold uppercase tracking-[0.2em] text-emerald-700">
            <Sparkles className="w-3.5 h-3.5" /> Sản Phẩm Huấn Luyện • Học Phí Công Khai
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
            2 Gói Đồng Hành 1:1 Minh Bạch
          </h2>
          <p className="text-slate-500 text-sm sm:text-base">
            100% thời gian 90 phút mỗi buổi dành riêng cho một mình bạn. Giảm trực tiếp 20% khi là Sinh viên.
          </p>

          {/* Công tắc chuyển đổi nhanh giữa Giá Tiêu Chuẩn và Giá Sinh Viên (-20%) */}
          <div className="pt-2 flex justify-center">
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-200/80 border border-slate-300/60">
              <button
                type="button"
                onClick={() => setStudentView(false)}
                className={`relative px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  !studentView ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {!studentView ? (
                  <motion.span
                    layoutId="pricingSegmentPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-slate-950 shadow-md"
                  />
                ) : null}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Tiêu chuẩn (Đi làm)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStudentView(true)}
                className={`relative px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  studentView ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {studentView ? (
                  <motion.span
                    layoutId="pricingSegmentPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-emerald-600 shadow-md"
                  />
                ) : null}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" /> Sinh viên (-20%)
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {COACHING_TIERS.map((tier) => {
            const isFeatured = tier.id === 'goi-su-tu';
            const activePrice = studentView ? tier.studentPrice : tier.standardPrice;
            const activePerSession = studentView
              ? tier.studentPerSession
              : `${tier.standardPerSession}/buổi`;
            const secondaryLabel = studentView
              ? `Giá gốc tiêu chuẩn: ${tier.standardPrice} (${tier.standardPerSession}/buổi)`
              : `Ưu đãi Sinh viên (-20%): ${tier.studentPrice} (${tier.studentPerSession})`;

            const cardContent = (
              <Tilt3DCard
                intensity={9}
                className={`rounded-[2rem] p-7 sm:p-9 flex flex-col justify-between ${
                  isFeatured
                    ? 'bg-[#070d1b] text-white shadow-2xl shadow-emerald-950/20'
                    : 'bg-white border border-slate-200/90 text-slate-900 shadow-xl shadow-slate-900/5'
                }`}
              >
                <div>
                  <DepthLayer depth={24}>
                    <div className="flex items-center justify-between gap-3">
                      <h3
                        className={`text-2xl sm:text-3xl font-extrabold ${
                          isFeatured ? 'text-white' : 'text-slate-950'
                        }`}
                      >
                        {tier.name}
                      </h3>
                      <span
                        className={`px-3.5 py-1 rounded-full text-xs font-bold ${
                          isFeatured
                            ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isFeatured ? 'Tối ưu đơn giá' : tier.badge}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-medium mt-1.5 ${
                        isFeatured ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {tier.scheduleSummary}
                    </p>
                  </DepthLayer>

                  {/* Khối giá chính chuyển động mượt theo công tắc Tiêu chuẩn / Sinh viên */}
                  <DepthLayer depth={34} className="mt-6 space-y-3">
                    <div
                      className={`p-5 rounded-2xl border ${
                        isFeatured
                          ? 'bg-white/[0.06] border-emerald-400/30'
                          : 'bg-emerald-50/70 border-emerald-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold mb-1">
                        <span className={isFeatured ? 'text-emerald-300' : 'text-emerald-800'}>
                          {studentView ? tier.studentDiscountLabel : 'Học phí trọn gói 1:1'}
                        </span>
                        {studentView ? (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 font-mono text-[11px] font-extrabold">
                            -20%
                          </span>
                        ) : null}
                      </div>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${tier.id}-${studentView ? 'sv' : 'std'}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div
                            className={`font-mono text-3xl sm:text-4xl font-extrabold ${
                              isFeatured ? 'text-emerald-400' : 'text-emerald-700'
                            }`}
                          >
                            {activePrice}
                          </div>
                          <div
                            className={`mt-1.5 text-xs sm:text-sm font-mono font-semibold ${
                              isFeatured ? 'text-slate-300' : 'text-slate-700'
                            }`}
                          >
                            {activePerSession}
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div
                      className={`px-4 py-3 rounded-xl border text-xs font-medium ${
                        isFeatured
                          ? 'bg-white/[0.03] border-white/10 text-slate-300'
                          : 'bg-slate-50 border-slate-200/80 text-slate-600'
                      }`}
                    >
                      {secondaryLabel}
                    </div>
                  </DepthLayer>

                  {/* Danh sách quyền lợi */}
                  <ul className="mt-6 space-y-2.5">
                    {tier.features.map((f, idx) => (
                      <li
                        key={idx}
                        className={`flex items-start gap-2.5 text-sm ${
                          isFeatured ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isFeatured ? 'text-emerald-400' : 'text-emerald-600'
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <DepthLayer depth={26} className="mt-8">
                  <button
                    type="button"
                    onClick={() =>
                      selectPackageAndScroll({
                        packageId: tier.id,
                        segment: studentView ? 'student' : 'office',
                      })
                    }
                    className={`btn-shimmer w-full py-4 px-6 rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isFeatured
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-[0_8px_25px_rgba(16,185,129,0.3)]'
                        : 'bg-slate-950 hover:bg-emerald-600 text-white'
                    }`}
                  >
                    Đăng Ký {tier.name}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </DepthLayer>
              </Tilt3DCard>
            );

            return isFeatured ? (
              <div
                key={tier.id}
                className="p-[2px] rounded-[2.1rem] bg-shine-border shadow-2xl shadow-emerald-950/15"
              >
                {cardContent}
              </div>
            ) : (
              <div key={tier.id}>{cardContent}</div>
            );
          })}
        </div>
      </div>
    </Scroll3DSection>
  );
}
