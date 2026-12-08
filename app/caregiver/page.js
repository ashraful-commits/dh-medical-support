'use client';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export default function CaregiverPage() {
  const { t } = useI18n();
  const rating = { name: 'rating', label: t('caregiver.service'), type: 'select', options: ['৫ - খুব ভালো', '৪ - ভালো', '৩ - মোটামুটি', '২ - খারাপ', '১ - খুব খারাপ'] };
  return (
    <PageShell title={t('caregiver.title')} subtitle={t('caregiver.sub')}>
      <FormCard id="caregiver" wide title={t('caregiver.formTitle')} type="caregiver" button={t('caregiver.btn')}
        fields={[{ name: 'patientId', label: t('caregiver.patient'), ph: t('caregiver.patient'), full: true, req: true },
          { name: 'update', label: t('caregiver.notes'), type: 'textarea', ph: t('caregiver.notes'), full: true }, { ...rating, full: true }]} />
    </PageShell>
  );
}