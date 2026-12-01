import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Briefcase, GraduationCap } from 'lucide-react';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';
import { HorizontalSloganBanner } from '@/components/motion/SloganBanners';
import { OwnerIdentityCard } from '@/components/sections/OwnerIdentityCard';
import { PostureQuiz } from '@/components/interactive/PostureQuiz';
import { CoachingPackages } from '@/components/sections/CoachingPackages';
import { TdeeCalculator } from '@/components/interactive/TdeeCalculator';
import { ProcessAndFaq } from '@/components/sections/ProcessAndFaq';
import { PortfolioFinalCta } from '@/components/portfolio/PortfolioFinalCta';

export const metadata: Metadata = {
  title: 'Dành Cho Dân Văn Phòng — Giảm Mỡ Bụng & Cải Thiện Vóc Dáng 1:1',
  description:
    'ProCoaching — Ngô Nguyễn Thành Đạt trực tiếp kèm riêng 1:1 (90 phút/buổi) tại 100 Bàu Bàng, Thủ Dầu Một, TP.HCM dành cho Dân văn phòng.',
  alternates: {
    canonical: '/dan-van-phong',
  },
};

const OFFICE_MINIMAL_CARDS = [
  {
    step: '01',
    title: 'Đánh Bay Mỡ Bụng Ngồi Bàn Giấy',
    desc: '90 phút kháng lực chuẩn khoa học mỗi buổi giúp đốt mỡ nội tạng bền vững mà không cần nhịn cơm trưa cùng đồng nghiệp.',
  },
  {
    step: '02',
    title: 'Giải Phóng Cổ Vai Gáy & Thắt Lưng',
    desc: 'Mở khớp vai cuộn tròn do ngồi máy tính 8 tiếng, tăng sức mạnh nhóm cơ lưng và bụng sâu bảo vệ cột sống.',
  },
  {
    step: '03',
    title: 'Linh Hoạt Đổi Buổi Khi Họp Đột Xuất',
    desc: 'Làm việc trực tiếp 1:1 với Thành Đạt — nhắn Zalo dời lịch dễ dàng, không lo mất buổi tập khi tăng ca.',
  },
];

export default function OfficeWorkersLandingPage() {
  return (
    <>
      <section className="pt-10 pb-14 md:pt-16 md:pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950 text-emerald-400 text-xs font-bold">
            <Briefcase className="w-3.5 h-3.5" />
            PROCOACHING • LỘ TRÌNH 1:1 DÂN VĂN PHÒNG
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.1]">
            Gọn Vòng Bụng. <span className="text-emerald-600">Nhẹ Vai Gáy.</span>
            <br />
            Kèm Riêng 1:1 Sau Giờ Làm.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Chỉ từ <strong>95.000đ – 100.000đ/buổi 90 phút</strong> trực tiếp cùng PT Ngô Nguyễn Thành Đạt tại 100 Bàu Bàng, P. Thủ Dầu Một, TP.HCM.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href="#goi-huan-luyen"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-slate-950 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base transition-colors"
            >
              Xem Gói Tập Văn Phòng
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#test-tu-the"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm sm:text-base border border-slate-200 transition-colors"
            >
              Test Đau Vai Gáy 30s
            </a>
          </div>

          <div>
            <Link
              href="/sinh-vien"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Bạn là Sinh viên? Bấm xem ưu đãi giảm -20% tại đây →
            </Link>
          </div>
        </div>
      </section>

      <HorizontalSloganBanner direction="left" variant="dark" />

      <Scroll3DSection className="py-14 md:py-18 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {OFFICE_MINIMAL_CARDS.map((item) => (
            <Tilt3DCard
              key={item.step}
              intensity={9}
              className="rounded-[2rem] bg-white border border-slate-200 p-7 shadow-xs"
            >
              <DepthLayer depth={22} className="space-y-3">
                <span className="font-mono text-2xl font-black text-emerald-600">{item.step}</span>
                <h2 className="text-lg font-extrabold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </DepthLayer>
            </Tilt3DCard>
          ))}
        </div>
      </Scroll3DSection>

      <PostureQuiz />

      <OwnerIdentityCard />

      <CoachingPackages highlightStudentDiscount={false} />

      <TdeeCalculator defaultAudienceMode="office" />

      <ProcessAndFaq priorityCategory="office" />

      <HorizontalSloganBanner direction="right" variant="emerald" />

      <PortfolioFinalCta defaultSegment="office" />
    </>
  );
}
