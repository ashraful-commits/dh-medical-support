import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';

export const metadata = { title: 'ডাক্তার ও ভিডিও কল · DH Medical Support' };

export default function DoctorPage() {
  return (
    <PageShell title="ডাক্তার ও ভিডিও কনসালটেশন" subtitle="ডাক্তারের প্রোফাইল, অ্যাপয়েন্টমেন্ট এবং ভিডিও কনসালটেশনের ব্যবস্থা।">
      <FormCard id="doctor" wide title="ডাক্তার ও ভিডিও কনসালটেশন" type="appointment" button="অ্যাপয়েন্টমেন্ট অনুরোধ"
        note="ভিডিও কল বাস্তবায়নে ডাক্তার যাচাই, বুকিং ও নিরাপদ ভিডিও অবকাঠামো প্রয়োজন।"
        fields={[{ name: 'specialty', label: 'বিশেষজ্ঞতা নির্বাচন', type: 'select', options: ['মেডিসিন', 'গাইনি', 'শিশু', 'হৃদরোগ', 'অর্থোপেডিক্স'], full: true },
          { name: 'date', label: 'পছন্দের তারিখ', type: 'date', full: true, req: true },
          { name: 'contact', label: 'মোবাইল নম্বর', ph: '+8801XXXXXXXXX', full: true, req: true }]} />
    </PageShell>
  );
}
