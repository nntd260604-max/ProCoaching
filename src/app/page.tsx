import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  ExternalLink,
  GraduationCap,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';
import { HorizontalSloganBanner } from '@/components/motion/SloganBanners';
import { CoachingPackages } from '@/components/sections/CoachingPackages';
import { TdeeCalculator } from '@/components/interactive/TdeeCalculator';
import { RealTestimonialsSection } from '@/components/sections/RealTestimonialsSection';
import { ProcessAndFaq } from '@/components/sections/ProcessAndFaq';
import { LeadCaptureForm } from '@/components/interactive/LeadCaptureForm';

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      {/* 1. HERO PROCOACHING TỐI GIẢN + CHÂN DUNG GỐC 3D */}
      <section className="pt-10 pb-14 md:pt-16 md:pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950 text-emerald-400 text-xs font-bold tracking-wider uppercase">
              <ShieldCheck className="w-4 h-4" />
              {PT_PROFILE.brandName} • SCIENCE-BASED COACHING
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-slate-950 tracking-tight leading-[1.18]">
              Mình là{' '}
              <span className="text-emerald-600">{PT_PROFILE.fullName}</span> — Founder tại{' '}
              {PT_PROFILE.brandName},
              <span className="block text-xl sm:text-2xl lg:text-[1.65rem] font-bold text-slate-700 mt-3 leading-snug">
                Science-based lifter và Nutrition &amp; Training Coach với hơn 3 năm kinh nghiệm.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Mình trực tiếp đồng hành và tối ưu hóa hành trình thay đổi hình thể của bạn bằng những phương pháp đã được kiểm chứng.
            </p>

            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white px-4 py-2.5 rounded-2xl border border-slate-200/90 shadow-2xs">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              {PT_PROFILE.address}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#goi-huan-luyen"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-950 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base transition-colors shadow-lg shadow-slate-950/15"
              >
                Xem 2 Gói Tập 1:1
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Zalo: {PT_PROFILE.displayPhone}
              </a>

              <a
                href={PT_PROFILE.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm border border-slate-200 transition-colors"
              >
                Facebook Cá Nhân
                <ExternalLink className="w-4 h-4 text-slate-500" />
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              {PT_PROFILE.stats.map((st, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-white border border-slate-200/80">
                  <div className="font-mono text-xl font-extrabold text-slate-950">{st.value}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{st.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Tilt3DCard
              intensity={12}
              className="rounded-[2.25rem] bg-slate-950 p-3 border border-slate-800 shadow-2xl"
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
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
              </div>

              <DepthLayer
                depth={40}
                className="relative -mt-14 mx-3 mb-2 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-white/15 text-white shadow-xl"
              >
                <div className="font-mono text-[11px] font-bold text-emerald-400 uppercase tracking-widest">
                  {PT_PROFILE.slogan}
                </div>
                <div className="text-base font-extrabold mt-0.5">{PT_PROFILE.fullName}</div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {PT_PROFILE.brandName} • Zalo {PT_PROFILE.displayPhone}
                </div>
              </DepthLayer>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* BANNER NGANG #1: NO EXCUSES, JUST LIFT */}
      <HorizontalSloganBanner direction="left" variant="dark" />

      {/* 2. PHÂN NHÁNH 3D CHO DÂN VĂN PHÒNG & SINH VIÊN */}
      <Scroll3DSection className="py-16 md:py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/dan-van-phong" className="block group">
            <Tilt3DCard
              intensity={9}
              className="rounded-[2rem] bg-slate-950 text-white p-8 border border-slate-800 shadow-xl flex flex-col justify-between min-h-[220px]"
            >
              <DepthLayer depth={26} className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-emerald-400">
                  <Briefcase className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-extrabold">Dành Cho Dân Văn Phòng</h2>
                <p className="text-sm text-slate-400">
                  Giảm mỡ bụng ngồi nhiều, cải thiện mỏi vai gáy & linh hoạt đổi ca tập khi bận họp.
                </p>
              </DepthLayer>
              <DepthLayer
                depth={34}
                className="pt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 group-hover:translate-x-1 transition-transform"
              >
                Khám phá lộ trình Văn phòng <ArrowRight className="w-4 h-4" />
              </DepthLayer>
            </Tilt3DCard>
          </Link>

          <Link href="/sinh-vien" className="block group">
            <Tilt3DCard
              intensity={9}
              className="rounded-[2rem] bg-emerald-600 text-white p-8 border border-emerald-500 shadow-xl flex flex-col justify-between min-h-[220px]"
            >
              <DepthLayer depth={26} className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-white">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-extrabold">Dành Cho Sinh Viên (-20%)</h2>
                <p className="text-sm text-emerald-50">
                  Chỉ từ 76.000đ – 80.000đ/buổi 90 phút kèm riêng 1:1. Nắm chuẩn kỹ thuật gốc & độ dáng tự tin.
                </p>
              </DepthLayer>
              <DepthLayer
                depth={34}
                className="pt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white group-hover:translate-x-1 transition-transform"
              >
                Xem ưu đãi Sinh viên -20% <ArrowRight className="w-4 h-4" />
              </DepthLayer>
            </Tilt3DCard>
          </Link>
        </div>
      </Scroll3DSection>

      {/* 3. BA CAM KẾT TRUNG THỰC CỦA PROCOACHING */}
      <Scroll3DSection className="py-12 md:py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {PT_PROFILE.corePillars.map((p) => (
            <Tilt3DCard
              key={p.number}
              intensity={8}
              className="rounded-[2rem] bg-white border border-slate-200 p-7 shadow-xs"
            >
              <DepthLayer depth={22} className="space-y-3">
                <span className="font-mono text-2xl font-black text-emerald-600">{p.number}</span>
                <h3 className="text-lg font-extrabold text-slate-900">{p.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{p.description}</p>
              </DepthLayer>
            </Tilt3DCard>
          ))}
        </div>
      </Scroll3DSection>

      {/* 4. HAI GÓI TẬP CHÍNH THỨC: CỪU NON & SƯ TỬ */}
      <CoachingPackages highlightStudentDiscount={false} />

      {/* 5. CÔNG CỤ TÍNH TDEE THEO BƯỚC CHÂN TRUNG BÌNH 1 NGÀY */}
      <TdeeCalculator defaultAudienceMode="office" />

      {/* 5.5 CẢM NHẬN HỌC VIÊN THẬT (CHỈ HIỆN KHI CÓ ĐÁNH GIÁ ĐÃ XIN PHÉP & DUYỆT) */}
      <RealTestimonialsSection />

      {/* 6. CÂU HỎI THƯỜNG GẶP */}
      <ProcessAndFaq priorityCategory="general" />

      {/* BANNER NGANG #2: NO EXCUSES, JUST LIFT */}
      <HorizontalSloganBanner direction="right" variant="emerald" />

      {/* 7. ĐĂNG KÝ TẬP 1:1 CÙNG THÀNH ĐẠT */}
      <LeadCaptureForm defaultSegment="office" />
    </>
  );
}
