'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';

const fmt = (n) => `৳ ${Number(n || 0).toLocaleString('en-BD')}`;
const fmtDate = (d) => d ? new Date(d).toLocaleString('en-BD', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const Icon = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;

const metricIcons = {
  revenue: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  today: 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1Z',
  orders: 'M7 3h7l5 5v13H7V3Zm7 0v5h5M9 13h6M9 17h5',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  products: 'M12 3 4 7.5 12 12l8-4.5L12 3Zm-8 4.5V17l8 4 8-4V7.5M12 12v9',
  pending: 'M12 8v5l3 2m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  done: 'm9 12 2 2 4-5m6 3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats').then(async (r) => {
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed to load');
      setData(d);
    }).catch((e) => setErr(e.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminShell title="Dashboard" subtitle="Overview of sales, orders, inventory, and customers."><div className="admin-loading"><div className="skeleton skeleton-hero" /><div className="stats-grid">{Array.from({length:8}).map((_,i)=><div key={i} className="skeleton skeleton-card" />)}</div></div></AdminShell>;
  if (err) return <AdminShell title="Dashboard"><div className="card"><p className="err">{err}</p><p className="note">Login with the admin account configured in environment variables.</p><Link className="btn sm" href="/">Go home</Link></div></AdminShell>;

  const s = data?.stats || {};
  const cards = [
    { label: 'Total Revenue', value: fmt(s.revenue), icon: metricIcons.revenue, tone: 'green' },
    { label: 'Today Revenue', value: fmt(s.todayRevenue), icon: metricIcons.today, tone: 'green' },
    { label: 'Total Orders', value: s.orders ?? 0, icon: metricIcons.orders, tone: 'slate' },
    { label: 'Pending Orders', value: s.pending ?? 0, icon: metricIcons.pending, tone: 'amber' },
    { label: 'Products', value: s.products ?? 0, icon: metricIcons.products, tone: 'green' },
    { label: 'Users', value: s.users ?? 0, icon: metricIcons.users, tone: 'slate' },
    { label: 'Form Submissions', value: s.submissions ?? 0, icon: metricIcons.orders, tone: 'green' },
    { label: 'Pending Submissions', value: s.pendingSubmissions ?? 0, icon: metricIcons.pending, tone: 'amber' },
  ];

  return (
    <AdminShell title="Dashboard" subtitle="Overview of sales, orders, inventory, and customers." action={<Link className="btn sm" href="/admin/products">+ Add product</Link>}>
      <div className="admin-hero card">
        <div>
          <p className="admin-hero-label">Store performance</p>
          <h2 className="admin-hero-title">Your medical store is ready to sell.</h2>
          <p className="note">Track revenue, manage orders, and keep inventory updated from this control center.</p>
        </div>
        <div className="admin-hero-stats">
          <div className="admin-hero-pill"><span className="note">Unpaid</span><strong>{s.unpaid || 0}</strong></div>
          <div className="admin-hero-pill"><span className="note">Processing</span><strong>{s.processing || 0}</strong></div>
          <div className="admin-hero-pill"><span className="note">Shipped</span><strong>{s.shipped || 0}</strong></div>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((c) => (
          <div key={c.label} className={`stat-card card stat-${c.tone}`}>
            <div className="stat-card-top">
              <span className="stat-label">{c.label}</span>
              <span className="stat-icon" aria-hidden><Icon d={c.icon} /></span>
            </div>
            <strong className="stat-value">{c.value}</strong>
          </div>
        ))}
      </div>

      <div className="admin-two">
        <div className="card panel-card">
          <div className="panel-head">
            <div>
              <h2>Recent Orders</h2>
              <p className="note">Latest customer orders and payment status.</p>
            </div>
            <Link className="btn ghost-dark sm" href="/admin/orders">Manage orders</Link>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {(data.recentOrders || []).map((o) => (
                  <tr key={o._id}>
                    <td><strong className="order-no">{o.orderNo}</strong></td>
                    <td><div className="cell-main">{o.customer?.name || '-'}</div><div className="note">{o.customer?.phone || ''}</div></td>
                    <td className="cell-money">{fmt(o.total)}</td>
                    <td><span className={`status ${o.paymentStatus || 'unpaid'}`}>{o.paymentStatus || 'unpaid'}</span></td>
                    <td><span className={`status ${o.status}`}>{o.status}</span></td>
                    <td className="note">{fmtDate(o.createdAt)}</td>
                  </tr>
                ))}
                {!data.recentOrders?.length && <tr><td colSpan="6"><div className="empty-state"><strong>No orders yet</strong><span className="note">Orders placed from the store will appear here.</span></div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-stack">
          <div className="card panel-card">
            <div className="panel-head">
              <div><h2>Order Pipeline</h2><p className="note">Current fulfillment snapshot.</p></div>
            </div>
            <div className="pipeline">
              {[['Pending', s.pending, 'amber'], ['Processing', s.processing, 'green'], ['Shipped', s.shipped, 'slate'], ['Delivered', s.delivered, 'green'], ['Cancelled', s.cancelled, 'red']].map(([k,v,tone]) => {
                const total = Math.max(s.orders || 0, 1);
                const pct = Math.round(((v || 0) / total) * 100);
                return (
                  <div key={k} className="pipeline-row">
                    <div className="pipeline-meta"><span>{k}</span><strong>{v || 0}</strong></div>
                    <div className="pipeline-bar"><span className={`pipeline-fill ${tone}`} style={{width:`${Math.max(pct, v ? 6 : 0)}%`}} /></div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card panel-card">
            <div className="panel-head">
              <div><h2>Low Stock</h2><p className="note">Products that need restocking.</p></div>
              <Link className="link" href="/admin/products">Manage</Link>
            </div>
            <div className="list">
              {(data.lowStock || []).map((p) => (
                <div key={p._id} className="list-row stock-row">
                  <div className="stock-name"><span className="stock-dot" aria-hidden />{p.name}</div>
                  <strong className="stock-count">{p.stock} left</strong>
                </div>
              ))}
              {!data.lowStock?.length && <div className="empty-state small"><strong>Inventory looks good</strong><span className="note">No low-stock products right now.</span></div>}
            </div>
          </div>
        </div>
      </div>

      <div className="card panel-card">
        <div className="panel-head">
          <div><h2>Recent Users</h2><p className="note">Newly registered accounts and roles.</p></div>
          <Link className="btn ghost-dark sm" href="/admin/users">Manage users</Link>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th></tr></thead>
            <tbody>
              {(data.recentUsers || []).map((u) => (
                <tr key={u._id}>
                  <td><div className="user-cell"><span className="avatar" aria-hidden>{(u.name || u.email || 'U').slice(0,1).toUpperCase()}</span><span className="cell-main">{u.name || '-'}</span></div></td>
                  <td>{u.email}</td>
                  <td><span className="status processing">{u.role || 'patient'}</span></td>
                  <td><span className={`status ${u.active === false ? 'cancelled' : 'delivered'}`}>{u.active === false ? 'inactive' : 'active'}</span></td>
                  <td className="note">{fmtDate(u.createdAt)}</td>
                </tr>
              ))}
              {!data.recentUsers?.length && <tr><td colSpan="5"><div className="empty-state"><strong>No users yet</strong><span className="note">Registered users will appear here.</span></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card panel-card">
        <div className="panel-head">
          <div><h2>Recent Form Submissions</h2><p className="note">Reports, appointments, insurance, family, and caregiver requests.</p></div>
          <Link className="btn ghost-dark sm" href="/admin/submissions">Manage submissions</Link>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Type</th><th>Summary</th><th>Contact</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {(data.recentSubmissions || []).map((s) => {
                const d = s.data || {};
                const summary = d.name || d.patientName || d.problem || d.service || d.policy || d.message || Object.values(d).find(v => typeof v === 'string' && v) || '-';
                const contact = d.phone || d.email || d.mobile || '-';
                return (
                  <tr key={s._id}>
                    <td><span className="status processing">{s.type}</span></td>
                    <td className="cell-main">{String(summary).slice(0, 50)}</td>
                    <td className="note">{String(contact).slice(0, 40)}</td>
                    <td><span className={`status ${s.status || 'pending'}`}>{s.status || 'pending'}</span></td>
                    <td className="note">{fmtDate(s.createdAt)}</td>
                  </tr>
                );
              })}
              {!data.recentSubmissions?.length && <tr><td colSpan="5"><div className="empty-state"><strong>No submissions yet</strong><span className="note">All website form entries will appear here.</span></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
