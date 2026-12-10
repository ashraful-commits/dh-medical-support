'use client';
import PageShell from '@/components/PageShell';
import ChatWorkspace from '@/components/ChatWorkspace';
import { useI18n } from '@/lib/i18n';

export default function ChatPageContent() {
  const { t } = useI18n();
  return (
    <PageShell title={t('chat.title')} subtitle={t('chat.subtitle')}>
      <ChatWorkspace />
    </PageShell>
  );
}
