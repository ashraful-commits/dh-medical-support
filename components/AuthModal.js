'use client';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

export default function AuthModal({ onClose, onDone }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const { t } = useI18n();

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: mode, name, email, password }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || t('form.error'));
      onDone(d.user);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close">×</button>
        <h3 style={{marginBottom:16}}>{mode === 'login' ? t('auth.login') : t('auth.register')}</h3>
        <form onSubmit={submit} className="form" style={{padding:0,border:'none',boxShadow:'none'}}>
          {mode === 'register' && <label>{t('auth.name')}<input value={name} onChange={e => setName(e.target.value)} required /></label>}
          <label>{t('auth.email')}<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label>{t('auth.password')}<input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} /></label>
          {err && <p className="note err">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? t('auth.wait') : mode === 'login' ? t('auth.loginBtn') : t('auth.registerBtn')}</button>
        </form>
        <p className="switch">{mode === 'login'
          ? <button onClick={() => setMode('register')}>{t('auth.toRegister')}</button>
          : <button onClick={() => setMode('login')}>{t('auth.toLogin')}</button>}</p>
      </div>
    </div>
  );
}
