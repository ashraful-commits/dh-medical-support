'use client';
import { useI18n } from '@/lib/i18n';
import Header from './Header';

export default function StoreShell({ title, subtitle, eyebrow, children, hideHead = false }) {
  const { t } = useI18n();
  return (
    <>
      <Header />
      <main className="wrap page store-page">
        {!hideHead && (
          <header className="store-page-head">
            <div>
              {eyebrow && <p className="admin-kicker">{eyebrow}</p>}
              {title && <h1>{title}</h1>}
              {subtitle && <p className="store-page-sub">{subtitle}</p>}
            </div>
          </header>
        )}
        {children}
      </main>
      <footer className="foot">{t('footer.store')}</footer>
    </>
  );
}