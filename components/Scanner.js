'use client';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

export default function Scanner() {
  const { t } = useI18n();
  const [res, setRes] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const [progress, setProgress] = useState(0), [stage, setStage] = useState('');
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr(''); setRes(null); setProgress(0);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const file = formData.get('file');
    let ocrText = '';
    let ocrStatus = file?.type === 'application/pdf' ? 'pdf_manual_review' : 'failed';
    if (file?.type.startsWith('image/')) {
      setStage('ocr');
      let worker;
      try {
        const { createWorker } = await import('tesseract.js');
        worker = await createWorker('eng+ben', undefined, {
          logger: (message) => {
            if (message.status === 'recognizing text') setProgress(Math.round((message.progress || 0) * 100));
          },
        });
        const { data } = await worker.recognize(file);
        ocrText = data.text.trim().slice(0, 20000);
        ocrStatus = ocrText ? 'recognized' : 'no_text';
      } catch {
        ocrStatus = 'failed';
      } finally {
        if (worker) {
          try {
            await worker.terminate();
          } catch (terminationError) {
            console.error('Failed to stop the prescription OCR worker.', terminationError);
          }
        }
      }
    }
    formData.set('ocrText', ocrText);
    formData.set('ocrStatus', ocrStatus);
    setStage('upload');
    try {
      const response = await fetch('/api/scan', { method: 'POST', body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('form.error'));
      setRes(data);
    } catch (requestError) {
      setErr(requestError.message || t('form.error'));
    } finally {
      setBusy(false); setStage('');
    }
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
      <button className="btn" disabled={busy}>
        {busy ? stage === 'ocr' ? t('scan.progress').replace('{progress}', String(progress)) : t('scan.busy') : t('scan.btn')}
      </button>
      {err && <p className="err">{err}</p>}
      {res && <div className="scanner-result" role="status">
        <strong>{t('scan.done')}</strong>
        {res.ocr.text ? <>
          <b>{t('scan.recognizedText')}</b>
          <pre className="scanner-ocr-text" dir="auto">{res.ocr.text}</pre>
        </> : <p className="note">{t(`scan.status.${res.ocr.status}`)}</p>}
        <p className="pharmacy-disclaimer">{t('scan.reviewReminder')}</p>
        <a className="link" href={res.fileUrl} target="_blank" rel="noreferrer">{t('scan.view')}</a>
      </div>}
    </form>
  );
}