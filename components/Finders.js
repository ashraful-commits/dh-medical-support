'use client';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { ServiceTabPanel } from '@/components/ServiceTabs';
import { distanceKm } from '@/lib/distance';

const PharmacyMap = dynamic(() => import('@/components/PharmacyMap'), {
  ssr: false,
  loading: () => <p className="note">Loading map...</p>,
});

const divisions = ['Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet', 'Barishal', 'Rangpur', 'Mymensingh'];
const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

function Results({ items, render, empty }) {
  if (!items) return null;
  if (!items.length) return <p className="note">{empty}</p>;
  return <ul className="results">{items.map((x, i) => (
    <motion.li key={x._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>{render(x)}</motion.li>))}</ul>;
}

export function BloodBankFinder() {
  const { t } = useI18n();
  const [items, setItems] = useState(null), [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    const p = new URLSearchParams(Object.fromEntries(new FormData(e.target)));
    for (const [k, v] of [...p]) if (!v) p.delete(k);
    try {
      const response = await fetch('/api/blood-banks?' + p);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('form.error'));
      setItems(data.items || []);
    } catch (requestError) {
      setError(requestError.message || t('form.error'));
      setItems(null);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="card wide finder-card blood-finder-card" onSubmit={go} id="blood">
      <h2 className="form-card-title">{t('blood.title')}</h2><p className="note">{t('blood.sub')}</p>
      <div className="grid form-grid">
        <label>{t('blood.division')}<select name="division"><option value="">{t('blood.allDivisions')}</option>{divisions.map((d) => <option key={d} value={d}>{t(`division.${d}`)}</option>)}</select></label>
        <label>{t('blood.district')}<input name="district" placeholder={t('blood.district')} /></label>
        <label>{t('blood.area')}<input name="area" placeholder={t('blood.area')} /></label>
        <label>{t('blood.group')}<select name="group"><option value="">{t('blood.allGroups')}</option>{groups.map((g) => <option key={g}>{g}</option>)}</select></label>
      </div>
      <button className="btn" disabled={busy}>{busy ? t('form.sending') : t('blood.search')}</button>
      {error && <p className="err" role="alert">{error}</p>}
      <Results items={items} empty={t('blood.empty')}
        render={(b) => <><strong>{b.name}</strong><span>{b.area}, {b.district}</span><a href={`tel:${b.phone}`}>{b.phone}</a></>} />
    </form>
  );
}

export function PharmacyLocator({ activeTab }) {
  const { t } = useI18n();
  const [pharmacies, setPharmacies] = useState([]);
  const [activePharmacyCount, setActivePharmacyCount] = useState(0);
  const [area, setArea] = useState('');
  const [loadingDirectory, setLoadingDirectory] = useState(true);
  const [directoryError, setDirectoryError] = useState('');
  const [medicine, setMedicine] = useState('');
  const [orderPharmacies, setOrderPharmacies] = useState(null);
  const [searchingStock, setSearchingStock] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderRequestMessage, setOrderRequestMessage] = useState(null);
  const [savingOrderFor, setSavingOrderFor] = useState('');
  const [tracking, setTracking] = useState(false);
  const [position, setPosition] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [travelMode, setTravelMode] = useState('walking');
  const [radiusKm, setRadiusKm] = useState(10);

  useEffect(() => {
    if (activeTab === 'nearby') setTracking(true);
  }, [activeTab]);

  const loadDirectory = async (e) => {
    e?.preventDefault();
    setLoadingDirectory(true);
    setDirectoryError('');
    try {
      const response = await fetch(`/api/pharmacies?area=${encodeURIComponent(area.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('form.error'));
      setPharmacies(data.items || []);
      setActivePharmacyCount(data.totalActive);
    } catch (requestError) {
      setDirectoryError(requestError.message || t('form.error'));
    } finally {
      setLoadingDirectory(false);
    }
  };

  useEffect(() => { loadDirectory(); }, []);

  useEffect(() => {
    if (!tracking) return undefined;
    if (!navigator.geolocation) {
      setLocationError(t('pharmacy.locationUnavailable'));
      setTracking(false);
      setPosition(null);
      return undefined;
    }

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
        setLocationError('');
      },
      (geoError) => {
        setLocationError(geoError.code === 1 ? t('pharmacy.locationDenied') : t('pharmacy.locationUnavailable'));
        setTracking(false);
        setPosition(null);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [tracking, t]);

  const findOrderPharmacies = async (e) => {
    e.preventDefault();
    setSearchingStock(true);
    setOrderError('');
    try {
      const response = await fetch(`/api/pharmacies?medicine=${encodeURIComponent(medicine.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('form.error'));
      setOrderPharmacies(data.items || []);
    } catch (requestError) {
      setOrderError(requestError.message || t('form.error'));
      setOrderPharmacies(null);
    } finally {
      setSearchingStock(false);
    }
  };

  const distanceTo = (pharmacy) => {
    if (!position || !Number.isFinite(pharmacy.latitude) || !Number.isFinite(pharmacy.longitude)) return null;
    return distanceKm(position.latitude, position.longitude, pharmacy.latitude, pharmacy.longitude);
  };

  const nearbyPharmacies = useMemo(() => {
    if (!position) return pharmacies;
    return pharmacies
      .map((pharmacy) => ({ pharmacy, distance: distanceTo(pharmacy) }))
      .filter(({ distance }) => distance !== null && (radiusKm === 0 || distance <= radiusKm))
      .sort((a, b) => a.distance - b.distance)
      .map(({ pharmacy }) => pharmacy);
  }, [pharmacies, position, radiusKm]);

  const toggleTracking = () => {
    setLocationError('');
    if (tracking) {
      setTracking(false);
      setPosition(null);
    } else {
      setTracking(true);
    }
  };

  const orderLink = (pharmacy) => {
    const digits = String(pharmacy.phone || '').replace(/\D/g, '');
    if (!digits || !medicine.trim()) return null;
    const whatsappNumber = digits.startsWith('0') ? `88${digits}` : digits;
    const message = t('pharmacy.orderMessage')
      .replace('{medicine}', medicine.trim())
      .replace('{pharmacy}', pharmacy.name);
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const recordOrderRequest = async (pharmacy) => {
    if (savingOrderFor === pharmacy._id) return;
    setSavingOrderFor(pharmacy._id);
    setOrderRequestMessage('');
    try {
      const response = await fetch('/api/pharmacy-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pharmacyId: pharmacy._id, medicine: medicine.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('form.error'));
      setOrderRequestMessage({ kind: 'success', message: t('pharmacy.orderSaved') });
    } catch {
      setOrderRequestMessage({ kind: 'error', message: t('pharmacy.orderSaveError') });
    } finally {
      setSavingOrderFor('');
    }
  };

  return (
    <div className="pharmacy-page-sections">
      <ServiceTabPanel id="pharmacy-services" tab="nearby" activeTab={activeTab}>
      <section className="card finder-card pharmacy-finder-card" id="pharmacy">
        <h2 className="form-card-title">{t('pharmacy.locatorTitle')}</h2>
        <p className="note">{t('pharmacy.directoryNote')}</p>
        <form className="pharmacy-search-form" onSubmit={loadDirectory}>
          <label>{t('pharmacy.areaSearch')}<input value={area} onChange={(event) => setArea(event.target.value)} placeholder={t('pharmacy.areaSearchPh')} /></label>
          <div className="pharmacy-controls">
            <button className="btn" disabled={loadingDirectory}>{loadingDirectory ? t('form.sending') : t('pharmacy.findNearby')}</button>
            <button className="btn pharmacy-location-btn" type="button" onClick={toggleTracking}>
              {tracking ? t('pharmacy.stopTracking') : t('pharmacy.trackLocation')}
            </button>
            <label className="pharmacy-mode">
              {t('pharmacy.radius')}
              <select value={radiusKm} onChange={(event) => setRadiusKm(Number(event.target.value))}>
                <option value={0.5}>0.5 km</option>
                <option value={1}>1 km</option>
                <option value={5}>5 km</option>
                <option value={10}>10 km</option>
                <option value={20}>20 km</option>
                <option value={50}>50 km</option>
                <option value={0}>{t('pharmacy.anyDistance')}</option>
              </select>
            </label>
            <label className="pharmacy-mode">
              {t('pharmacy.travelMode')}
              <select value={travelMode} onChange={(event) => setTravelMode(event.target.value)}>
                <option value="walking">{t('pharmacy.walking')}</option>
                <option value="driving">{t('pharmacy.driving')}</option>
              </select>
            </label>
          </div>
        </form>
        {locationError && <p className="err" role="status">{locationError}</p>}
        {directoryError && <p className="err" role="alert">{directoryError}</p>}
        {tracking && !locationError && <p className="note">{t('pharmacy.trackingNote')}</p>}
        {tracking && position && <>
          <p className="note">{t('pharmacy.mapCount').replace('{count}', String(nearbyPharmacies.length))}</p>
          <PharmacyMap position={position} pharmacies={nearbyPharmacies} travelMode={travelMode} t={t} />
        </>}
        {loadingDirectory ? <p className="note">{t('form.sending')}</p> : (
          nearbyPharmacies.length ? (
            <ul className="results pharmacy-results">
              {nearbyPharmacies.map((p) => {
                const distance = distanceTo(p);
                const destination = Number.isFinite(p.latitude) && Number.isFinite(p.longitude)
                  ? `${p.latitude},${p.longitude}`
                  : `${p.name}, ${p.address || ''}, ${p.area || ''}, ${p.district || ''}`;
                const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=${travelMode}`;
                return (
                  <li key={p._id} className="pharmacy-result">
                    <div className="pharmacy-result-heading">
                      <strong>{p.name}{p.licenseVerified ? ' ✓' : ''}</strong>
                      {distance !== null && <span className="pharmacy-distance">
                        {distance <= 0.03 && position.accuracy <= 50
                          ? t('pharmacy.arrived')
                          : `${distance < 1 ? `${Math.round(distance * 1000)} m` : `${distance.toFixed(1)} km`} ${t('pharmacy.directDistance')}`}
                      </span>}
                    </div>
                    <span>{[p.address, p.area, p.district].filter(Boolean).join(', ') || t('pharmacy.addressUnavailable')}</span>
                    {p.phone && <a href={`tel:${p.phone}`}>{t('pharmacy.call')} · {p.phone}</a>}
                    <div className="pharmacy-actions">
                      <a href={directions} target="_blank" rel="noreferrer">{t('pharmacy.directions')}</a>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <p className="note">
            {activePharmacyCount === 0
              ? t('pharmacy.noListings')
              : tracking && position
                ? t('pharmacy.noNearby')
                : t('pharmacy.noResults')}
          </p>
        )}
        <p className="pharmacy-disclaimer">{t('pharmacy.locationDisclaimer')}</p>
      </section>
      </ServiceTabPanel>

      <ServiceTabPanel id="pharmacy-services" tab="order" activeTab={activeTab}>
      <section className="card finder-card pharmacy-order-card" id="order-medicine">
        <h2 className="form-card-title">{t('pharmacy.orderTitle')}</h2>
        <p className="note">{t('pharmacy.orderSub')}</p>
        <form className="pharmacy-search-form" onSubmit={findOrderPharmacies}>
          <label>{t('pharmacy.medicine')}<input value={medicine} onChange={(event) => setMedicine(event.target.value)} placeholder={t('pharmacy.medicinePh')} required /></label>
          <button className="btn" disabled={searchingStock}>{searchingStock ? t('form.sending') : t('pharmacy.findStock')}</button>
        </form>
        {orderError && <p className="err" role="alert">{orderError}</p>}
        {orderRequestMessage && <p className={orderRequestMessage.kind === 'success' ? 'ok' : 'err'} role="status">{orderRequestMessage.message}</p>}
        {orderPharmacies && (orderPharmacies.length ? (
          <ul className="results pharmacy-results">
            {orderPharmacies.map((p) => {
              const whatsapp = orderLink(p);
              return (
                <li key={p._id} className="pharmacy-result">
                  <strong>{p.name}{p.licenseVerified ? ' ✓' : ''}</strong>
                  <span>{[p.address, p.area, p.district].filter(Boolean).join(', ')}</span>
                  <span className="stock-listed">{t('pharmacy.listedStock')}: {medicine}</span>
                  <div className="pharmacy-actions">
                    {p.phone && <a href={`tel:${p.phone}`}>{t('pharmacy.call')} · {p.phone}</a>}
                    {whatsapp && <a className="btn sm" href={whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => recordOrderRequest(p)}>{t('pharmacy.orderWhatsApp')}</a>}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <p className="note">{t('pharmacy.noStockResults')}</p>)}
        <p className="pharmacy-disclaimer">{t('pharmacy.orderDisclaimer')}</p>
      </section>
      </ServiceTabPanel>
    </div>
  );
}