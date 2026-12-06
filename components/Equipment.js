'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import View360 from './View360';

const fmtPrice = (n) => `৳ ${Number(n).toLocaleString('bn-BD')}`;
const fmtDate = (d) => new Date(d).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Equipment() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [active, setActive] = useState(null);
  const [state, setState] = useState({ s: 'idle', m: '' });

  const load = () => {
    setLoading(true);
    fetch('/api/products').then((r) => r.json()).then((d) => setItems(d.items || []))
      .catch(() => setItems([])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setState({ s: 'busy', m: '' });
    const form = e.target, fd = new FormData(form);
    try {
      const r = await fetch('/api/products', { method: 'POST', body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      form.reset();
      setState({ s: 'ok', m: 'পণ্য সফলভাবে যোগ হয়েছে।' });
      setOpenForm(false);
      load();
    } catch (err) {
      setState({ s: 'err', m: err.message || 'আবার চেষ্টা করুন' });
    }
  };

  return (
    <section className="eq">
      <div className="eq-head">
        <div>
          <h2 className="sec">মেডিকেল ইকুইপমেন্ট</h2>
          <p className="note">যন্ত্রপাতি বিক্রির জন্য পণ্য যোগ করুন — দাম, তারিখ ও ছবি সিরিয়াল অনুযায়ী। প্রতিটি পণ্য ৩৬০° ভিউতে দেখা যাবে।</p>
        </div>
        <button className="btn" onClick={() => { setState({ s: 'idle', m: '' }); setOpenForm((v) => !v); }}>
          {openForm ? 'ফর্ম বন্ধ করুন' : '+ ইকুইপমেন্ট বিক্রি করুন'}
        </button>
      </div>

      <AnimatePresence>
        {openForm && (
          <motion.form key="form" className="card wide" onSubmit={submit}
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <h2>নতুন ইকুইপমেন্ট যোগ করুন</h2>
            <div className="grid">
              <label>পণ্যের নাম<input name="name" placeholder="যেমন: Digital BP Monitor" required /></label>
              <label>দাম (৳)<input name="price" type="number" min="0" step="any" placeholder="যেমন: 2500" required /></label>
              <label>সিরিয়াল নম্বর<input name="serial" type="number" min="1" placeholder="খালি রাখলে অটো" /></label>
              <label>তারিখ<input name="date" type="date" /></label>
              <label>বিক্রেতার নাম<input name="seller" placeholder="নাম / প্রতিষ্ঠান" /></label>
              <label>যোগাযোগ<input name="contact" placeholder="মোবাইল / ইমেইল" /></label>
              <label className="full">বিবরণ<textarea name="description" rows={2} placeholder="পণ্যের অবস্থা, ব্র্যান্ড ইত্যাদি" /></label>
              <label className="full drop">ছবি (সিরিয়াল অনুযায়ী — প্রথমটি কভার, বাকিগুলো ৩৬০° ফ্রেম)
                <input type="file" name="images" accept="image/*" multiple />
              </label>
            </div>
            <p className="note">টিপস: একই পণ্যের ডান-বাম ঘোরানো ৮–৩৬টি ছবি ক্রম অনুযায়ী নির্বাচন করলে ৩৬০° ভিউ মসৃণ হবে।</p>
            <button className="btn" disabled={state.s === 'busy'}>{state.s === 'busy' ? 'যোগ হচ্ছে…' : 'পণ্য যোগ করুন'}</button>
            {state.m && <p className={state.s === 'ok' ? 'ok' : 'err'} role="status">{state.m}</p>}
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? <p className="note">লোড হচ্ছে…</p>
        : items.length === 0 ? <p className="note">এখনো কোনো ইকুইপমেন্ট যোগ করা হয়নি। উপরের বাটন দিয়ে প্রথম পণ্যটি যোগ করুন।</p>
        : <div className="eq-grid">{items.map((p) => (
            <motion.article key={p._id} className="eq-card" whileHover={{ y: -4 }}>
              <div className="eq-media">
                {p.cover ? <img src={p.cover} alt={p.name} loading="lazy" /> : <span className="eq-noimg" aria-hidden>🩺</span>}
                <span className="eq-serial">#{p.serial}</span>
                {p.images?.length > 1 && <span className="eq-badge">৩৬০°</span>}
              </div>
              <h3>{p.name}</h3>
              <p className="eq-price">{fmtPrice(p.price)}</p>
              <p className="eq-date">তারিখ: {fmtDate(p.date)}</p>
              {p.description && <p className="note">{p.description}</p>}
              <button className="btn sm" onClick={() => setActive(p)} disabled={!p.images?.length}>৩৬০° ভিউ দেখুন</button>
            </motion.article>))}</div>}

      <AnimatePresence>
        {active && (
          <motion.div className="overlay" onClick={() => setActive(null)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal eq-modal" onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
              <div className="eq-head"><h2>{active.name}</h2><button className="link" onClick={() => setActive(null)}>বন্ধ ✕</button></div>
              <View360 images={active.images} alt={active.name} />
              <p className="eq-price">{fmtPrice(active.price)} · {fmtDate(active.date)}</p>
            </motion.div>
          </motion.div>)}
      </AnimatePresence>
    </section>
  );
}
