'use client';
import { useEffect, useMemo, useState } from 'react';
import Toast from '@/components/ui/Toast';

const roles = ['patient', 'caregiver', 'doctor', 'pharmacy', 'bloodbank', 'admin'];
const fmtDate = (d) => d ? new Date(d).toLocaleString('en-BD') : '';
const Icon = ({ d }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;

export default function AdminUsers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState(null);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/users');
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed to load users');
      setItems(d.items || []);
      setErr('');
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const patch = async (id, body) => {
    try {
      const r = await fetch(`/api/admin/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Update failed');
      setItems((prev) => prev.map((u) => u._id === id ? d.item : u));
      setToast({ kind: 'success', message: 'User updated successfully.' });
    } catch (e) { setToast({ kind: 'error', message: e.message }); }
  };

  const filtered = useMemo(() => items.filter((u) => {
    const hay = `${u.name || ''} ${u.email || ''} ${u.phone || ''}`.toLowerCase();
    return (!q || hay.includes(q.toLowerCase())) && (role === 'all' || u.role === role);
  }), [items, q, role]);

  return (
    <div className="admin-stack">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />
      {err && <div className="card"><p className="err" role="alert">{err}</p></div>}
      <div className="card">
        <div className="row">
          <div>
            <h2 style={{display:'flex',alignItems:'center',gap:10}}><span className="icon-badge"><Icon d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></span>Users</h2>
            <p className="note">{filtered.length} user(s) shown</p>
          </div>
          <button className="btn ghost-dark sm" onClick={load} type="button"><span style={{display:'inline-flex',gap:6,alignItems:'center'}}><Icon d="M20 7v5h-5M4 17v-5h5M19 12a7 7 0 0 1-11.7 4.6M5 12A7 7 0 0 1 16.7 7.4" />Refresh</span></button>
        </div>
        <div className="store-bar" style={{marginTop:4}}>
          <input className="store-search" placeholder="Search by name, email, or phone..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="all">All roles</option>
            {roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <div className="note" style={{display:'flex',alignItems:'center'}}>Promote provider logins here, then link the same email to that provider record.</div>
        </div>
        {loading ? <p className="note">Loading users...</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th></tr></thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name || '-'}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.phone || '-'}</td>
                    <td>
                      <select value={u.role || 'patient'} onChange={(e) => patch(u._id, { role: e.target.value })}>
                        {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td>
                      <button className={`status ${u.active === false ? 'cancelled' : 'delivered'}`} onClick={() => patch(u._id, { active: u.active === false })} title="Toggle active status">
                        {u.active === false ? 'inactive' : 'active'}
                      </button>
                    </td>
                    <td>{fmtDate(u.createdAt)}</td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan="6" className="note">No users found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
