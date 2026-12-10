'use client';
import { useEffect, useState } from 'react';
import { BLOOD_GROUPS } from '@/lib/blood-banks';
import Toast from '@/components/ui/Toast';

const empty = { name: '', phone: '', division: '', district: '', area: '', address: '', imageUrl: '', accountEmail: '', latitude: '', longitude: '', groups: [], active: true };
const divisions = ['Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet', 'Barishal', 'Rangpur', 'Mymensingh'];

export default function AdminBloodBanks() {
  const [items, setItems] = useState([]);
  const [view, setView] = useState('list');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/blood-banks');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load blood banks');
      setItems(data.items || []);
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'Failed to load blood banks');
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

  const toggleGroup = (group) => {
    setForm((current) => ({
      ...current,
      groups: current.groups.includes(group)
        ? current.groups.filter((item) => item !== group)
        : [...current.groups, group],
    }));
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
      const response = await fetch(editing ? `/api/admin/blood-banks/${editing._id}` : '/api/admin/blood-banks', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save blood bank');
      setToast({ kind: 'success', message: editing ? 'Blood bank updated.' : 'Blood bank added.' });
      reset();
      await load();
      setView('list');
    } catch (requestError) {
      setError(requestError.message || 'Failed to save blood bank');
      setToast({ kind: 'error', message: requestError.message || 'Failed to save blood bank' });
    } finally {
      setBusy(false);
    }
  };

  const edit = (bank) => {
    setEditing(bank);
    setForm({
      name: bank.name || '',
      phone: bank.phone || '',
      division: bank.division || '',
      district: bank.district || '',
      area: bank.area || '',
      address: bank.address || '',
      imageUrl: bank.imageUrl || '',
      accountEmail: bank.accountEmail || '',
      latitude: String(bank.latitude ?? ''),
      longitude: String(bank.longitude ?? ''),
      groups: bank.groups || [],
      active: bank.active !== false,
    });
    setError('');
    setView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (bank) => {
    try {
      const response = await fetch(`/api/admin/blood-banks/${bank._id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete blood bank');
      setConfirmId(null);
      setToast({ kind: 'success', message: 'Blood bank deleted.' });
      await load();
    } catch (requestError) {
      setToast({ kind: 'error', message: requestError.message || 'Failed to delete blood bank' });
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
      <div className="admin-view-tabs" role="group" aria-label="Blood bank management views">
        <button className="admin-view-tab" type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
          All blood banks <span>{items.length}</span>
        </button>
        <button className="admin-view-tab" type="button" aria-pressed={view === 'create'} onClick={() => { reset(); setView('create'); }}>
          {editing ? 'Edit blood bank' : 'Add blood bank'}
        </button>
      </div>

      {view === 'create' ? (
        <form className="card admin-view-panel" onSubmit={save}>
          <div className="row">
            <div><h2>{editing ? 'Edit blood bank' : 'Add blood bank'}</h2><p className="note">Use verified contact and location details. Listed groups are not a guarantee of current stock.</p></div>
            {editing && <button className="btn ghost-dark sm" type="button" onClick={() => { reset(); setView('list'); }}>Cancel</button>}
          </div>
          <div className="grid">
            <label>Blood bank name<input value={form.name} onChange={set('name')} maxLength={120} placeholder="e.g. Central Blood Bank" required /></label>
            <label>Phone number<input value={form.phone} onChange={set('phone')} maxLength={40} placeholder="e.g. 01XXXXXXXXX" required /></label>
            <label>Division<select value={form.division} onChange={set('division')} required><option value="">Select a division</option>{divisions.map((division) => <option key={division}>{division}</option>)}</select></label>
            <label>District<input value={form.district} onChange={set('district')} maxLength={100} placeholder="e.g. Dhaka" required /></label>
            <label>Area<input value={form.area} onChange={set('area')} maxLength={100} placeholder="e.g. Dhanmondi" /></label>
            <label className="full">Full address<textarea value={form.address} onChange={set('address')} maxLength={500} placeholder="Building, road, area" /></label>
            <label className="full">Blood-bank image URL (optional)<input value={form.imageUrl} onChange={set('imageUrl')} maxLength={500} placeholder="https://... or /your-image.jpg" /></label>
            <label className="full">Blood-bank login account email<input type="email" value={form.accountEmail} onChange={set('accountEmail')} maxLength={160} placeholder="Must match an active bloodbank account" /></label>
            <label>Latitude<input type="number" step="any" min="-90" max="90" value={form.latitude} onChange={set('latitude')} placeholder="e.g. 23.8103" required={form.active} /></label>
            <label>Longitude<input type="number" step="any" min="-180" max="180" value={form.longitude} onChange={set('longitude')} placeholder="e.g. 90.4125" required={form.active} /></label>
          </div>
          <fieldset className="blood-admin-groups">
            <legend>Blood groups listed</legend>
            <div className="admin-form-options">
              {BLOOD_GROUPS.map((group) => (
                <label className="check" key={group}>
                  <input type="checkbox" checked={form.groups.includes(group)} onChange={() => toggleGroup(group)} />
                  {group}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="check"><input type="checkbox" checked={form.active} onChange={set('active')} /> Show in public blood-bank directory</label>
          <div className="form-actions">
            <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving...' : editing ? 'Update blood bank' : 'Add blood bank'}</button>
            <button className="btn ghost-dark" type="button" onClick={useCurrentLocation} disabled={locating}>
              {locating ? 'Getting location...' : 'Use my current location'}
            </button>
          </div>
          <p className="note">Coordinates are required to publish this listing in nearby searches. Use the location button while at the blood bank.</p>
        </form>
      ) : (
        <section className="card admin-view-panel">
          <div className="row">
            <div><h2>All blood banks</h2><p className="note">{items.length} record(s)</p></div>
            <button className="btn ghost-dark sm" type="button" onClick={load} disabled={loading}>Refresh</button>
          </div>
          {loading ? <p className="note">Loading blood banks...</p> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Blood bank</th><th>Location</th><th>Coordinates</th><th>Phone</th><th>Groups</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {items.map((bank) => (
                    <tr key={bank._id}>
                      <td><strong>{bank.name}</strong></td>
                      <td>{[bank.area, bank.district, bank.division].filter(Boolean).join(', ')}</td>
                      <td>{bank.latitude ?? '—'}, {bank.longitude ?? '—'}</td>
                      <td>{bank.phone}</td>
                      <td>{(bank.groups || []).join(', ') || '—'}</td>
                      <td><span className={`status ${bank.active === false ? 'cancelled' : 'delivered'}`}>{bank.active === false ? 'Hidden' : 'Public'}</span></td>
                      <td className="actions">
                        <button className="btn ghost-dark sm" type="button" onClick={() => edit(bank)}>Edit</button>
                        {confirmId === bank._id ? (
                          <>
                            <button className="btn sm danger" type="button" onClick={() => remove(bank)}>Confirm</button>
                            <button className="btn ghost-dark sm" type="button" onClick={() => setConfirmId(null)}>Cancel</button>
                          </>
                        ) : (
                          <button className="btn ghost-dark sm danger" type="button" onClick={() => setConfirmId(bank._id)}>Delete</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!items.length && <tr><td colSpan="7"><div className="empty-state"><strong>No blood banks added yet</strong><span className="note">Add a real blood-bank listing to display it on the public page.</span><button className="btn sm" type="button" onClick={() => setView('create')}>Add blood bank</button></div></td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
