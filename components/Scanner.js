'use client';
import { useState } from 'react';
export default function Scanner() {
  const [res, setRes] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr(''); setRes(null);
    const r = await fetch('/api/scan', { method: 'POST', body: new FormData(e.target) }); const d = await r.json();
    setBusy(false); r.ok ? setRes(d) : setErr(d.error);
  };
  return (
    <form className="card wide" onSubmit={go} id="scanner">
      <h2>🧠 Smart Prescription Scanner</h2>
      <p className="note">হাতের লেখা যত জটিল হোক, সিস্টেম লেখা শনাক্ত করার চেষ্টা করবে। অস্পষ্ট তথ্য আলাদা করে দেখাবে।</p>
      <div className="grid">
        <label className="drop">প্রেসক্রিপশনের ছবি / PDF দিন<input type="file" name="file" accept="image/*,application/pdf" required /></label>
        <label>রোগীর নাম / Patient ID<input name="patient" placeholder="রোগীর নাম বা আইডি" /></label>
      </div>
      <p className="warn"><b>নিরাপত্তা:</b> OCR শতভাগ নির্ভুল নয়। AI কোনো ওষুধ, ডোজ বা মেয়াদ অনুমান করে পূরণ করবে না। প্রতিটি তথ্য মূল ছবির সঙ্গে মিলিয়ে অনুমোদিত ডাক্তার/ফার্মাসিস্ট যাচাই করবেন।</p>
      <button className="btn" disabled={busy}>{busy ? 'স্ক্যান হচ্ছে…' : 'স্ক্যান চালান'}</button>
      {err && <p className="err">{err}</p>}
      {res && <ul className="results"><li><strong>আপলোড সম্পন্ন — যাচাইয়ের অপেক্ষায়</strong>
        <span>{res.ocr.medicines.length ? res.ocr.medicines.join(', ') : res.ocr.note}</span>
        <a href={res.fileUrl} target="_blank" rel="noreferrer">মূল ছবি দেখুন</a></li></ul>}
    </form>);
}
