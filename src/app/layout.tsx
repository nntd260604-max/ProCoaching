import type { Metadata } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { FunnelProvider } from '@/context/FunnelContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingActions } from '@/components/layout/FloatingActions';
import { CookieConsentAnalytics } from '@/components/layout/CookieConsentAnalytics';
import { ScrollAmbient3D } from '@/components/motion/Motion3D';
import { VerticalSloganRails } from '@/components/motion/SloganBanners';
import { COACHING_TIERS, PT_PROFILE } from '@/data/pt-profile';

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
    'ProCoaching — No Excuses - Just Lift. Ngô Nguyễn Thành Đạt (Science-based lifter & Nutrition & Training Coach) trực tiếp kèm 1:1 tại 100 Bàu Bàng, Thủ Dầu Một, TP.HCM.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: siteUrl,
    title: `${PT_PROFILE.brandName} — ${PT_PROFILE.fullName}`,
    description:
      'Founder tại ProCoaching • Science-based lifter và Nutrition & Training Coach với hơn 3 năm kinh nghiệm • Kèm 1:1 90 phút/buổi.',
    siteName: PT_PROFILE.brandName,
  },
};

const structuredDataJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SportsActivityLocation',
      '@id': `${siteUrl}/#business`,
      name: PT_PROFILE.brandName,
      slogan: PT_PROFILE.slogan,
      url: siteUrl,
      telephone: `+84${PT_PROFILE.zaloPhone.slice(1)}`,
      image: `${siteUrl}${PT_PROFILE.portraitImage}`,
      priceRange: '1.280.000₫ - 2.280.000₫',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '100 Bàu Bàng, Phường Thủ Dầu Một',
        addressLocality: 'TP. Hồ Chí Minh',
        addressCountry: 'VN',
      },
      sameAs: [PT_PROFILE.facebookUrl],
      founder: {
        '@id': `${siteUrl}/#founder`,
      },
      makesOffer: COACHING_TIERS.map((tier) => ({
        '@type': 'Offer',
        name: tier.name,
        description: tier.scheduleSummary,
        price: tier.priceVnd,
        priceCurrency: 'VND',
      })),
    },
    {
      '@type': 'Person',
      '@id': `${siteUrl}/#founder`,
      name: PT_PROFILE.fullName,
      jobTitle: 'Founder & Nutrition & Training Coach',
      worksFor: {
        '@id': `${siteUrl}/#business`,
      },
      sameAs: [PT_PROFILE.facebookUrl],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col selection:bg-emerald-500 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataJsonLd) }}
        />
        <FunnelProvider>
          <ScrollAmbient3D />
          <VerticalSloganRails />
          <Navbar />
          <main className="flex-1 md:px-9">{children}</main>
          <div className="md:px-9">
            <Footer />
          </div>
          <FloatingActions />
          <CookieConsentAnalytics />
          <Analytics />
        </FunnelProvider>
      </body>
    </html>
  );
}
