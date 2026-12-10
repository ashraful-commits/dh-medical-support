'use client';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

const IconUser = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconMail = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="m3 7 9 6 9-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconLock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8 11V7a4 4 0 1 1 8 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const IconEye = ({ off }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
    {off && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
  </svg>
);

export default function AuthModal({ onClose, onDone }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const { t } = useI18n();

  const switchMode = (next) => {
    setMode(next);
    setErr('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const r = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: mode, name, email, password }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || t('form.error'));
      onDone(d.user);
    } catch (error) {
      setErr(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="overlay auth-overlay" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <div className="modal auth-modal">
        <div className="modal-head">
          <div className="auth-brand">
            <img src="/logo1.jpg" alt="" />
            <div>
              <strong>DH MEDICAL</strong>
              <span>SUPPORT</span>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label={t('auth.close')}>×</button>
        </div>

        <div className="auth-head-copy">
          <h3 id="auth-modal-title">{mode === 'login' ? t('auth.login') : t('auth.register')}</h3>
          <p>{mode === 'login' ? t('auth.subtitleLogin') : t('auth.subtitleRegister')}</p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={`auth-tab${mode === 'login' ? ' active' : ''}`} onClick={() => switchMode('login')}>
            {t('auth.loginBtn')}
          </button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={`auth-tab${mode === 'register' ? ' active' : ''}`} onClick={() => switchMode('register')}>
            {t('auth.registerBtn')}
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && (
            <label className="auth-field">
              <span>{t('auth.name')}</span>
              <div className="auth-input-wrap">
                <span className="auth-input-icon"><IconUser /></span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('auth.name')} autoComplete="name" required />
              </div>
            </label>
          )}
          <label className="auth-field">
            <span>{t('auth.email')}</span>
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><IconMail /></span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" required />
            </div>
          </label>
          <label className="auth-field">
            <span>{t('auth.password')}</span>
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><IconLock /></span>
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? t('auth.hidePass') : t('auth.showPass')}
              >
                <IconEye off={showPass} />
              </button>
            </div>
          </label>
          {err && <p className="auth-error" role="alert">{err}</p>}
          <button className="btn auth-submit" type="submit" disabled={busy}>
            {busy ? t('auth.wait') : mode === 'login' ? t('auth.loginBtn') : t('auth.registerBtn')}
          </button>
        </form>

        <p className="auth-switch">
          <button type="button" onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? t('auth.toRegister') : t('auth.toLogin')}
          </button>
        </p>
      </div>
    </div>
  );
}
