import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://procoaching-ngonguyenthanhdat.vercel.app';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/cam-on', '/admin', '/thanh-toan', '/hoc-vien'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
