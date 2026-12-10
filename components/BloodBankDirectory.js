'use client';
import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { distanceKm } from '@/lib/distance';
import DirectoryImage from '@/components/DirectoryImage';
import Link from 'next/link';

function directionsFor(bank) {
  const hasCoordinates = Number.isFinite(bank.latitude) && Number.isFinite(bank.longitude);
  const destination = hasCoordinates
    ? `${bank.latitude},${bank.longitude}`
    : [bank.address, bank.area, bank.district, bank.division].filter(Boolean).join(', ');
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

function BloodBankCard({ bank, distance, t }) {
  const [tab, setTab] = useState('info');
  const id = `bb-${bank._id}`;
  const tabs = [['info', t('card.info')], ['groups', t('card.groups')], ['contact', t('card.contact')]];
  const groups = bank.groups || [];
  return (
    <article className="blood-directory-card">
      <DirectoryImage src={bank.imageUrl} kind="blood" />
      <div className="blood-directory-card-top">
        <span className="blood-directory-icon" aria-hidden="true">+</span>
        {bank.isDemo
          ? <span className="directory-demo-badge">{t('directory.demoBadge')}</span>
          : <span className="blood-directory-location">{[bank.area, bank.district].filter(Boolean).join(', ')}</span>}
      </div>
      <div className="blood-directory-card-content">
        <h3>{bank.name}</h3>
        {distance !== null && <span className="pharmacy-distance">{distance < 1 ? `${Math.round(distance * 1000)} m` : `${distance.toFixed(1)} km`}</span>}
        <CardTabs id={id} tabs={tabs} active={tab} onChange={setTab} />
        <div className="dir-card-panel" role="tabpanel" id={`${id}-${tab}`} aria-labelledby={`${id}-tab-${tab}`}>
          {tab === 'info' && <p>{bank.address || [bank.area, bank.district, bank.division].filter(Boolean).join(', ')}</p>}
          {tab === 'groups' && (
            <div className="blood-group-tags">
              {groups.length ? groups.map((group) => <span key={group}>{group}</span>) : <span className="note">{t('blood.noGroupsListed')}</span>}
              <p className="pharmacy-disclaimer">{t('blood.confirmAvailability')}</p>
            </div>
          )}
          {tab === 'contact' && (
            <div className="dir-card-contact">
              {bank.phone ? <p className="dir-card-phone">{bank.phone}</p> : <span className="note">{t('pharmacy.addressUnavailable')}</span>}
              {bank.isDemo && <p className="directory-demo-note">{t('directory.demoWarning')}</p>}
            </div>
          )}
        </div>
      </div>
      <div className="blood-directory-actions">
        {bank.isDemo ? <>
          <button className="btn ghost-dark" type="button" disabled>{t('pharmacy.call')}</button>
          <button className="btn ghost-dark" type="button" disabled>{t('chat.start')}</button>
          <button className="btn" type="button" disabled>{t('pharmacy.directions')}</button>
        </> : <>
          {bank.phone && <a className="btn ghost-dark" href={`tel:${bank.phone}`}>{t('pharmacy.call')} · {bank.phone}</a>}
          {bank.chatAvailable
            ? <Link className="btn ghost-dark" href={`/chat?providerType=bloodbank&providerId=${encodeURIComponent(bank._id)}`}>{t('chat.start')}</Link>
            : <button className="btn ghost-dark" type="button" disabled title={t('chat.notLinked')}>{t('chat.start')}</button>}
          {!bank.chatAvailable && <p className="chat-setup-note">{t('chat.notLinked')}</p>}
          <a className="btn" href={directionsFor(bank)} target="_blank" rel="noreferrer">{t('pharmacy.directions')}</a>
        </>}
      </div>
    </article>
  );
}

export default function BloodBankDirectory({ nearbyOnly = false }) {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [position, setPosition] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [locating, setLocating] = useState(false);
  const [retryLocation, setRetryLocation] = useState(0);
  const [radiusKm, setRadiusKm] = useState(10);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/blood-banks?all=1');
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t('form.error'));
        setItems(data.items || []);
      } catch (requestError) {
        setError(requestError.message || t('form.error'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [t]);

  useEffect(() => {
    if (!nearbyOnly) {
      setPosition(null);
      setLocationError('');
      setLocating(false);
      return undefined;
    }
    if (!navigator.geolocation) {
      setLocationError(t('pharmacy.locationUnavailable'));
      return undefined;
    }
    setLocationError('');
    setLocating(true);
    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        setLocationError('');
        setLocating(false);
      },
      (geoError) => {
        setPosition(null);
        setLocationError(geoError.code === 1 ? t('pharmacy.locationDenied') : t('pharmacy.locationUnavailable'));
        setLocating(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [nearbyOnly, retryLocation, t]);

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    let results = items.map((bank) => ({
      bank,
      distance: nearbyOnly && position
        && Number.isFinite(bank.latitude) && Number.isFinite(bank.longitude)
        ? distanceKm(position.latitude, position.longitude, bank.latitude, bank.longitude)
        : null,
    }));
    if (nearbyOnly && position) {
      results = results.filter(({ distance }) => distance !== null && distance <= radiusKm);
      results.sort((a, b) => a.distance - b.distance);
    }
    if (search) {
      results = results.filter(({ bank }) => [
        bank.name, bank.division, bank.district, bank.area, bank.address, bank.phone, ...(bank.groups || []),
      ].filter(Boolean).join(' ').toLocaleLowerCase().includes(search));
    }
    return results;
  }, [items, nearbyOnly, position, query, radiusKm]);

  return (
    <section className="blood-directory" aria-labelledby="blood-directory-title">
      <header className="blood-directory-heading">
        <div>
          <p className="doctor-eyebrow">{t('blood.directoryEyebrow')}</p>
          <h2 id="blood-directory-title">{t('blood.directoryTitle')}</h2>
          <p>{t('blood.directorySub')}</p>
        </div>
        <span className="doctor-result-count" aria-live="polite">{filtered.length} {t('blood.directoryCount')}</span>
      </header>
      <label className="pharmacy-directory-search">
        <span>{t('blood.directorySearch')}</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('blood.directorySearchPh')} />
      </label>
      {nearbyOnly && <label className="pharmacy-directory-search blood-radius">
        <span>{t('pharmacy.radius')}</span>
        <select value={radiusKm} onChange={(event) => setRadiusKm(Number(event.target.value))}>
          {[1, 5, 10, 20, 50].map((radius) => <option key={radius} value={radius}>{radius} km</option>)}
        </select>
      </label>}
      {error && <p className="err" role="alert">{error}</p>}
      {loading ? <p className="note" role="status">{t('form.sending')}</p> : items.length === 0 ? (
        <div className="doctor-empty card">
          <span className="doctor-empty-icon" aria-hidden="true">+</span>
          <h3>{t('blood.directoryEmptyTitle')}</h3>
          <p>{t('blood.directoryEmptySub')}</p>
        </div>
      ) : nearbyOnly && !position ? (
        <div className="doctor-empty card">
          <h3>{locationError || (locating ? t('blood.locating') : t('pharmacy.locationUnavailable'))}</h3>
          {locationError && <button className="btn ghost-dark" type="button" onClick={() => setRetryLocation((value) => value + 1)}>{t('blood.retryLocation')}</button>}
        </div>
      ) : filtered.length === 0 ? (
        <div className="doctor-empty card">
          <h3>{nearbyOnly ? t('blood.noNearby') : t('blood.directoryNoMatches')}</h3>
          {query && <button className="btn ghost-dark" type="button" onClick={() => setQuery('')}>{t('doctor.clearFilters')}</button>}
        </div>
      ) : (
        <div className="blood-directory-grid">
          {filtered.map(({ bank, distance }) => <BloodBankCard key={bank._id} bank={bank} distance={distance} t={t} />)}
        </div>
      )}
    </section>
  );
}
