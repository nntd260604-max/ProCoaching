import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Briefcase, GraduationCap } from 'lucide-react';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';
import { HorizontalSloganBanner } from '@/components/motion/SloganBanners';
import { OwnerIdentityCard } from '@/components/sections/OwnerIdentityCard';
import { CoachingPackages } from '@/components/sections/CoachingPackages';
import { TdeeCalculator } from '@/components/interactive/TdeeCalculator';
import { ProcessAndFaq } from '@/components/sections/ProcessAndFaq';
import { PortfolioFinalCta } from '@/components/portfolio/PortfolioFinalCta';

export const metadata: Metadata = {
  title: 'Dành Cho Sinh Viên (-20%) — Chỉ Từ 76.000đ/Buổi 90 Phút',
  description:
    'ProCoaching — Ưu đãi giảm -20% học phí PT 1:1 dành riêng cho Sinh viên cùng Ngô Nguyễn Thành Đạt tại 100 Bàu Bàng, Thủ Dầu Một, TP.HCM.',
  alternates: {
    canonical: '/sinh-vien',
  },
};

const STUDENT_MINIMAL_CARDS = [
  {
    step: '-20%',
    title: 'Trợ Giá Đặc Biệt Cho Sinh Viên',
    desc: 'Chỉ 76.000đ – 80.000đ/buổi được Thành Đạt đứng kèm riêng 1:1 suốt 90 phút (không ghép nhóm chia nhỏ chất lượng).',
  },
  {
    step: '100%',
    title: 'Vững Kỹ Thuật Gốc Từ Số 0',
    desc: 'Không mất 1–2 năm tự đoán mò theo mạng dễ chấn thương lưng vai. Chỉnh chuẩn từng động tác ngay từ tuần đầu.',
  },
  {
    step: 'Easy',
    title: 'Thực Đơn Cơm Sinh Viên Dễ Theo',
    desc: 'Tối ưu giảm mỡ – tăng cơ bằng trứng, ức gà, đậu hũ, cơm quán bình dân — không tốn tiền mua thực phẩm bổ sung đắt đỏ.',
  },
];

export default function StudentsLandingPage() {
  return (
    <>
      <section className="pt-10 pb-14 md:pt-16 md:pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
            <GraduationCap className="w-3.5 h-3.5" />
            PROCOACHING • ƯU ĐÃI GIẢM -20% DÀNH CHO SINH VIÊN
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.1]">
            Độ Body Chuẩn Khoa Học.
            <br />
            <span className="text-emerald-600">Chỉ Từ 76.000đ / Buổi 1:1.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Được PT <strong>Ngô Nguyễn Thành Đạt</strong> trực tiếp kèm riêng 1:1 trọn vẹn <strong>90 phút/buổi</strong> tại 100 Bàu Bàng, P. Thủ Dầu Một, TP.HCM.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href="#goi-huan-luyen"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base transition-colors shadow-lg shadow-emerald-600/20"
            >
              Nhận Giá Sinh Viên -20%
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#cong-cu-tdee"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm sm:text-base border border-slate-200 transition-colors"
            >
              Tính TDEE Theo Bước Chân
            </a>
          </div>

          <div>
            <Link
              href="/dan-van-phong"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700"
            >
              <Briefcase className="w-3.5 h-3.5" />
              Bạn là Dân văn phòng? Xem lộ trình giảm mỡ công sở →
            </Link>
          </div>
        </div>
      </section>

      <HorizontalSloganBanner direction="left" variant="dark" />

      <Scroll3DSection className="py-14 md:py-18 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {STUDENT_MINIMAL_CARDS.map((item) => (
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

      <OwnerIdentityCard />

      <CoachingPackages highlightStudentDiscount={true} />

      <TdeeCalculator defaultAudienceMode="student" />

      <ProcessAndFaq priorityCategory="student" />

      <HorizontalSloganBanner direction="right" variant="emerald" />

      <PortfolioFinalCta defaultSegment="student" />
    </>
  );
}
