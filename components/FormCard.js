'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/lib/i18n';

export default function FormCard({ id, title, type, fields, button, note, file, wide }) {
  const { t } = useI18n();
  const [state, setState] = useState({ s: 'idle', m: '' });
  const submit = async (e) => {
    e.preventDefault(); setState({ s: 'busy', m: '' });
    const form = e.target, fd = new FormData(form); fd.append('type', type);
    try {
      const r = await fetch('/api/submit', { method: 'POST', body: fd }); const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      form.reset(); setState({ s: 'ok', m: t('form.success') });
    } catch (er) { setState({ s: 'err', m: er.message || t('form.error') }); }
  };
  return (
    <form id={id} className={`card form-card ${type ? `form-card-${type}` : ''} ${wide ? 'wide' : ''}`} onSubmit={submit}>
      <h2 className="form-card-title">{title}</h2>
      <div className="grid form-grid">
        {fields.map((f) => (
          <label key={f.name} className={f.full ? 'full' : ''}>{f.label}
            {f.type === 'select' ? <select name={f.name}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
              : f.type === 'textarea' ? <textarea name={f.name} rows={3} placeholder={f.ph} required={f.req} />
              : <input name={f.name} type={f.type || 'text'} placeholder={f.ph} required={f.req} />}
          </label>))}
        {file && <label className="full drop"><span className="drop-label">{file}</span><input type="file" name="file" accept="image/*,application/pdf" /></label>}
      </div>
      {note && <p className="note">{note}</p>}
      <button className="btn" disabled={state.s === 'busy'}>{state.s === 'busy' ? t('form.sending') : button}</button>
      <AnimatePresence>{state.m && <motion.p key={state.m} className={state.s === 'ok' ? 'ok' : 'err'} role="status"
        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }}>{state.m}</motion.p>}</AnimatePresence>
    </form>
  );
}