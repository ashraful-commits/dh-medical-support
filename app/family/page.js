import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export const metadata = { title: 'বিদেশে থাকা পরিবার · DH Medical Support' };

export default function FamilyPage() {
  return (
    <PageShell title="Family Access" subtitle="বিদেশে থাকা পরিবারের সদস্যরা রোগীর চিকিৎসার আপডেট দেখতে পারবেন।">
      <FormCard id="family" wide title="Family Access" type="family" button="অ্যাক্সেস অনুরোধ"
        note="রোগীর অনুমতি ছাড়া মেডিকেল তথ্য শেয়ার করা হবে না।"
        fields={[{ name: 'contact', label: 'পরিবারের সদস্যের ইমেইল / মোবাইল', ph: 'ইমেইল বা মোবাইল নম্বর', full: true, req: true },
          { name: 'relation', label: 'সম্পর্ক', type: 'select', options: ['সন্তান', 'স্বামী/স্ত্রী', 'পিতা/মাতা', 'ভাই/বোন', 'অন্যান্য'], full: true }]} />
    </PageShell>
  );
}
