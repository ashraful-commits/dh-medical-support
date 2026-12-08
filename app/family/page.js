'use client';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export default function FamilyPage() {
  const { t } = useI18n();
  return (
    <PageShell title={t('family.title')} subtitle={t('family.sub')}>
      <FormCard id="family" wide title={t('family.formTitle')} type="family" button={t('family.btn')}
        note={t('family.sub')}
        fields={[{ name: 'contact', label: t('family.member'), ph: t('family.phone'), full: true, req: true },
          { name: 'relation', label: t('family.relation'), type: 'select', options: ['Child', 'Spouse', 'Parent', 'Sibling', 'Other'], full: true }]} />
    </PageShell>
  );
}