'use client';
import { useEffect, useMemo, useState } from 'react';
import Toast from '@/components/ui/Toast';

const fmtDate = (d) => d ? new Date(d).toLocaleString('en-BD') : '-';
const statuses = ['pending', 'needs_review', 'reviewed', 'contacted', 'completed', 'rejected'];
const Icon = ({ d }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;

const typeLabels = { report: 'Report', scan: 'Prescription Scan', 'pharmacy-order': 'Pharmacy Order', appointment: 'Appointment', family: 'Family Access', insurance: 'Insurance', caregiver: 'Caregiver', contact: 'Contact' };

function preview(data = {}) {
  return data.name || data.patientName || data.patient || data.pharmacyName || data.medicine || data.phone || data.email || data.policy || data.city || Object.values(data).find(v => typeof v === 'string' && v) || '-';
}

export default function AdminSubmissions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [open, setOpen] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/submissions');
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed to load submissions');
      setItems(d.items || []);
      setErr('');
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const patch = async (id, body) => {
    try {
      const r = await fetch(`/api/admin/submissions/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Update failed');
      setItems((prev) => prev.map((x) => x._id === id ? d.item : x));
      setOpen((o) => o?._id === id ? d.item : o);
      setToast({ kind: 'success', message: 'Submission updated.' });
    } catch (e) { setToast({ kind: 'error', message: e.message }); }
  };

  const del = async (id) => {
    try {
      const r = await fetch(`/api/admin/submissions/${id}`, { method: 'DELETE' });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Delete failed');
      setConfirmId(null);
      setItems((prev) => prev.filter((x) => x._id !== id));
      if (open?._id === id) setOpen(null);
      setToast({ kind: 'success', message: 'Submission deleted.' });
    } catch (e) { setToast({ kind: 'error', message: e.message }); }
  };

  const filtered = useMemo(() => items.filter((it) => {
    const hay = JSON.stringify(it.data || {}).toLowerCase() + ' ' + (it.type || '');
    return (!q || hay.includes(q.toLowerCase())) && (type === 'all' || it.type === type) && (status === 'all' || (it.status || 'pending') === status);
  }), [items, q, type, status]);

  const counts = useMemo(() => {
    const c = { all: items.length };
    for (const it of items) c[it.type] = (c[it.type] || 0) + 1;
    return c;
  }, [items]);

  return (
    <div className="admin-stack">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />
      {err && <div className="card"><p className="err" role="alert">{err}</p></div>}

      <div className="stats-grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))'}}>
        {[
          ['All Submissions', counts.all || 0],
          ['Appointments', counts.appointment || 0],
          ['Reports & Scans', (counts.report || 0) + (counts.scan || 0)],
          ['Pharmacy Orders', counts['pharmacy-order'] || 0],
          ['Insurance', counts.insurance || 0],
          ['Caregiver/Family', (counts.caregiver || 0) + (counts.family || 0)],
        ].map(([label, value]) => (
          <div key={label} className="stat-card card"><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong></div>
        ))}
      </div>

      <div className="card">
        <div className="row">
          <div>
            <h2 style={{display:'flex',alignItems:'center',gap:10}}><span className="icon-badge"><Icon d="M9 12h6M9 16h6M7 3h7l5 5v13H7zM14 3v5h5" /></span>Form Submissions</h2>
            <p className="note">{filtered.length} record(s) shown</p>
          </div>
          <button className="btn ghost-dark sm" onClick={load} type="button">Refresh</button>
        </div>
        <div className="store-bar" style={{marginTop:4}}>
          <input className="store-search" placeholder="Search name, phone, email, or any field..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            {Object.entries(typeLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {loading ? <p className="note">Loading submissions...</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Type</th><th>Summary</th><th>Status</th><th>Date</th><th>File</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((it) => (
                  <tr key={it._id}>
                    <td><span className="status processing">{typeLabels[it.type] || it.type}</span></td>
                    <td><div className="cell-main">{String(preview(it.data)).slice(0, 60)}</div><div className="note">{String(it.data?.phone || it.data?.email || it.userId || '').slice(0, 40)}</div></td>
                    <td>
                      <select value={it.status || 'pending'} onChange={(e) => patch(it._id, { status: e.target.value })}>
                        {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="note">{fmtDate(it.createdAt)}</td>
                    <td>{it.fileUrl ? <a className="link" href={it.fileUrl} target="_blank" rel="noreferrer">Open</a> : <span className="note">-</span>}</td>
                    <td className="actions">
                      <button className="btn ghost-dark sm" onClick={() => setOpen(it)}>View</button>
                      {confirmId === it._id ? (
                        <>
                          <button type="button" className="btn sm danger" onClick={() => del(it._id)}>Confirm</button>
                          <button type="button" className="btn ghost-dark sm" onClick={() => setConfirmId(null)}>Cancel</button>
                        </>
                      ) : (
                        <button type="button" className="icon-btn danger" onClick={() => setConfirmId(it._id)} title="Delete"><Icon d="M6 7h12l-1 13H7L6 7Zm3-3h6l1 3H8l1-3Z" /></button>
                      )}
                    </td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan="6"><div className="empty-state"><strong>No submissions found</strong><span className="note">Form entries from report, appointment, insurance, family, and caregiver pages will appear here.</span></div></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <div className="card">
          <div className="row">
            <div><h2>{typeLabels[open.type] || open.type} Submission</h2><p className="note">Submitted {fmtDate(open.createdAt)}</p></div>
            <button className="btn ghost-dark sm" onClick={() => setOpen(null)}>Close</button>
          </div>
          <div className="order-detail-grid">
            <div>
              {Object.entries(open.data || {}).map(([k,v]) => (
                <p key={k}><b>{k}:</b> {String(v || '-')}</p>
              ))}
              {!Object.keys(open.data || {}).length && <p className="note">No form fields.</p>}
            </div>
            <div>
              <p><b>Status:</b> <span className={`status ${open.status || 'pending'}`}>{open.status || 'pending'}</span></p>
              <p><b>User ID:</b> {open.userId || '-'}</p>
              <p><b>File:</b> {open.fileUrl ? <a className="link" href={open.fileUrl} target="_blank" rel="noreferrer">Open attached file</a> : '-'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
