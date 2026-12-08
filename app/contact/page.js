'use client';
import { useI18n } from '@/lib/i18n';
import FormCard from '@/components/FormCard';
import PageShell from '@/components/PageShell';

export default function ContactPage() {
  const { t } = useI18n();
  return (
    <PageShell title={t('contact.title')} subtitle={t('contact.sub')}>
      <FormCard
        id="contact"
        wide
        title={t('contact.formTitle')}
        type="contact"
        button={t('contact.btn')}
        fields={[
          { name: 'name', label: t('contact.name'), ph: t('contact.namePh'), req: true },
          { name: 'email', label: t('contact.email'), type: 'email', ph: t('contact.emailPh'), req: true },
          { name: 'phone', label: t('contact.phone'), ph: t('contact.phonePh') },
          { name: 'message', label: t('contact.message'), type: 'textarea', ph: t('contact.messagePh'), full: true, req: true },
        ]}
      />
    </PageShell>
  );
}
