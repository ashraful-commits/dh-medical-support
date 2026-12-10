import { redirect } from 'next/navigation';
import Header from '@/components/Header';
import { requireAdmin } from '@/lib/auth';

export const metadata = {
  title: 'Admin Dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  const admin = await requireAdmin();
  if (!admin) redirect('/');
  return (
    <>
      <Header />
      <main className="wrap page admin-wrap">{children}</main>
    </>
  );
}
