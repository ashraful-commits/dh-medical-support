'use client';
import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import DirectoryImage from '@/components/DirectoryImage';
import Link from 'next/link';

function directionsFor(pharmacy) {
  const hasCoordinates = Number.isFinite(pharmacy.latitude) && Number.isFinite(pharmacy.longitude);
  const destination = hasCoordinates
    ? `${pharmacy.latitude},${pharmacy.longitude}`
    : [pharmacy.name, pharmacy.address, pharmacy.area, pharmacy.district].filter(Boolean).join(', ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

function CardTabs({ id, tabs, active, onChange }) {
  return (
    <div className="dir-card-tabs" role="tablist" aria-label="Card sections">
      {tabs.map(([key, label]) => (
        <button key={key} type="button" role="tab" aria-selected={active === key} aria-controls={`${id}-${key}`} id={`${id}-tab-${key}`} className={`dir-card-tab${active === key ? ' active' : ''}`} onClick={() => onChange(key)}>{label}</button>
      ))}
    </div>
  );
}

function PharmacyCard({ pharmacy, t }) {
  const [tab, setTab] = useState('info');
  const id = `ph-${pharmacy._id}`;
  const tabs = [['info', t('card.info')], ['medicines', t('card.medicines')], ['contact', t('card.contact')]];
  const meds = pharmacy.medicines || [];
  return (
    <article className="pharmacy-directory-card">
      <DirectoryImage src={pharmacy.imageUrl} kind="pharmacy" />
      <div className="pharmacy-directory-card-top">
        <span className="pharmacy-directory-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M4 21V7.5L12 3l8 4.5V21M9 21v-6h6v6M9 9h6M12 6v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        {pharmacy.isDemo
          ? <span className="directory-demo-badge">{t('directory.demoBadge')}</span>
          : <span className={`pharmacy-license-badge ${pharmacy.licenseVerified ? 'verified' : 'unverified'}`}>{pharmacy.licenseVerified ? t('pharmacy.verifiedLicense') : t('pharmacy.licenseUnverified')}</span>}
      </div>
      <div className="pharmacy-directory-card-content">
        <h3>{pharmacy.name}</h3>
        <p className="pharmacy-directory-address">{[pharmacy.area, pharmacy.district].filter(Boolean).join(', ') || t('pharmacy.addressUnavailable')}</p>
        <CardTabs id={id} tabs={tabs} active={tab} onChange={setTab} />
        <div className="dir-card-panel" role="tabpanel" id={`${id}-${tab}`} aria-labelledby={`${id}-tab-${tab}`}>
          {tab === 'info' && (
            <p className="pharmacy-directory-address">{[pharmacy.address, pharmacy.area, pharmacy.district].filter(Boolean).join(', ') || t('pharmacy.addressUnavailable')}</p>
          )}
          {tab === 'medicines' && (
            <div className="pharmacy-medicine-tags">
              {meds.length ? (
                <div className="pharmacy-medicine-tag-list">
                  {meds.slice(0, 8).map((medicine) => <span key={medicine}>{medicine}</span>)}
                  {meds.length > 8 && <span>+{meds.length - 8}</span>}
                </div>
              ) : <span className="note">{t('pharmacy.noMedicineList')}</span>}
            </div>
          )}
          {tab === 'contact' && (
            <div className="dir-card-contact">
              {pharmacy.phone ? <p className="dir-card-phone">{pharmacy.phone}</p> : <span className="note">{t('pharmacy.addressUnavailable')}</span>}
              {pharmacy.isDemo && <p className="directory-demo-note">{t('directory.demoWarning')}</p>}
            </div>
          )}
        </div>
      </div>
      <div className="pharmacy-directory-actions">
        {pharmacy.isDemo ? <>
          <button className="btn ghost-dark" type="button" disabled>{t('pharmacy.call')}</button>
          <button className="btn ghost-dark" type="button" disabled>{t('chat.start')}</button>
          <button className="btn" type="button" disabled>{t('pharmacy.directions')}</button>
        </> : <>
          {pharmacy.phone && <a className="btn ghost-dark" href={`tel:${pharmacy.phone}`}>{t('pharmacy.call')}</a>}
          {pharmacy.chatAvailable
            ? <Link className="btn ghost-dark" href={`/chat?providerType=pharmacy&providerId=${encodeURIComponent(pharmacy._id)}`}>{t('chat.start')}</Link>
            : <button className="btn ghost-dark" type="button" disabled title={t('chat.notLinked')}>{t('chat.start')}</button>}
          {!pharmacy.chatAvailable && <p className="chat-setup-note">{t('chat.notLinked')}</p>}
          <a className="btn" href={directionsFor(pharmacy)} target="_blank" rel="noreferrer">{t('pharmacy.directions')}</a>
        </>}
      </div>
    </article>
  );
}

export default function PharmacyDirectory() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/pharmacies?all=1');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('form.error'));
      setItems(data.items || []);
    } catch (requestError) {
      setError(requestError.message || t('form.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    if (!search) return items;
    return items.filter((pharmacy) => [
      pharmacy.name,
      pharmacy.address,
      pharmacy.area,
      pharmacy.district,
      ...(pharmacy.medicines || []),
    ].filter(Boolean).join(' ').toLocaleLowerCase().includes(search));
  }, [items, query]);

  return (
    <section className="pharmacy-directory" aria-labelledby="pharmacy-directory-title">
      <header className="pharmacy-directory-heading">
        <div>
          <p className="doctor-eyebrow">{t('pharmacy.directoryEyebrow')}</p>
          <h2 id="pharmacy-directory-title">{t('pharmacy.directoryTitle')}</h2>
          <p>{t('pharmacy.directoryDescription')}</p>
        </div>
        <div className="pharmacy-directory-heading-actions">
          <span className="doctor-result-count" aria-live="polite">
            {filtered.length} {t('pharmacy.directoryCount')}
          </span>
          <button className="btn ghost-dark sm" type="button" onClick={load} disabled={loading}>
            {loading ? t('form.sending') : t('pharmacy.refresh')}
          </button>
        </div>
      </header>

      <label className="pharmacy-directory-search">
        <span>{t('pharmacy.directorySearch')}</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('pharmacy.directorySearchPh')} />
      </label>

      {error && <p className="err" role="alert">{error}</p>}
      {loading ? (
        <p className="note" role="status">{t('form.sending')}</p>
      ) : items.length === 0 ? (
        <div className="doctor-empty card">
          <span className="doctor-empty-icon" aria-hidden="true">+</span>
          <h3>{t('pharmacy.directoryEmptyTitle')}</h3>
          <p>{t('pharmacy.directoryEmptyDescription')}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="doctor-empty card">
          <h3>{t('pharmacy.directoryNoMatches')}</h3>
          <button className="btn ghost-dark" type="button" onClick={() => setQuery('')}>
            {t('doctor.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="pharmacy-directory-grid">
          {filtered.map((pharmacy) => <PharmacyCard key={pharmacy._id} pharmacy={pharmacy} t={t} />)}
        </div>
      )}
    </section>
  );
}
