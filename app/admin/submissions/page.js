import AdminShell from '@/components/admin/AdminShell';
import AdminSubmissions from '@/components/admin/AdminSubmissions';

export default function AdminSubmissionsPage() {
  return (
    <AdminShell title="Submissions" subtitle="Review reports, appointments, insurance, and care requests.">
      <AdminSubmissions />
    </AdminShell>
  );
}
