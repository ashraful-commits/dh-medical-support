import AdminShell from '@/components/admin/AdminShell';
import AdminProducts from '@/components/admin/AdminProducts';

export default function AdminProductsPage() {
  return (
    <AdminShell title="Products" subtitle="Create, price, and manage medical equipment inventory.">
      <AdminProducts />
    </AdminShell>
  );
}
