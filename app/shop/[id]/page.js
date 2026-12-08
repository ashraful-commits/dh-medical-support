'use client';
import { useI18n } from '@/lib/i18n';
import StoreShell from '@/components/StoreShell';
import ProductDetail from '@/components/ProductDetail';

export default function ProductPage({ params }) {
  const { t } = useI18n();
  return (
    <StoreShell eyebrow={t('pd.breadcrumbShop')} title={t('pd.notFound')} subtitle={t('pd.notFoundNote')}>
      <ProductDetail id={params.id} />
    </StoreShell>
  );
}