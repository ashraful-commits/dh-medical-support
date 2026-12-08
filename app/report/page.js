'use client';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';
import Scanner from '@/components/Scanner';

export default function ReportPage() {
  const { t } = useI18n();
  return (
    <PageShell title={t('report.title')} subtitle={t('report.sub')}>
      <FormCard id="report" wide title={t('report.formTitle')} type="report" button={t('report.btn')}
        file={t('report.file')}
        note={t('report.note')}
        fields={[{ name: 'patient', label: t('report.patient'), ph: t('report.patientPh'), req: true },
          { name: 'reportType', label: t('report.type'), type: 'select', options: [t('report.type.rx'), t('report.type.lab'), t('report.type.scan'), t('report.type.discharge')] },
          { name: 'doctor', label: t('report.doctor'), ph: t('report.doctorPh') },
          { name: 'notes', label: t('report.notes'), type: 'textarea', ph: t('report.notesPh') }]} />
      <Scanner />
    </PageShell>
  );
}