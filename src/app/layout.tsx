import type { Metadata } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { FunnelProvider } from '@/context/FunnelContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingActions } from '@/components/layout/FloatingActions';
import { ScrollAmbient3D } from '@/components/motion/Motion3D';
import { VerticalSloganRails } from '@/components/motion/SloganBanners';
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

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://procoaching-ngonguyenthanhdat.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${PT_PROFILE.brandName} | ${PT_PROFILE.fullName} — ${PT_PROFILE.slogan}`,
    template: `%s | ${PT_PROFILE.brandName}`,
  },
  description:
    'ProCoaching — No Excuses, Just Lift. Ngô Nguyễn Thành Đạt trực tiếp kèm riêng 1:1 (90 phút/buổi) tại 100 Bàu Bàng, Phường Thủ Dầu Một, TP.HCM cho Dân văn phòng & Sinh viên (-20%).',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    title: `${PT_PROFILE.brandName} — ${PT_PROFILE.slogan}`,
    description:
      'Ngô Nguyễn Thành Đạt trực tiếp tư vấn & kèm 1:1 • Gói Cừu Non & Sư Tử • Ưu đãi -20% cho Sinh viên.',
    siteName: PT_PROFILE.brandName,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col selection:bg-emerald-500 selection:text-white">
        <FunnelProvider>
          <ScrollAmbient3D />
          <VerticalSloganRails />
          <Navbar />
          <main className="flex-1 md:px-9">{children}</main>
          <div className="md:px-9">
            <Footer />
          </div>
          <FloatingActions />
        </FunnelProvider>
      </body>
    </html>
  );
}
