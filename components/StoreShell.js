'use client';
import Link from 'next/link';
import Header from './Header';
import { useI18n } from '@/lib/i18n';

export default function StoreShell({ children }) {
  const { t } = useI18n();
  return (
    <>
      <Header />
      <main className="store-main">{children}</main>
      <footer className="ftr">
        <div className="wrap ftr-in">
          <span>{t('footer.store')}</span>
          <span className="ftr-links"><Link href="/">{t('nav.home')}</Link><Link href="/shop">{t('nav.shop')}</Link><Link href="/checkout">{t('checkout.summaryKicker')}</Link></span>
        </div>
      </footer>
    </>
  );
}
