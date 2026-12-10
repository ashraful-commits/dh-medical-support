import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import AdminDoctors from '@/components/admin/AdminDoctors';

export default function AdminDoctorsPage() {
  return (
    <AdminShell
      title="Doctors"
      subtitle="Manage verified doctor profiles shown in the public directory."
      action={<Link className="btn sm" href="/admin/doctors?view=create">+ Add doctor</Link>}
    >
      <AdminDoctors />
    </AdminShell>
  );
}
