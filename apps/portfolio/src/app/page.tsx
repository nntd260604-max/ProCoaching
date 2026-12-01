import React from 'react';
import { PortfolioHero } from '@/components/portfolio/PortfolioHero';
import { ExpertiseShowcase } from '@/components/portfolio/ExpertiseShowcase';
import { KnowledgePreviewSection } from '@/components/portfolio/KnowledgePreviewSection';
import {
  DualAngledSloganRibbon,
  HorizontalSloganBanner,
  PromoShowcaseBanner,
} from '@/components/motion/SloganBanners';
import { CoachingPackages } from '@/components/sections/CoachingPackages';
import { TdeeCalculator } from '@/components/interactive/TdeeCalculator';
import { RealTestimonialsSection } from '@/components/sections/RealTestimonialsSection';
import { ProcessAndFaq } from '@/components/sections/ProcessAndFaq';
import { PortfolioFinalCta } from '@/components/portfolio/PortfolioFinalCta';

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      {/* 1. HERO PORTFOLIO CHÍNH CHỦ — NGÔ NGUYỄN THÀNH ĐẠT + CHÂN DUNG GỐC 3D */}
      <PortfolioHero />

      {/* 2. DẢI RUY-BĂNG SLOGAN ĐÔI XOAY CHÉO HOA MỸ: NO EXCUSES - JUST LIFT */}
      <DualAngledSloganRibbon />

      {/* 3. HỒ SƠ NĂNG LỰC KHOA HỌC, 3 CAM KẾT TRUNG THỰC & GIẢI PHẪU BUỔI TẬP 90 PHÚT */}
      <ExpertiseShowcase />

      {/* 4. BANNER QUẢNG CÁO HOA MỸ CHẠY 2 TẦNG NGƯỢC CHIỀU (GÓI TẬP & ĐẶC QUYỀN THẬT) */}
      <PromoShowcaseBanner />

      {/* 5. SẢN PHẨM HUẤN LUYỆN: 2 GÓI TẬP CỪU NON & SƯ TỬ (CHUYỂN GIÁ TIÊU CHUẨN / SINH VIÊN -20%) */}
      <CoachingPackages highlightStudentDiscount={false} />

      {/* 6. CÔNG CỤ THỰC CHIẾN: TÍNH TDEE THEO BƯỚC CHÂN TRUNG BÌNH 1 NGÀY */}
      <TdeeCalculator defaultAudienceMode="office" />

      {/* 7. GÓC CHUYÊN MÔN & BÀI VIẾT KHOA HỌC */}
      <KnowledgePreviewSection />

      {/* 8. CẢM NHẬN HỌC VIÊN THẬT (CHỈ HIỆN KHI CÓ ĐÁNH GIÁ ĐÃ XIN PHÉP & COACH DUYỆT) */}
      <RealTestimonialsSection />

      {/* 9. CÂU HỎI THƯỜNG GẶP */}
      <ProcessAndFaq priorityCategory="general" />

      {/* 10. DẢI SLOGAN ÁNH KIM TRƯỚC KHỐI CHUYỂN SANG TRANG ĐĂNG KÝ */}
      <HorizontalSloganBanner direction="right" variant="emerald" />

      {/* 11. KHỐI KẾT THUẦN PORTFOLIO — CHUYỂN MƯỢT SANG WEB APP ĐĂNG KÝ (/dang-ky) */}
      <PortfolioFinalCta defaultSegment="office" />
    </>
  );
}
