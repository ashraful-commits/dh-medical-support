import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';
import Scanner from '@/components/Scanner';

export const metadata = { title: 'রিপোর্ট ও প্রেসক্রিপশন · DH Medical Support' };

export default function ReportPage() {
  return (
    <PageShell title="রিপোর্ট ও প্রেসক্রিপশন" subtitle="রিপোর্টের ছবি সংরক্ষণ, ডিজিটাল রেকর্ড এবং যাচাইকৃত ওষুধের তালিকা।">
      <FormCard id="report" wide title="রিপোর্ট ও প্রেসক্রিপশন আপলোড" type="report" button="আপলোড করুন"
        file="📷 প্রেসক্রিপশন / রিপোর্টের ছবি নির্বাচন করুন"
        note="সতর্কতা: AI/OCR এর লেখা শনাক্ত করার পর ডাক্তার/ফার্মাসিস্টের যাচাই বাধ্যতামূলক হবে।"
        fields={[{ name: 'patient', label: 'রোগীর নাম', ph: 'রোগীর পূর্ণ নাম', req: true },
          { name: 'reportType', label: 'রিপোর্টের ধরন', type: 'select', options: ['প্রেসক্রিপশন', 'ল্যাব রিপোর্ট', 'এক্স-রে / স্ক্যান', 'ডিসচার্জ সামারি'] },
          { name: 'doctor', label: 'ডাক্তারের নাম (যদি জানা থাকে)', ph: 'ডাক্তারের নাম' },
          { name: 'notes', label: 'নোট', type: 'textarea', ph: 'প্রয়োজনীয় তথ্য লিখুন' }]} />
      <Scanner />
    </PageShell>
  );
}
