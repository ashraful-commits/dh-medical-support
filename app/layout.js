import './globals.css';
import 'leaflet/dist/leaflet.css';
import Providers from '@/components/Providers';
import { Manrope } from 'next/font/google';
import { getSiteUrl } from '@/lib/site';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-manrope',
});

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: siteUrl,
  title: {
    default: 'DH Medical Support | Healthcare Services in Bangladesh',
    template: '%s | DH Medical Support',
  },
  description: 'Find verified doctor profiles, request appointments, locate pharmacies, manage medical records, and browse medical equipment in Bangladesh.',
  applicationName: 'DH Medical Support',
  icons: {
    icon: '/logo1.jpg',
    shortcut: '/logo1.jpg',
    apple: '/logo1.jpg',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    siteName: 'DH Medical Support',
    title: 'DH Medical Support | Healthcare Services in Bangladesh',
    description: 'Find verified doctor profiles, request appointments, locate pharmacies, manage medical records, and browse medical equipment in Bangladesh.',
    images: ['/logo.png'],
  },
  twitter: {
    card: 'summary',
    title: 'DH Medical Support | Healthcare Services in Bangladesh',
    description: 'Find verified doctor profiles, request appointments, and browse healthcare services in Bangladesh.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
};
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'DH Medical Support',
    url: siteUrl.origin,
    logo: new URL('/logo.png', siteUrl).toString(),
    description: 'Healthcare service directory, appointment requests, pharmacy locator, medical records, and medical equipment in Bangladesh.',
  };
  return (
    <html lang="bn">
      <body className={manrope.variable}>
        <Providers>{children}</Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  );
}
