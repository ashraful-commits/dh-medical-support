import { getSiteUrl } from '@/lib/site';

export default function robots() {
  const siteUrl = getSiteUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/checkout'],
    },
    sitemap: new URL('/sitemap.xml', siteUrl).toString(),
  };
}
