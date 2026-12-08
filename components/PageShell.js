'use client';
import { useI18n } from '@/lib/i18n';
import Link from 'next/link';
import Header from './Header';

export default function PageShell({ title, subtitle, children }) {
  const { t } = useI18n();
  return (<>
    <Header />
    <nav className="breadcrumb-band page-breadcrumb-band" aria-label="Breadcrumb">
      <div className="breadcrumb-inner page-breadcrumb">
        <Link className="breadcrumb-home" href="/">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="m3.5 10 8.5-7 8.5 7" />
            <path d="M5.5 9v11h13V9M9.5 20v-6h5v6" />
          </svg>
          <span>{t('nav.home')}</span>
        </Link>
        <span className="breadcrumb-separator" aria-hidden="true" />
        <span className="breadcrumb-current" aria-current="page">{title}</span>
      </div>
    </nav>
    <main className="wrap page">
      <header className="page-head">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </header>
      {children}
    </main>
    <footer className="foot">{t('footer.main')}</footer>
  </>);
}