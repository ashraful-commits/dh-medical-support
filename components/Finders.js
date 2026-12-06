'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
const divisions = ['ঢাকা', 'চট্টগ্রাম', 'খুলনা', 'রাজশাহী', 'সিলেট', 'বরিশাল', 'রংপুর', 'ময়মনসিংহ'];
const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
function Results({ items, render, empty }) {
  if (!items) return null;
  if (!items.length) return <p className="note">{empty}</p>;
  return <ul className="results">{items.map((x, i) => (
    <motion.li key={x._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>{render(x)}</motion.li>))}</ul>;
}
export function BloodBankFinder() {
  const [items, setItems] = useState(null), [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true);
    const p = new URLSearchParams(Object.fromEntries(new FormData(e.target)));
    for (const [k, v] of [...p]) if (!v) p.delete(k);
    const d = await fetch('/api/blood-banks?' + p).then((r) => r.json()).catch(() => ({ items: [] }));
    setItems(d.items || []); setBusy(false);
  };
  return (
    <form className="card wide" onSubmit={go} id="blood">
      <h2>🩸 Blood Bank Finder</h2><p className="note">জেলা, এলাকা ও রক্তের গ্রুপ অনুযায়ী ব্লাড ব্যাংক খুঁজুন।</p>
      <div className="grid">
        <label>বিভাগ<select name="division"><option value="">বিভাগ নির্বাচন করুন</option>{divisions.map((d) => <option key={d}>{d}</option>)}</select></label>
        <label>জেলা<input name="district" placeholder="যেমন: ঢাকা, নারায়ণগঞ্জ" /></label>
        <label>এলাকা / থানা<input name="area" placeholder="যেমন: ধানমন্ডি, মিরপুর" /></label>
        <label>রক্তের গ্রুপ<select name="group">{groups.map((g) => <option key={g}>{g}</option>)}</select></label>
      </div>
      <button className="btn" disabled={busy}>{busy ? 'খোঁজা হচ্ছে…' : 'ব্লাড ব্যাংক খুঁজুন'}</button>
      <Results items={items} empty="কোনো ফলাফল পাওয়া যায়নি। জেলা বা গ্রুপ বদলে দেখুন।"
        render={(b) => <><strong>{b.name}</strong><span>{b.area}, {b.district}</span><a href={`tel:${b.phone}`}>{b.phone}</a></>} />
    </form>);
}
export function PharmacyLocator() {
  const [items, setItems] = useState(null);
  const go = async (e) => {
    e.preventDefault();
    const q = new FormData(e.target).get('q');
    const d = await fetch('/api/pharmacies?q=' + encodeURIComponent(q || '')).then((r) => r.json()).catch(() => ({ items: [] }));
    setItems(d.items || []);
  };
  return (
    <form className="card" onSubmit={go} id="pharmacy">
      <h2>Pharmacy Locator</h2>
      <label>ওষুধের নাম / এলাকা<input name="q" placeholder="ওষুধ বা এলাকার নাম" /></label>
      <p className="note">ফার্মেসি যাচাই, লাইসেন্স এবং স্টক আপডেট নিশ্চিত করে ফলাফল দেখানো হবে।</p>
      <button className="btn">ফার্মেসি খুঁজুন</button>
      <Results items={items} empty="কিছু পাওয়া যায়নি।"
        render={(p) => <><strong>{p.name}{p.licenseVerified ? ' ✓' : ''}</strong><span>{p.area}, {p.district}</span><a href={`tel:${p.phone}`}>{p.phone}</a></>} />
    </form>);
}
