'use client';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export default function DoctorPage() {
  const { t } = useI18n();
  return (
    <PageShell title={t('doctor.title')} subtitle={t('doctor.sub')}>
      <FormCard id="doctor" wide title={t('doctor.formTitle')} type="appointment" button={t('doctor.btn')}
        note={t('doctor.note')}
        fields={[{ name: 'specialty', label: t('doctor.specialty'), type: 'select', options: ['Medicine', 'Gynae', 'Pediatrics', 'Cardiology', 'Orthopedics'], full: true },
          { name: 'date', label: t('doctor.date'), type: 'date', full: true, req: true },
          { name: 'contact', label: t('doctor.phone'), ph: '+8801XXXXXXXXX', full: true, req: true }]} />
    </PageShell>
  );
}