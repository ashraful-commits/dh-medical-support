'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
export default function AuthModal({ onClose, onDone }) {
  const [mode, setMode] = useState('login'), [f, setF] = useState({}), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: mode, ...f }) });
    const d = await r.json(); setBusy(false);
    r.ok ? onDone(d.user) : setErr(d.error);
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="overlay" onClick={onClose}>
      <motion.form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 24 }}>
        <h3>{mode === 'login' ? 'লগইন করুন' : 'অ্যাকাউন্ট খুলুন'}</h3>
        {mode === 'register' && <input placeholder="পূর্ণ নাম" onChange={set('name')} required />}
        <input type="email" placeholder="ইমেইল" onChange={set('email')} required />
        <input type="password" placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" onChange={set('password')} required />
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'অপেক্ষা করুন…' : mode === 'login' ? 'লগইন' : 'রেজিস্টার'}</button>
        <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'নতুন? অ্যাকাউন্ট খুলুন' : 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন'}</button>
      </motion.form>
    </div>);
}
