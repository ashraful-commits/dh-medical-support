import { redirect } from 'next/navigation';
import Header from '@/components/Header';
import { getUser } from '@/lib/auth';

export const metadata = { title: 'Admin Dashboard · DH Medical Support' };

export default function AdminLayout({ children }) {
  const user = getUser();
  if (!user || user.role !== 'admin') redirect('/');
  return (
    <>
      <Header />
      <main className="wrap page admin-wrap">{children}</main>
    </>
  );
}
