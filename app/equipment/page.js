import PageShell from '@/components/PageShell';
import Equipment from '@/components/Equipment';

export const metadata = { title: 'মেডিকেল ইকুইপমেন্ট · DH Medical Support' };

export default function EquipmentPage() {
  return (
    <PageShell title="মেডিকেল ইকুইপমেন্ট" subtitle="মেডিকেল যন্ত্রপাতি বিক্রি ও ৩৬০° ভিউতে পণ্য দেখার সুবিধা।">
      <Equipment />
    </PageShell>
  );
}
