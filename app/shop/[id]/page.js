'use client';
import { useI18n } from '@/lib/i18n';
import StoreShell from '@/components/StoreShell';
import ProductDetail from '@/components/ProductDetail';

export default function ProductPage({ params }) {
  const { t } = useI18n();
  return (
    <StoreShell hideHead>
      <ProductDetail id={params.id} />
    </StoreShell>
  );
}