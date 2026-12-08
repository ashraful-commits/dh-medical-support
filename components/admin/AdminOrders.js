'use client';
import { useEffect, useState } from 'react';
import Toast from '@/components/ui/Toast';

const fmt = (n) => `৳ ${Number(n || 0).toLocaleString('en-BD')}`;
const fmtDate = (d) => d ? new Date(d).toLocaleString('en-BD') : '';
const statuses = ['pending','confirmed','processing','shipped','delivered','cancelled'];
const payStatuses = ['unpaid','paid','refunded'];
const Icon = ({ d }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;

export default function AdminOrders() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState(null);
  const [open, setOpen] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/orders');
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed to load orders');
      setItems(d.items || []);
      setErr('');
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const patch = async (id, body) => {
    try {
      const r = await fetch(`/api/admin/orders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Update failed');
      setItems((prev) => prev.map((o) => o._id === id ? d.item : o));
      setOpen((o) => o?._id === id ? d.item : o);
      setToast({ kind: 'success', message: 'Order updated successfully.' });
    } catch (e) { setToast({ kind: 'error', message: e.message }); }
  };

  return (
    <div className="admin-stack">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />
      {err && <div className="card"><p className="err" role="alert">{err}</p></div>}
      <div className="card">
        <div className="row">
          <div>
            <h2 style={{display:'flex',alignItems:'center',gap:10}}><span className="icon-badge"><Icon d="M7 3h7l5 5v13H7zM14 3v5h5M9 13h6M9 17h6" /></span>Orders</h2>
            <p className="note">{items.length} order(s) total</p>
          </div>
          <button className="btn ghost-dark sm" onClick={load} type="button"><span style={{display:'inline-flex',gap:6,alignItems:'center'}}><Icon d="M20 7v5h-5M4 17v-5h5M19 12a7 7 0 0 1-11.7 4.6M5 12A7 7 0 0 1 16.7 7.4" />Refresh</span></button>
        </div>
        {loading ? <p className="note">Loading orders...</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th></th></tr></thead>
              <tbody>
                {items.map((o) => (
                  <tr key={o._id}>
                    <td><strong>{o.orderNo}</strong><div className="note">{o.items?.length || 0} item(s)</div></td>
                    <td>{o.customer?.name}<div className="note">{o.customer?.phone}</div></td>
                    <td>{fmt(o.total)}</td>
                    <td>
                      <div className="note" style={{marginBottom:6}}>{o.paymentMethod || 'cod'}</div>
                      <select value={o.paymentStatus} onChange={(e) => patch(o._id, { paymentStatus: e.target.value })}>
                        {payStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>
                      <select value={o.status} onChange={(e) => patch(o._id, { status: e.target.value })}>
                        {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>{fmtDate(o.createdAt)}</td>
                    <td><button className="btn ghost-dark sm" onClick={() => setOpen(o)}>View</button></td>
                  </tr>
                ))}
                {!items.length && <tr><td colSpan="7" className="note">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <div className="card">
          <div className="row">
            <div><h2>Order {open.orderNo}</h2><p className="note">Placed on {fmtDate(open.createdAt)}</p></div>
            <button className="btn ghost-dark sm" onClick={() => setOpen(null)}>Close</button>
          </div>
          <div className="order-detail-grid">
            <div>
              <p><b>Name:</b> {open.customer?.name}</p>
              <p><b>Phone:</b> {open.customer?.phone}</p>
              <p><b>Email:</b> {open.customer?.email || '-'}</p>
              <p><b>City:</b> {open.customer?.city || '-'}</p>
              <p><b>Address:</b> {open.customer?.address}</p>
              <p><b>Note:</b> {open.customer?.note || '-'}</p>
            </div>
            <div>
              <p><b>Subtotal:</b> {fmt(open.subtotal)}</p>
              <p><b>Shipping:</b> {fmt(open.shipping)}</p>
              <p><b>Total:</b> {fmt(open.total)}</p>
              <p><b>Payment:</b> {open.paymentMethod} / <span className={`status ${open.paymentStatus || 'unpaid'}`}>{open.paymentStatus || 'unpaid'}</span></p>
              <p><b>Status:</b> <span className={`status ${open.status}`}>{open.status}</span></p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Line total</th></tr></thead>
              <tbody>
                {(open.items || []).map((it, idx) => (
                  <tr key={idx}><td>{it.name}</td><td>{fmt(it.price)}</td><td>{it.qty}</td><td>{fmt(it.price * it.qty)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
