import StoreShell from '@/components/StoreShell';
import Products from '@/components/Products';

export const metadata = {
  title: 'Medical Equipment & Supplies in Bangladesh',
  description: 'Browse medical equipment and healthcare supplies available from DH Medical Support in Bangladesh.',
  alternates: { canonical: '/shop' },
};

export default function ShopPage() {
  return (
    <StoreShell hideHead>
      <Products />
    </StoreShell>
  );
}
