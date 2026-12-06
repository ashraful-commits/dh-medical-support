import PageShell from '@/components/PageShell';
import Products from '@/components/Products';

export const metadata = { title: 'মেডিকেল শপ · DH Medical Support' };

export default function ShopPage() {
  return (
    <PageShell title="Medical Products" subtitle="ব্লাড প্রেসার মনিটর, থার্মোমিটার, গ্লুকোমিটারসহ প্রয়োজনীয় মেডিকেল পণ্য।">
      <Products />
    </PageShell>
  );
}
