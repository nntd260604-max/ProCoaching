import type { Metadata } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { FunnelProvider } from '@/context/FunnelContext';
import { AppFooter, AppHeader } from '@/components/app-shell/AppHeader';
import { CookieConsentAnalytics } from '@/components/layout/CookieConsentAnalytics';
import { PT_PROFILE } from '@/data/pt-profile';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://procoaching-app.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${PT_PROFILE.brandName} App — Đăng Ký 1:1, Lịch Tập & Ăn Uống`,
    template: `%s | ${PT_PROFILE.brandName} App`,
  },
  description: `Web App đăng ký gói tập 1:1, chọn khung giờ tập thử 90 phút và quản lý giáo án tập luyện – dinh dưỡng cùng ${PT_PROFILE.fullName}.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-slate-50 selection:bg-emerald-500 selection:text-white">
        <FunnelProvider>
          <AppHeader />
          <main className="flex-1">{children}</main>
          <AppFooter />
          <CookieConsentAnalytics />
          <Analytics />
        </FunnelProvider>
      </body>
    </html>
  );
}
