import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export const metadata = { title: 'ইন্স্যুরেন্স · DH Medical Support' };

export default function InsurancePage() {
  return (
    <PageShell title="Insurance Application" subtitle="আবেদন, পলিসির তথ্য এবং ক্লেইম স্ট্যাটাস ব্যবস্থাপনা।">
      <FormCard id="insurance" wide title="Insurance Application" type="insurance" button="আবেদন জমা দিন"
        note="বীমা কভারেজ, প্রিমিয়াম, অনুমোদন ও ক্লেইম সংশ্লিষ্ট অনুমোদিত বীমা প্রতিষ্ঠানের শর্ত অনুযায়ী হবে।"
        fields={[{ name: 'applicant', label: 'আবেদনকারীর নাম', ph: 'পূর্ণ নাম', req: true },
          { name: 'mobile', label: 'মোবাইল নম্বর', ph: '+8801XXXXXXXXX', req: true },
          { name: 'nid', label: 'পাসপোর্ট / NID নম্বর', ph: 'পরিচয়পত্র নম্বর', req: true },
          { name: 'plan', label: 'বীমার ধরন', type: 'select', options: ['স্বাস্থ্য বীমা', 'জীবন বীমা', 'পরিবার বীমা'] },
          { name: 'extra', label: 'অতিরিক্ত তথ্য', type: 'textarea', ph: 'আবেদনের বিবরণ', full: true }]} />
    </PageShell>
  );
}
