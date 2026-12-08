'use client';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import StoreShell from '@/components/StoreShell';
import { useI18n } from '@/lib/i18n';
import { Suspense } from 'react';

function OrderSuccessContent() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const orderNo = searchParams?.get('orderNo') || '';
  const total = searchParams?.get('total') || '';
  return (
    <StoreShell eyebrow={t('success.kicker')} title={t('success.title')} subtitle={t('success.sub')}>
      <div className="card success-card success-card-pro">
        <div className="success-icon">✓</div>
        <p className="admin-kicker">{t('success.received')}</p>
        <h2>{t('success.placed')}</h2>
        <div className="success-meta">
          {orderNo && <div className="success-meta-item"><span className="note">{t('success.orderNo')}</span><strong>{orderNo}</strong></div>}
          {total && <div className="success-meta-item"><span className="note">{t('success.total')}</span><strong>৳ {Number(total).toLocaleString('en-BD')}</strong></div>}
        </div>
        <p className="note success-note">{t('success.note')}</p>
        <div className="hero-cta">
          <Link className="btn" href="/shop">{t('success.continue')}</Link>
          <Link className="btn ghost-dark" href="/">{t('success.home')}</Link>
        </div>
      </div>
    </StoreShell>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="pd-skeleton" style={{height:400}} />}>
      <OrderSuccessContent />
    </Suspense>
  );
}