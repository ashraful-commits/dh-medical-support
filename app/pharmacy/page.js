'use client';
import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import PageShell from '@/components/PageShell';
import { PharmacyLocator } from '@/components/Finders';
import PharmacyDirectory from '@/components/PharmacyDirectory';
import { ServiceTabList, ServiceTabPanel } from '@/components/ServiceTabs';

export default function PharmacyPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('all');
  const tabs = [
    { id: 'all', label: t('pharmacy.tab.all') },
    { id: 'nearby', label: t('pharmacy.tab.nearby') },
    { id: 'order', label: t('pharmacy.tab.order') },
  ];

  useEffect(() => {
    const activateHashTab = () => {
      if (window.location.hash === '#order-medicine') setActiveTab('order');
      else if (window.location.hash === '#pharmacy') setActiveTab('nearby');
    };
    activateHashTab();
    window.addEventListener('hashchange', activateHashTab);
    return () => window.removeEventListener('hashchange', activateHashTab);
  }, []);

  return (
    <PageShell title={t('pharmacy.title')} subtitle={t('pharmacy.sub')}>
      <div className="service-tabs">
        <ServiceTabList id="pharmacy-services" label={t('pharmacy.tabsLabel')} tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        <ServiceTabPanel id="pharmacy-services" tab="all" activeTab={activeTab}>
          <PharmacyDirectory />
        </ServiceTabPanel>
        <PharmacyLocator activeTab={activeTab} />
      </div>
    </PageShell>
  );
}