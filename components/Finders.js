'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';

const divisions = ['ঢাকা', 'চট্টগ্রাম', 'খুলনা', 'রাজশাহী', 'সিলেট', 'বরিশাল', 'রংপুর', 'ময়মনসিংহ'];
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
  const go = async (e) => {
    e.preventDefault(); setBusy(true);
    const p = new URLSearchParams(Object.fromEntries(new FormData(e.target)));
    for (const [k, v] of [...p]) if (!v) p.delete(k);
    const d = await fetch('/api/blood-banks?' + p).then((r) => r.json()).catch(() => ({ items: [] }));
    setItems(d.items || []); setBusy(false);
  };
  return (
    <form className="card wide finder-card blood-finder-card" onSubmit={go} id="blood">
      <h2 className="form-card-title">{t('report.title')}</h2><p className="note">{t('pharmacy.sub')}</p>
      <div className="grid form-grid">
        <label>{t('pharmacy.location')}<select name="division"><option value="">{t('pharmacy.locationPh')}</option>{divisions.map((d) => <option key={d}>{d}</option>)}</select></label>
        <label>{t('pharmacy.location')}<input name="district" placeholder={t('pharmacy.locationPh')} /></label>
        <label>{t('pharmacy.location')}<input name="area" placeholder={t('pharmacy.locationPh')} /></label>
        <label>{t('pharmacy.location')}<select name="group">{groups.map((g) => <option key={g}>{g}</option>)}</select></label>
      </div>
      <button className="btn" disabled={busy}>{busy ? t('form.sending') : t('pharmacy.btn')}</button>
      <Results items={items} empty={t('pharmacy.locationPh')}
        render={(b) => <><strong>{b.name}</strong><span>{b.area}, {b.district}</span><a href={`tel:${b.phone}`}>{b.phone}</a></>} />
    </form>
  );
}

export function PharmacyLocator() {
  const { t } = useI18n();
  const [items, setItems] = useState(null);
  const go = async (e) => {
    e.preventDefault();
    const q = new FormData(e.target).get('q');
    const d = await fetch('/api/pharmacies?q=' + encodeURIComponent(q || '')).then((r) => r.json()).catch(() => ({ items: [] }));
    setItems(d.items || []);
  };
  return (
    <form className="card finder-card pharmacy-finder-card" onSubmit={go} id="pharmacy">
      <h2 className="form-card-title">{t('pharmacy.title')}</h2>
      <label>{t('pharmacy.medicine')}<input name="q" placeholder={t('pharmacy.medicinePh')} /></label>
      <p className="note">{t('pharmacy.sub')}</p>
      <button className="btn">{t('pharmacy.btn')}</button>
      <Results items={items} empty={t('pharmacy.locationPh')}
        render={(p) => <><strong>{p.name}{p.licenseVerified ? ' ✓' : ''}</strong><span>{p.area}, {p.district}</span><a href={`tel:${p.phone}`}>{p.phone}</a></>} />
    </form>
  );
}