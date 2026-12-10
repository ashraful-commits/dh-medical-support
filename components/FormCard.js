'use client';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

export default function FormCard({ type, title, note, submit, children }) {
  const [status, setStatus] = useState({ kind:'', msg:'' });
  const { t } = useI18n();
  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const data = Object.fromEntries([...fd.entries()].filter(([,v]) => typeof v === 'string'));
    setStatus({ kind:'', msg: t('form.sending') });
    try {
      const r = await fetch('/api/submit', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ type, data }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || t('form.error'));
      form.reset();
      setStatus({ kind:'ok', msg: t('form.success') });
    } catch (err) { setStatus({ kind:'err', msg: err.message || t('form.error') }); }
  };
  return (
    <form className="form" onSubmit={onSubmit}>
      <h3 className="form-title">{title}</h3>
      <div className="form-grid">{children}</div>
      {note && <p className="note">{note}</p>}
      <button className="btn" type="submit">{submit || t('form.submit')}</button>
      {status.msg && <p className={`note ${status.kind}`}>{status.msg}</p>}
    </form>
  );
}
