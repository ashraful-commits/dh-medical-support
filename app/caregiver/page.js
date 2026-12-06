import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export const metadata = { title: 'Patient Care · DH Medical Support' };

const rating = { name: 'rating', label: 'সেবার রেটিং', type: 'select', options: ['৫ - খুব ভালো', '৪ - ভালো', '৩ - মোটামুটি', '২ - খারাপ', '১ - খুব খারাপ'] };

export default function CaregiverPage() {
  return (
    <PageShell title="Caregiver Update & Review" subtitle="কেয়ারগিভারের দৈনিক আপডেট, দায়িত্ব ও রোগীর ফিডব্যাক।">
      <FormCard id="caregiver" wide title="Caregiver Update & Review" type="caregiver" button="আপডেট জমা"
        fields={[{ name: 'patientId', label: 'রোগীর আইডি', ph: 'Patient ID', full: true, req: true },
          { name: 'update', label: 'আজকের আপডেট', type: 'textarea', ph: 'রোগীর যত্ন, খাবার, চলাফেরা ও পর্যবেক্ষণ', full: true }, { ...rating, full: true }]} />
    </PageShell>
  );
}
