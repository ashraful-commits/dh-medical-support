import './globals.css';
import Providers from '@/components/Providers';

export const metadata = { title: 'DH Medical Support', description: 'Digital Healthcare & Family Care Platform' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
