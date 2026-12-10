import AdminShell from '@/components/admin/AdminShell';
import AdminPharmacies from '@/components/admin/AdminPharmacies';

export default function AdminPharmaciesPage() {
  return (
    <AdminShell title="Pharmacies" subtitle="Add pharmacy locations for the public directory and medicine requests.">
      <AdminPharmacies />
    </AdminShell>
  );
}
