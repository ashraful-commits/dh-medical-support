'use client';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export default function InsurancePage() {
  const { t } = useI18n();
  return (
    <PageShell title={t('insurance.title')} subtitle={t('insurance.sub')}>
      <FormCard id="insurance" wide title={t('insurance.formTitle')} type="insurance" button={t('insurance.btn')}
        note={t('insurance.sub')}
        fields={[{ name: 'applicant', label: t('insurance.name'), ph: t('insurance.name'), req: true },
          { name: 'mobile', label: t('insurance.phone'), ph: '+8801XXXXXXXXX', req: true },
          { name: 'nid', label: t('insurance.policy'), ph: t('insurance.policy'), req: true },
          { name: 'plan', label: t('insurance.type'), type: 'select', options: [t('insurance.type'), 'Health', 'Life', 'Family'] },
          { name: 'extra', label: t('caregiver.notes'), type: 'textarea', ph: t('insurance.name'), full: true }]} />
    </PageShell>
  );
}