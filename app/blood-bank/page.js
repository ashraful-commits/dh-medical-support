import BloodBankPageContent from '@/components/BloodBankPageContent';

export const metadata = {
  title: 'Blood Banks in Bangladesh',
  description: 'Browse blood-bank contact details and listed blood groups, or search by division, district, area, and blood group.',
  alternates: { canonical: '/blood-bank' },
};

export default function BloodBankPage() {
  return <BloodBankPageContent />;
}
