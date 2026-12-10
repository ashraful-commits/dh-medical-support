'use client';
import { useEffect, useState } from 'react';
import Toast from '@/components/ui/Toast';

const empty = {
  name: '', phone: '', address: '', area: '', district: '',
  latitude: '', longitude: '', medicines: '', imageUrl: '', accountEmail: '', licenseVerified: false, active: true,
};

export default function AdminPharmacies() {
  const [items, setItems] = useState([]);
  const [view, setView] = useState('list');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/pharmacies');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load pharmacies');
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
      const response = await fetch(editing ? `/api/admin/pharmacies/${editing._id}` : '/api/admin/pharmacies', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save pharmacy');
      setToast({ kind: 'success', message: editing ? 'Pharmacy updated.' : 'Pharmacy added.' });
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

  const edit = (pharmacy) => {
    setEditing(pharmacy);
    setView('create');
    setForm({
      name: pharmacy.name || '',
      phone: pharmacy.phone || '',
      address: pharmacy.address || '',
      area: pharmacy.area || '',
      district: pharmacy.district || '',
      imageUrl: pharmacy.imageUrl || '',
      accountEmail: pharmacy.accountEmail || '',
      latitude: String(pharmacy.latitude ?? ''),
      longitude: String(pharmacy.longitude ?? ''),
      medicines: (pharmacy.medicines || []).join(', '),
      licenseVerified: !!pharmacy.licenseVerified,
      active: pharmacy.active !== false,
    });
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (pharmacy) => {
    if (!confirm(`Delete "${pharmacy.name}"? This cannot be undone.`)) return;
    try {
      const response = await fetch(`/api/admin/pharmacies/${pharmacy._id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete pharmacy');
      setToast({ kind: 'success', message: 'Pharmacy deleted.' });
      await load();
    } catch (requestError) {
      setToast({ kind: 'error', message: requestError.message });
    }
  };

  const addDemo = async () => {
    setSeeding(true);
    try {
      const response = await fetch('/api/admin/pharmacies/demo', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add demo pharmacies');
      setToast({
        kind: 'success',
        message: data.added ? `${data.added} demo pharmacies added as hidden records.` : 'Demo pharmacies already exist.',
      });
      await load();
    } catch (requestError) {
      setToast({ kind: 'error', message: requestError.message });
    } finally {
      setSeeding(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Location is not available in this browser.');
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({
          ...current,
          latitude: coords.latitude.toFixed(6),
          longitude: coords.longitude.toFixed(6),
        }));
        setLocating(false);
      },
      (geoError) => {
        setError(geoError.code === 1 ? 'Allow location access to use your current coordinates.' : 'Could not get your location. Enter coordinates from the map.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  return (
    <div className="admin-stack">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />
      {error && <div className="card admin-error-panel"><p className="err" role="alert">{error}</p></div>}
      <div className="admin-view-tabs" role="group" aria-label="Pharmacy management views">
        <button className="admin-view-tab" type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
          Pharmacy directory <span>{items.length}</span>
        </button>
        <button className="admin-view-tab" type="button" aria-pressed={view === 'create'} onClick={() => setView('create')}>
          {editing ? 'Edit pharmacy' : 'Add pharmacy'}
        </button>
      </div>
      {view === 'create' ? (
      <form className="card admin-view-panel" onSubmit={save}>
        <div className="row">
          <div>
            <h2>{editing ? 'Edit pharmacy' : 'Add pharmacy'}</h2>
            <p className="note">Pharmacies added here appear in the public directory. Coordinates are required for live distance tracking.</p>
          </div>
          {editing && <button className="btn ghost-dark sm" type="button" onClick={reset}>Cancel edit</button>}
        </div>
        <div className="admin-form-sections">
          <section className="admin-form-section">
            <div className="admin-form-section-head"><span>01</span><div><h3>Pharmacy details</h3><p>Contact and address shown in the public directory.</p></div></div>
            <div className="grid">
              <label>Pharmacy name<input value={form.name} onChange={set('name')} maxLength={120} placeholder="e.g. City Care Pharmacy" required /></label>
              <label>Phone number<input value={form.phone} onChange={set('phone')} maxLength={40} placeholder="e.g. 01XXXXXXXXX" required /></label>
              <label>District<input value={form.district} onChange={set('district')} maxLength={100} placeholder="e.g. Dhaka" /></label>
              <label>Area<input value={form.area} onChange={set('area')} maxLength={100} placeholder="e.g. Dhanmondi" /></label>
              <label className="full">Full address<textarea value={form.address} onChange={set('address')} maxLength={500} placeholder="House, road, area, district" required /></label>
              <label className="full">Pharmacy image URL (optional)<input value={form.imageUrl} onChange={set('imageUrl')} maxLength={500} placeholder="https://... or /your-image.jpg" /></label>
              <label className="full">Pharmacy login account email<input type="email" value={form.accountEmail} onChange={set('accountEmail')} maxLength={160} placeholder="Must match an active pharmacy account" /></label>
            </div>
          </section>
          <section className="admin-form-section admin-form-section-location">
            <div className="admin-form-section-head"><span>02</span><div><h3>Map location & listed stock</h3><p>Coordinates let customers see distance and directions.</p></div></div>
            <div className="grid">
              <label>Latitude<input type="number" step="any" min="-90" max="90" value={form.latitude} onChange={set('latitude')} placeholder="e.g. 23.8103" required /></label>
              <label>Longitude<input type="number" step="any" min="-180" max="180" value={form.longitude} onChange={set('longitude')} placeholder="e.g. 90.4125" required /></label>
              <label className="full">Listed medicine names (comma separated)<textarea value={form.medicines} onChange={set('medicines')} maxLength={5000} placeholder="e.g. Napa 500, Seclo 20" /></label>
            </div>
          </section>
          <section className="admin-form-section admin-form-section-visibility">
            <div className="admin-form-section-head"><span>03</span><div><h3>Verification & visibility</h3><p>Only publish listings that have been checked.</p></div></div>
            <div className="admin-form-options">
              <label className="check"><input type="checkbox" checked={form.licenseVerified} onChange={set('licenseVerified')} /> License verified</label>
              <label className="check"><input type="checkbox" checked={form.active} onChange={set('active')} /> Show in public directory</label>
            </div>
          </section>
        </div>
        <div className="form-actions">
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving...' : editing ? 'Update pharmacy' : 'Add pharmacy'}</button>
          <button className="btn ghost-dark" type="button" onClick={useCurrentLocation} disabled={locating}>
            {locating ? 'Getting location...' : 'Use my current location'}
          </button>
          {!editing && <button className="btn ghost-dark" type="button" onClick={addDemo} disabled={seeding}>
            {seeding ? 'Adding demo pharmacies...' : 'Add demo pharmacies'}
          </button>}
        </div>
        <p className="note">Use the current-location button while at the pharmacy, or enter its map coordinates. It requests your browser location.</p>
      </form>
      ) : (
      <section className="card admin-view-panel">
        <div className="row">
          <div><h2>Pharmacy directory</h2><p className="note">{items.length} pharmacy record(s)</p></div>
          <button className="btn ghost-dark sm" type="button" onClick={load}>Refresh</button>
        </div>
        {loading ? <p className="note">Loading pharmacies...</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Pharmacy</th><th>Address</th><th>Coordinates</th><th>Listed medicines</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map((pharmacy) => (
                  <tr key={pharmacy._id}>
                    <td><strong>{pharmacy.name}</strong><div className="note">{pharmacy.phone}</div></td>
                    <td>{[pharmacy.address, pharmacy.area, pharmacy.district].filter(Boolean).join(', ')}</td>
                    <td>{pharmacy.latitude}, {pharmacy.longitude}</td>
                    <td>{(pharmacy.medicines || []).join(', ') || '—'}</td>
                    <td>
                      {pharmacy.isDemo && <span className="status processing">demo</span>}
                      <span className={`status ${pharmacy.active === false ? 'cancelled' : 'delivered'}`} style={{ marginLeft: pharmacy.isDemo ? 6 : 0 }}>
                        {pharmacy.active === false ? 'hidden' : 'visible'}
                      </span>
                    </td>
                    <td className="actions">
                      <button className="btn ghost-dark sm" type="button" onClick={() => edit(pharmacy)}>Edit</button>
                      <button className="btn ghost-dark sm danger" type="button" onClick={() => remove(pharmacy)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!items.length && <tr><td colSpan="6"><div className="empty-state"><strong>No pharmacies listed yet</strong><span className="note">Add a verified pharmacy with map coordinates to publish it on the website.</span><button className="btn sm" type="button" onClick={() => setView('create')}>Add pharmacy</button></div></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
      )}
    </div>
  );
}
