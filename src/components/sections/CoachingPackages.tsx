'use client';

import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { COACHING_TIERS } from '@/data/pt-profile';
import { useFunnel } from '@/context/FunnelContext';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

interface CoachingPackagesProps {
  highlightStudentDiscount?: boolean;
}

export function CoachingPackages({ highlightStudentDiscount = false }: CoachingPackagesProps) {
  const { selectPackageAndScroll } = useFunnel();

  return (
    <Scroll3DSection id="goi-huan-luyen" className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Học phí công khai • Kèm riêng 1:1
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
            2 Gói Tập Tinh Gọn & Minh Bạch
          </h2>
          <p className="text-slate-500 mt-2.5 text-sm sm:text-base">
            100% thời gian 90 phút mỗi buổi dành riêng cho một mình bạn. Giảm trực tiếp 20% khi là Sinh viên.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {COACHING_TIERS.map((tier) => (
            <Tilt3DCard
              key={tier.id}
              intensity={9}
              className="rounded-[2rem] bg-white border border-slate-200/90 p-7 sm:p-9 shadow-xl shadow-slate-900/5 flex flex-col justify-between"
            >
              <div>
                {/* Header khớp đúng thiết kế gốc của Thành Đạt */}
                <DepthLayer depth={24}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                      {tier.name}
                    </h3>
                    <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      {tier.badge}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 font-medium mt-1.5">
                    {tier.scheduleSummary}
                  </p>
                </DepthLayer>

                {/* Khối giá chính & Giá sinh viên (-20%) */}
                <DepthLayer depth={34} className="mt-6 space-y-4">
                  <div
                    className={`p-5 rounded-2xl border transition-all ${
                      !highlightStudentDiscount
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold text-emerald-700">
                      {tier.standardPrice}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between text-sm">
                      <span className="text-slate-600">Giá gốc/buổi</span>
                      <span className="font-mono font-bold text-slate-900">
                        {tier.standardPerSession}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`p-5 rounded-2xl border transition-all ${
                      highlightStudentDiscount
                        ? 'bg-slate-900 text-white border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 border-slate-200/80 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          highlightStudentDiscount ? 'text-emerald-300' : 'text-slate-700'
                        }`}
                      >
                        {tier.studentDiscountLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-600 font-mono text-xs font-bold">
                        Tiết kiệm 20%
                      </span>
                    </div>
                    <div
                      className={`font-mono text-2xl sm:text-3xl font-extrabold mt-1 ${
                        highlightStudentDiscount ? 'text-emerald-400' : 'text-slate-900'
                      }`}
                    >
                      {tier.studentPrice}
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        highlightStudentDiscount ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {tier.studentPerSession}
                    </div>
                  </div>
                </DepthLayer>

                {/* Quyền lợi ngắn gọn tối giản */}
                <ul className="mt-6 space-y-2.5">
                  {tier.features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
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
                      mode: 'offline-1on1',
                      segment: highlightStudentDiscount ? 'student' : 'office',
                    })
                  }
                  className="w-full py-4 px-6 rounded-2xl bg-slate-950 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Đăng Ký {tier.name}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </DepthLayer>
            </Tilt3DCard>
          ))}
        </div>
      </div>
    </Scroll3DSection>
  );
}
