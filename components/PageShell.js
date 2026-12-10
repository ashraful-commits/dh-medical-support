'use client';
import Link from 'next/link';
import Header from './Header';
import { useI18n } from '@/lib/i18n';

export default function PageShell({ title, subtitle, children }) {
  const { t } = useI18n();
  return (
    <>
      <Header />
      <main className="wrap sec page-main">
        <Link href="/" className="back">← {t('nav.home')}</Link>
        {title && <h1 className="h2" style={{marginTop:10}}>{title}</h1>}
        {subtitle && <p className="sub" style={{marginTop:-8, marginBottom:24}}>{subtitle}</p>}
        {children}
      </main>
      <footer className="ftr">
        <div className="wrap ftr-in">
          <span>{t('footer.main')}</span>
          <span className="ftr-links"><a href="#services">{t('home.services')}</a><a href="/report">{t('nav.contact')}</a></span>
        </div>
      </footer>
    </>
  );
}
