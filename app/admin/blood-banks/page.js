import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import AdminBloodBanks from '@/components/admin/AdminBloodBanks';

export default function AdminBloodBanksPage() {
  return (
    <AdminShell
      title="Blood Banks"
      subtitle="Add and manage blood-bank listings shown on the public directory."
      action={<Link className="btn sm" href="/admin/blood-banks?view=create">+ Add blood bank</Link>}
    >
      <AdminBloodBanks />
    </AdminShell>
  );
}
