'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';

const fmt = (n) => `৳ ${Number(n || 0).toLocaleString('en-BD')}`;

export default function Checkout() {
  const { t } = useI18n();
  const { items, subtotal, setQty, remove, clear } = useCart();
  const [f, setF] = useState({ name: '', phone: '', email: '', city: '', address: '', note: '', paymentMethod: 'cod' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const router = useRouter();
  const shipping = subtotal >= 5000 || subtotal === 0 ? 0 : 120;
  const total = subtotal + shipping;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customer: f, items, paymentMethod: f.paymentMethod }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Order failed');
      clear();
      router.push(`/order-success?orderNo=${encodeURIComponent(d.order.orderNo)}&total=${encodeURIComponent(d.order.total)}`);
    } catch (e2) { setErr(e2.message); }
    finally { setBusy(false); }
  };

  if (items.length === 0) return (
    <div className="card empty-state checkout-empty">
      <strong>{t('checkout.emptyTitle')}</strong>
      <span className="note">{t('checkout.emptyNote')}</span>
      <Link className="btn" href="/shop" style={{ marginTop: 14 }}>{t('checkout.browse')}</Link>
    </div>
  );

  return (
    <div className="checkout-grid checkout-grid-pro">
      <form className="card checkout-form" onSubmit={submit}>
        <div className="panel-head">
          <div>
            <p className="admin-kicker">{t('checkout.kicker')}</p>
            <h2>{t('checkout.title')}</h2>
            <p className="note">{t('checkout.sub')}</p>
          </div>
        </div>
        <div className="grid">
          <label>{t('checkout.name')}<input value={f.name} onChange={set('name')} placeholder={t('checkout.namePh')} required /></label>
          <label>{t('checkout.phone')}<input value={f.phone} onChange={set('phone')} placeholder={t('checkout.phonePh')} required /></label>
          <label>{t('checkout.email')}<input type="email" value={f.email} onChange={set('email')} placeholder={t('checkout.emailPh')} /></label>
          <label>{t('checkout.city')}<input value={f.city} onChange={set('city')} placeholder={t('checkout.cityPh')} /></label>
          <label className="full">{t('checkout.address')}<textarea rows={3} value={f.address} onChange={set('address')} placeholder={t('checkout.addressPh')} required /></label>
          <label className="full">{t('checkout.note')}<textarea rows={2} value={f.note} onChange={set('note')} placeholder={t('checkout.notePh')} /></label>
          <label className="full">{t('checkout.payment')}
            <select value={f.paymentMethod} onChange={set('paymentMethod')}>
              <option value="cod">{t('checkout.cod')}</option>
              <option value="bkash">{t('checkout.bkash')}</option>
              <option value="nagad">{t('checkout.nagad')}</option>
              <option value="bank">{t('checkout.bank')}</option>
            </select>
          </label>
        </div>
        <p className="checkout-trust note">{t('checkout.trust')}</p>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn checkout-submit" disabled={busy}>{busy ? t('checkout.placing') : `${t('checkout.place')} · ${fmt(total)}`}</button>
      </form>

      <div className="card checkout-summary">
        <div className="panel-head">
          <div>
            <p className="admin-kicker">{t('checkout.summaryKicker')}</p>
            <h2>{t('checkout.summaryTitle')}</h2>
            <p className="note">{items.length} {items.length === 1 ? t('checkout.item') : t('checkout.items')}</p>
          </div>
          <Link className="btn ghost-dark sm" href="/shop">{t('checkout.addMore')}</Link>
        </div>
        <div className="cart-list">
          {items.map((it) => (
            <div key={it.productId} className="cart-row">
              {it.cover ? <img src={it.cover} alt="" className="cart-thumb" /> : <div className="cart-thumb ph">🩺</div>}
              <div className="cart-meta">
                <strong>{it.name}</strong>
                <span className="note">{fmt(it.price)}</span>
                <button type="button" className="link danger cart-remove" onClick={() => remove(it.productId)}>{t('checkout.remove')}</button>
              </div>
              <div className="cart-qty-wrap">
                <label className="note" htmlFor={`qty-${it.productId}`}>{t('checkout.qty')}</label>
                <input id={`qty-${it.productId}`} className="qty-input" type="number" min="1" max="99" value={it.qty} onChange={(e) => setQty(it.productId, e.target.value)} />
              </div>
              <span className="cart-line">{fmt(it.price * it.qty)}</span>
            </div>
          ))}
        </div>
        <div className="totals">
          <div><span>{t('checkout.subtotal')}</span><strong>{fmt(subtotal)}</strong></div>
          <div><span>{t('checkout.shipping')}</span><strong>{shipping === 0 ? <span className="ok">{t('checkout.free')}</span> : fmt(shipping)}</strong></div>
          <div className="total"><span>{t('checkout.total')}</span><strong>{fmt(total)}</strong></div>
        </div>
        <p className="note shipping-note">{shipping === 0 ? t('checkout.freeApplied') : t('checkout.freeThreshold')}</p>
      </div>
    </div>
  );
}