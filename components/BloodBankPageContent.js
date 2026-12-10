'use client';
import { useState } from 'react';
import PageShell from '@/components/PageShell';
import { BloodBankFinder } from '@/components/Finders';
import BloodBankDirectory from '@/components/BloodBankDirectory';
import { ServiceTabList, ServiceTabPanel } from '@/components/ServiceTabs';
import { useI18n } from '@/lib/i18n';

export default function BloodBankPageContent() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('all');
  const tabs = [
    { id: 'all', label: t('blood.tab.all') },
    { id: 'nearby', label: t('blood.tab.nearby') },
    { id: 'search', label: t('blood.tab.search') },
  ];

  return (
    <PageShell title={t('blood.pageTitle')} subtitle={t('blood.pageSub')}>
      <div className="service-tabs">
        <ServiceTabList id="blood-bank" label={t('blood.tabsLabel')} tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        <ServiceTabPanel id="blood-bank" tab="all" activeTab={activeTab}>
          <BloodBankDirectory />
        </ServiceTabPanel>
        <ServiceTabPanel id="blood-bank" tab="nearby" activeTab={activeTab}>
          <BloodBankDirectory nearbyOnly={activeTab === 'nearby'} />
        </ServiceTabPanel>
        <ServiceTabPanel id="blood-bank" tab="search" activeTab={activeTab}>
          <BloodBankFinder />
        </ServiceTabPanel>
      </div>
    </PageShell>
  );
}
