'use client';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

const services = [
  'Taking the patient to the hospital.',
  'Staying with the patient (24 hours if needed).',
  'Arranging an ambulance or vehicle (strictly according to the patient's needs and fare).',
  'Running errands at the hospital, and making all necessary arrangements if the hospital needs to be changed.',
  'Buying and bringing all necessary items for the patient.',
  'Caring for the patient like our own family member—except for personal tasks (such as cleaning up after using the bathroom), which must be done by the attendant accompanying the patient.',
];
const required = [
  "Patient's name",
  'Age',
  'Disease or medical issue',
  'Which hospital you want to take them to',
  'Whether an ambulance or vehicle needs to be arranged (vehicle fare applies)',
  'What other services you want from us',
];
const payment = [
  'Daily payment must be settled at the end of each day (day-to-day payment).',
  'If you keep our staff with the patient at night, the charge will increase separately.',
];

export default function CaregiverPage() {
  const { t } = useI18n();
  const rating = { name: 'rating', label: t('caregiver.service'), type: 'select', options: ['৫ - খুব ভালো', '৪ - ভালো', '৩ - মোটামুটি', '২ - খারাপ', '১ - খুব খারাপ'] };
  return (
    <PageShell title={t('caregiver.title')} subtitle={t('caregiver.sub')}>
      <div className="two caregiver-page-grid">
        <div className="card caregiver-info-card">
          <p className="admin-kicker">Our Services</p>
          <h3 style={{marginBottom:10}}>What services we provide</h3>
          <ul className="caregiver-list">{services.map((s,i)=><li key={i}>{s}</li>)}</ul>
        </div>
        <div className="card caregiver-info-card">
          <p className="admin-kicker">Information & Payment</p>
          <h3 style={{marginBottom:10}}>Required information</h3>
          <ul className="caregiver-list">{required.map((s,i)=><li key={i}>{s}</li>)}</ul>
          <h3 style={{margin:'14px 0 10px'}}>Payment</h3>
          <ul className="caregiver-list">{payment.map((s,i)=><li key={i}>{s}</li>)}</ul>
        </div>
      </div>
      <FormCard id="caregiver" wide title={t('caregiver.formTitle')} type="caregiver" button={t('caregiver.btn')}
        fields={[{ name: 'patientId', label: t('caregiver.patient'), ph: t('caregiver.patient'), full: true, req: true },
          { name: 'update', label: t('caregiver.notes'), type: 'textarea', ph: t('caregiver.notes'), full: true }, { ...rating, full: true }]} />
    </PageShell>
  );
}
