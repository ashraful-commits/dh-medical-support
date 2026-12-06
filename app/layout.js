import { Hind_Siliguri } from 'next/font/google';
import './globals.css';
const sans = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], variable: '--sans', display: 'swap' });
export const metadata = { title: 'DH Medical Support', description: 'Digital Healthcare & Family Care Platform' };
export const viewport = { width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }) {
  return (<html lang="bn"><body className={sans.variable}>{children}</body></html>);
}
