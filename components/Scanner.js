'use client';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

export default function Scanner() {
  const { t } = useI18n();
  const [res, setRes] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr(''); setRes(null);
    const r = await fetch('/api/scan', { method: 'POST', body: new FormData(e.target) }); const d = await r.json();
    setBusy(false); r.ok ? setRes(d) : setErr(d.error);
  };
  return (
    <form className="card wide scanner-card" onSubmit={go} id="scanner">
      <h2 className="form-card-title">{t('scan.title')}</h2>
      <p className="note">{t('scan.sub')}</p>
      <div className="grid form-grid">
        <label className="drop">{t('scan.file')}<input type="file" name="file" accept="image/*,application/pdf" required /></label>
        <label>{t('scan.patient')}<input name="patient" placeholder={t('scan.patientPh')} /></label>
      </div>
      <p className="warn"><b>{t('scan.warnTitle')}</b> {t('scan.warn')}</p>
      <button className="btn" disabled={busy}>{busy ? t('scan.busy') : t('scan.btn')}</button>
      {err && <p className="err">{err}</p>}
      {res && <ul className="results"><li><strong>{t('scan.done')}</strong>
        <span>{res.ocr.medicines.length ? res.ocr.medicines.join(', ') : res.ocr.note}</span>
        <a href={res.fileUrl} target="_blank" rel="noreferrer">{t('scan.view')}</a></li></ul>}
    </form>
  );
}