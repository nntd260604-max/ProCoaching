'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Check,
  ClipboardList,
  GraduationCap,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { COACHING_TIERS, PT_PROFILE } from '@/data/pt-profile';
import { useFunnel } from '@/context/FunnelContext';
import type { ParsedRegistrationParams, RegistrationTab } from '@/lib/registration-params';
import { LeadCaptureForm } from '@/components/interactive/LeadCaptureForm';
import { BookingCalendarClient } from '@/components/booking/BookingCalendarClient';

interface CoachingAppHubProps {
  initialParams: ParsedRegistrationParams;
}

export function CoachingAppHub({ initialParams }: CoachingAppHubProps) {
  const { selectedPackageId, selectedSegment, diagnostic, hydrateInboundParams } = useFunnel();
  const [activeTab, setActiveTab] = useState<RegistrationTab>(initialParams.tab);

  useEffect(() => {
    hydrateInboundParams(initialParams);
  }, [initialParams, hydrateInboundParams]);

  const activeTier =
    COACHING_TIERS.find((t) => t.id === selectedPackageId) || COACHING_TIERS[0];
  const isStudent = selectedSegment === 'student';
  const activePrice = isStudent ? activeTier.studentPrice : activeTier.standardPrice;
  const activeUnitPrice = isStudent
    ? activeTier.studentPerSession
    : `${activeTier.standardPerSession}/buổi`;

  return (
    <section className="py-8 md:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Compact App Hub Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 text-emerald-400 font-mono text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              ProCoaching App • Đăng Ký &amp; Lịch Tập Ăn Uống 1:1
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Đăng Ký Gói Tập 1:1 &amp; Chọn Lịch 90 Phút
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Không gian ứng dụng riêng để đăng ký gói tập, chọn khung giờ trống 90 phút và quản lý
              giáo án tập luyện – thực đơn dinh dưỡng cùng <strong>{PT_PROFILE.fullName}</strong>.
            </p>
          </div>

          <a
            href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-bold shrink-0 self-start md:self-auto transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-sky-600" />
            Cần hỏi nhanh? Zalo {PT_PROFILE.displayPhone}
          </a>
        </div>

        {/* 2-Column Clean App Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* CỘT TRÁI: Tóm tắt gói đang chọn (đồng bộ live) + Quy trình + Lối tắt Học viên */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
            <div className="rounded-3xl bg-slate-950 text-white p-6 shadow-xl border border-slate-800 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                  Gói bạn đang chọn
                </span>
                {isStudent ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold">
                    <GraduationCap className="w-3.5 h-3.5" /> Ưu đãi Sinh viên -20%
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 text-[11px] font-semibold">
                    Tiêu chuẩn 1:1
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-white">{activeTier.name}</h2>
                <p className="text-xs text-slate-400 mt-1">{activeTier.scheduleSummary}</p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.06] border border-emerald-400/30">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-400">
                    {activePrice}
                  </span>
                  <span className="font-mono text-xs text-slate-300 font-semibold">
                    {activeUnitPrice}
                  </span>
                </div>
                {isStudent ? (
                  <div className="text-[11px] text-slate-400 mt-1">
                    Giá gốc tiêu chuẩn: {activeTier.standardPrice} (Xuất trình thẻ SV khi tập)
                  </div>
                ) : (
                  <div className="text-[11px] text-emerald-300/90 mt-1">
                    Sinh viên được giảm -20% còn {activeTier.studentPrice}
                  </div>
                )}
              </div>

              {diagnostic ? (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-300 mb-0.5">
                      Đã nhận chỉ số từ Portfolio:
                    </div>
                    <div className="leading-relaxed">{diagnostic.summary}</div>
                  </div>
                </div>
              ) : null}

              <ul className="space-y-2 pt-1">
                {activeTier.features.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-white/10 text-[11px] text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {PT_PROFILE.address}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3 shadow-2xs">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Quy trình đồng hành tại ProCoaching App
              </div>
              <ol className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Hồ sơ đăng ký được lưu ngay vào hệ thống quản lý của{' '}
                    <strong>{PT_PROFILE.shortName}</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Thành Đạt nhắn Zalo xác nhận khung giờ tập 90p và gửi mã thanh toán VietQR chính
                    chủ.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>
                    Mở tài khoản <strong>Cổng Học Viên</strong> để theo dõi lịch tập, giáo án chi
                    tiết, mục tiêu Calo/Macro ăn uống &amp; check-in hàng tuần.
                  </span>
                </li>
              </ol>
            </div>

            <div className="rounded-3xl bg-emerald-50/80 border border-emerald-200 p-5 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-700" />
                  Đã là học viên của Thành Đạt?
                </div>
                <p className="text-[11px] text-emerald-800/90 leading-relaxed">
                  Đăng nhập để xem lịch tập, thực đơn ăn uống, dời lịch trước 4h &amp; cập nhật tiến
                  độ.
                </p>
              </div>
              <Link
                href="/hoc-vien/login"
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shrink-0 transition-colors"
              >
                Đăng nhập
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>

          {/* CỘT PHẢI: 2-in-1 Switcher (Đăng ký gói tập 1:1 / Đặt lịch tập thử 90p) */}
          <div className="lg:col-span-7 space-y-4">
            <div
              role="tablist"
              aria-label="Chọn hình thức đăng ký"
              className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-2xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'register'}
                onClick={() => setActiveTab('register')}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'register'
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                Đăng Ký Gói Tập 1:1
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'schedule'}
                onClick={() => setActiveTab('schedule')}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'schedule'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                <Calendar className="w-4 h-4 shrink-0" />
                Đặt Lịch Tập Thử 90p
              </button>
            </div>

            {activeTab === 'register' ? (
              <LeadCaptureForm embedded defaultSegment={selectedSegment} />
            ) : (
              <BookingCalendarClient embedded />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
