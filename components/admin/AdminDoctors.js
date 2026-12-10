'use client';
import { useEffect, useState } from 'react';
import Toast from '@/components/ui/Toast';
import { DOCTOR_SPECIALTIES } from '@/lib/doctors';

const empty = {
  name: '', specialty: DOCTOR_SPECIALTIES[0], qualifications: '', bmdcNumber: '',
  experienceYears: '0', district: '', address: '', phone: '', email: '',
  accountEmail: '', languages: 'Bangla', bio: '', photoUrl: '', verified: false, active: true,
};

export default function AdminDoctors() {
  const [items, setItems] = useState([]);
  const [view, setView] = useState('list');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/doctors');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load doctor profiles.');
      setItems(data.items || []);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (new URLSearchParams(window.location.search).get('view') === 'create') setView('create');
  }, []);

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
  };

  const reset = () => {
    setForm(empty);
    setEditing(null);
    setError('');
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(editing ? `/api/admin/doctors/${editing._id}` : '/api/admin/doctors', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save doctor profile.');
      setToast({ kind: 'success', message: editing ? 'Doctor profile updated.' : 'Doctor profile added.' });
      reset();
      await load();
      setView('list');
    } catch (requestError) {
      setError(requestError.message);
      setToast({ kind: 'error', message: requestError.message });
    } finally {
      setBusy(false);
    }
  };

  const edit = (doctor) => {
    setEditing(doctor);
    setView('create');
    setForm({
      name: doctor.name || '',
      specialty: doctor.specialty || DOCTOR_SPECIALTIES[0],
      qualifications: doctor.qualifications || '',
      bmdcNumber: doctor.bmdcNumber || '',
      experienceYears: String(doctor.experienceYears ?? 0),
      district: doctor.district || '',
      address: doctor.address || '',
      phone: doctor.phone || '',
      email: doctor.email || '',
      accountEmail: doctor.accountEmail || '',
      languages: (doctor.languages || []).join(', '),
      bio: doctor.bio || '',
      photoUrl: doctor.photoUrl || '',
      verified: doctor.verified === true,
      active: doctor.active !== false,
    });
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (doctor) => {
    try {
      const response = await fetch(`/api/admin/doctors/${doctor._id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete doctor profile.');
      setConfirmId(null);
      setToast({ kind: 'success', message: 'Doctor profile deleted.' });
      await load();
    } catch (requestError) {
      setToast({ kind: 'error', message: requestError.message });
    }
  };

  return (
    <div className="admin-stack">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />
      {error && <div className="card admin-error-panel"><p className="err" role="alert">{error}</p></div>}
      <div className="admin-view-tabs" role="group" aria-label="Doctor profile management views">
        <button className="admin-view-tab" type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
          Doctor directory <span>{items.length}</span>
        </button>
        <button className="admin-view-tab" type="button" aria-pressed={view === 'create'} onClick={() => setView('create')}>
          {editing ? 'Edit doctor' : 'Add doctor'}
        </button>
      </div>

      {view === 'create' ? (
        <form className="card admin-view-panel" onSubmit={save}>
          <div className="row">
            <div>
              <h2>{editing ? 'Edit doctor profile' : 'Add doctor profile'}</h2>
              <p className="note">Only active profiles with checked BMDC details appear in the public directory.</p>
            </div>
            {editing && <button className="btn ghost-dark sm" type="button" onClick={reset}>Cancel edit</button>}
          </div>
          <div className="admin-form-sections">
            <section className="admin-form-section">
              <div className="admin-form-section-head"><span>01</span><div><h3>Professional details</h3><p>Use the doctor's exact qualifications and specialty.</p></div></div>
              <div className="grid">
                <label>Doctor name<input value={form.name} onChange={set('name')} maxLength={120} placeholder="e.g. Dr. Ayesha Rahman" required /></label>
                <label>Specialty<select value={form.specialty} onChange={set('specialty')}>{DOCTOR_SPECIALTIES.map((specialty) => <option key={specialty} value={specialty}>{specialty}</option>)}</select></label>
                <label className="full">Qualifications<input value={form.qualifications} onChange={set('qualifications')} maxLength={240} placeholder="e.g. MBBS, FCPS (Medicine)" required /></label>
                <label>BMDC registration number<input value={form.bmdcNumber} onChange={set('bmdcNumber')} maxLength={60} placeholder="Enter the registration number" /></label>
                <label>Experience (years)<input type="number" min="0" max="80" step="1" value={form.experienceYears} onChange={set('experienceYears')} /></label>
              </div>
            </section>
            <section className="admin-form-section admin-form-section-location">
              <div className="admin-form-section-head"><span>02</span><div><h3>Chamber & contact</h3><p>These details are shown publicly so patients can reach the listed clinic.</p></div></div>
              <div className="grid">
                <label>District<input value={form.district} onChange={set('district')} maxLength={100} placeholder="e.g. Dhaka" required /></label>
                <label>Phone number<input type="tel" value={form.phone} onChange={set('phone')} maxLength={40} placeholder="e.g. +8801XXXXXXXXX" required /></label>
                <label className="full">Chamber address<textarea value={form.address} onChange={set('address')} maxLength={300} placeholder="Building, road, area, district" required /></label>
                <label>Email (optional)<input type="email" value={form.email} onChange={set('email')} maxLength={160} placeholder="doctor@example.com" /></label>
                <label>Doctor login account email<input type="email" value={form.accountEmail} onChange={set('accountEmail')} maxLength={160} placeholder="Must match an active doctor account" /></label>
                <label>Languages (comma separated)<input value={form.languages} onChange={set('languages')} maxLength={160} placeholder="Bangla, English" /></label>
              </div>
            </section>
            <section className="admin-form-section admin-form-section-visibility">
              <div className="admin-form-section-head"><span>03</span><div><h3>Profile content & verification</h3><p>Publish only accurate information that the doctor has approved.</p></div></div>
              <div className="grid">
                <label className="full">Short profile<textarea value={form.bio} onChange={set('bio')} maxLength={1000} placeholder="Briefly describe clinical focus and services. Avoid guarantees or unsupported claims." /></label>
                <label className="full">Profile photo URL (HTTPS)<input type="url" value={form.photoUrl} onChange={set('photoUrl')} maxLength={500} placeholder="https://..." /></label>
              </div>
              <div className="admin-form-options">
                <label className="check"><input type="checkbox" checked={form.verified} onChange={set('verified')} /> BMDC details checked</label>
                <label className="check"><input type="checkbox" checked={form.active} onChange={set('active')} /> Show in public doctor directory</label>
              </div>
            </section>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving...' : editing ? 'Update doctor' : 'Add doctor'}</button>
          </div>
        </form>
      ) : (
        <section className="card admin-view-panel">
          <div className="row">
            <div><h2>Doctor directory</h2><p className="note">{items.length} profile(s) · public listing requires active and checked credentials</p></div>
            <button className="btn ghost-dark sm" type="button" onClick={load}>Refresh</button>
          </div>
          {loading ? <p className="note">Loading doctor profiles...</p> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Doctor</th><th>Specialty</th><th>District</th><th>Credentials</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {items.map((doctor) => (
                    <tr key={doctor._id}>
                      <td><strong>{doctor.name}</strong><div className="note">{doctor.phone}</div></td>
                      <td>{doctor.specialty}</td>
                      <td>{doctor.district}</td>
                      <td>{doctor.verified ? <span className="status delivered">checked</span> : <span className="status pending">not checked</span>}</td>
                      <td><span className={`status ${doctor.active === false ? 'cancelled' : 'delivered'}`}>{doctor.active === false ? 'hidden' : 'visible'}</span></td>
                      <td className="actions">
                        <button className="btn ghost-dark sm" type="button" onClick={() => edit(doctor)}>Edit</button>
                        {confirmId === doctor._id ? (
                          <>
                            <button className="btn sm danger" type="button" onClick={() => remove(doctor)}>Confirm</button>
                            <button className="btn ghost-dark sm" type="button" onClick={() => setConfirmId(null)}>Cancel</button>
                          </>
                        ) : (
                          <button className="btn ghost-dark sm danger" type="button" onClick={() => setConfirmId(doctor._id)}>Delete</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!items.length && <tr><td colSpan="6"><div className="empty-state"><strong>No doctor profiles yet</strong><span className="note">Add a real doctor profile and check its BMDC details to publish it on the website.</span><button className="btn sm" type="button" onClick={() => setView('create')}>Add doctor</button></div></td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
