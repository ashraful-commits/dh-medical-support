import PageShell from '@/components/PageShell';
import { BloodBankFinder, PharmacyLocator } from '@/components/Finders';

export const metadata = { title: 'ফার্মেসি ও ব্লাড ব্যাংক · DH Medical Support' };

export default function PharmacyPage() {
  return (
    <PageShell title="ফার্মেসি ও ব্লাড ব্যাংক" subtitle="ফার্মেসির ঠিকানা, যোগাযোগ, যাচাইকৃত স্টক ও ব্লাড ব্যাংক তথ্য।">
      <PharmacyLocator />
      <BloodBankFinder />
    </PageShell>
  );
}
