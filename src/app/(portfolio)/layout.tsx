import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingActions } from '@/components/layout/FloatingActions';
import { ScrollAmbient3D } from '@/components/motion/Motion3D';
import { VerticalSloganRails } from '@/components/motion/SloganBanners';

/**
 * Shell dành riêng cho Không gian 1: Website Thuần Portfolio Cá Nhân (Ngô Nguyễn Thành Đạt)
 * Bao gồm: thanh tiến độ cuộn 3D, 2 dải banner chạy dọc "No Excuses - Just Lift",
 * Dark Glass Portfolio Navbar, Footer và Floating Zalo/Đăng ký CTA.
 */
export default function PortfolioLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <ScrollAmbient3D />
      <VerticalSloganRails />
      <Navbar />
      <main className="flex-1 md:px-9">{children}</main>
      <div className="md:px-9">
        <Footer />
      </div>
      <FloatingActions />
    </>
  );
}
