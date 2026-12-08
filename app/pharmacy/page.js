'use client';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import { BloodBankFinder, PharmacyLocator } from '@/components/Finders';

export default function PharmacyPage() {
  const { t } = useI18n();
  return (
    <PageShell title={t('pharmacy.title')} subtitle={t('pharmacy.sub')}>
      <PharmacyLocator />
      <BloodBankFinder />
    </PageShell>
  );
}