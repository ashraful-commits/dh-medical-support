import AdminShell from '@/components/admin/AdminShell';
import AdminOrders from '@/components/admin/AdminOrders';

export default function AdminOrdersPage() {
  return (
    <AdminShell title="Orders" subtitle="Track customer orders, payment, and fulfillment status.">
      <AdminOrders />
    </AdminShell>
  );
}
