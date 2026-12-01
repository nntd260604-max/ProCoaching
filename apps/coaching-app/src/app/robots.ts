import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://procoaching-app.vercel.app';

  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/dang-ky', '/dat-lich'],
      disallow: ['/api/', '/cam-on', '/admin', '/thanh-toan', '/hoc-vien'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
