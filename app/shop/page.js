import StoreShell from '@/components/StoreShell';
import Products from '@/components/Products';

export const metadata = { title: 'Medical Equipment Store · DH Medical Support' };

export default function ShopPage() {
  return (
    <StoreShell hideHead>
      <Products />
    </StoreShell>
  );
}
