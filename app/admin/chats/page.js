import AdminShell from '@/components/admin/AdminShell';
import AdminChatHistory from '@/components/admin/AdminChatHistory';

export const metadata = {
  title: 'Chat History',
  robots: { index: false, follow: false },
};

export default function AdminChatsPage() {
  return (
    <AdminShell title="Chat History" subtitle="Review stored conversations for support and safety.">
      <AdminChatHistory />
    </AdminShell>
  );
}
