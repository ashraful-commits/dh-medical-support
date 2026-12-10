import ChatPageContent from '@/components/ChatPageContent';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Messages',
  robots: { index: false, follow: false },
};

export default function ChatPage() {
  return <ChatPageContent />;
}
