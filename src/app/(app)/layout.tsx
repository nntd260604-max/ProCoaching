import React from 'react';
import { AppFooter, AppHeader } from '@/components/app-shell/AppHeader';

/**
 * Shell dành riêng cho Không gian 2: Web App Đăng Ký, Đặt Lịch, Cổng Học Viên & Coach Admin.
 * Tối giản, sạch sẽ, không chứa dải banner chạy dọc hay nút nổi quảng cáo gây rối thao tác.
 */
export default function CoachingAppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppHeader />
      <main className="flex-1">{children}</main>
      <AppFooter />
    </div>
  );
}
