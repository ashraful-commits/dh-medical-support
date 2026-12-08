import './globals.css';
import Providers from '@/components/Providers';
import { Manrope } from 'next/font/google';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-manrope',
});

export const metadata = {
  title: 'DH Medical Support',
  description: 'Digital Healthcare & Family Care Platform',
  icons: {
    icon: '/logo1.jpg',
    shortcut: '/logo1.jpg',
    apple: '/logo1.jpg',
  },
};
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body className={manrope.variable}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
