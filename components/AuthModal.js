'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';

export default function AuthModal({ onClose, onDone }) {
  const { t } = useI18n();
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
        <h3>{mode === 'login' ? t('auth.login') : t('auth.register')}</h3>
        {mode === 'register' && <input placeholder={t('auth.name')} onChange={set('name')} required />}
        <input type="email" placeholder={t('auth.email')} onChange={set('email')} required />
        <input type="password" placeholder={t('auth.password')} onChange={set('password')} required />
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? t('auth.wait') : mode === 'login' ? t('auth.loginBtn') : t('auth.registerBtn')}</button>
        <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? t('auth.toRegister') : t('auth.toLogin')}</button>
      </motion.form>
    </div>
  );
}