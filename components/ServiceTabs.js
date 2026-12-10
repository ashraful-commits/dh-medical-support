'use client';
import { useState } from 'react';

export function ServiceTabList({ id, label, tabs, activeTab, onChange }) {
  const handleKeyDown = (event) => {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    onChange(nextTab.id);
    document.getElementById(`${id}-tab-${nextTab.id}`)?.focus();
  };

  return (
    <div className="service-tab-list" role="tablist" aria-label={label} onKeyDown={handleKeyDown}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          id={`${id}-tab-${tab.id}`}
          className="service-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-controls={`${id}-panel-${tab.id}`}
          tabIndex={activeTab === tab.id ? 0 : -1}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function ServiceTabPanel({ id, tab, activeTab, children }) {
  return (
    <section
      id={`${id}-panel-${tab}`}
      className="service-tab-panel"
      role="tabpanel"
      aria-labelledby={`${id}-tab-${tab}`}
      tabIndex="0"
      hidden={activeTab !== tab}
    >
      {children}
    </section>
  );
}

export default function ServiceTabs({ id, label, tabs, initialTab }) {
  const [activeTab, setActiveTab] = useState(initialTab || tabs[0]?.id || '');
  return (
    <div className="service-tabs">
      <ServiceTabList id={id} label={label} tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      {tabs.map((tab) => (
        <ServiceTabPanel key={tab.id} id={id} tab={tab.id} activeTab={activeTab}>
          {tab.content}
        </ServiceTabPanel>
      ))}
    </div>
  );
}
