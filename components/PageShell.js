'use client';
import { useI18n } from '@/lib/i18n';
import Header from './Header';

export default function PageShell({ title, subtitle, children }) {
  const { t } = useI18n();
  return (<>
    <Header />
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