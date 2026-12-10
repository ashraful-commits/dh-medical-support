'use client';
import { useEffect, useState } from 'react';
import Toast from '@/components/ui/Toast';

const empty = { name: '', price: '', compareAtPrice: '', stock: '', sku: '', brand: '', category: 'Equipment', description: '', seller: 'DH Medical Support', contact: '', listingType: 'own', featured: false, active: true };
const fmt = (n) => `৳ ${Number(n || 0).toLocaleString('en-BD')}`;
const Icon = ({ d, size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const icons = {
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4l10.2-10.2a1 1 0 0 0 0-1.4l-2.6-2.6a1 1 0 0 0-1.4 0L4 16v4Z',
  trash: 'M6 7h12l-1 13H7L6 7Zm3-3h6l1 3H8l1-3Z',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  refresh: 'M20 7v5h-5M4 17v-5h5M19 12a7 7 0 0 1-11.7 4.6M5 12A7 7 0 0 1 16.7 7.4',
  box: 'M12 3 4 7.5 12 12l8-4.5L12 3Zm-8 4.5V17l8 4 8-4V7.5',
};

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [view, setView] = useState('list');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState(empty);
  const [files, setFiles] = useState(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const show = (kind, message) => setToast({ kind, message });

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/products');
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed to load products');
      setItems(d.items || []);
      setErr('');
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    load();
    if (new URLSearchParams(window.location.search).get('view') === 'create') setView('create');
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      if (editing) {
        const payload = { ...form, price: Number(form.price), compareAtPrice: Number(form.compareAtPrice || 0), stock: Number(form.stock || 0) };
        const r = await fetch(`/api/admin/products/${editing._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Update failed');
        show('success', 'Product updated successfully.');
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
        if (files) Array.from(files).forEach((f) => fd.append('images', f));
        const r = await fetch('/api/products', { method: 'POST', body: fd });
        const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Create failed');
        show('success', 'Product added successfully.');
      }
      setForm(empty); setFiles(null); setEditing(null); e.target.reset?.(); await load(); setView('list');
    } catch (e2) { setErr(e2.message); show('error', e2.message); }
    finally { setBusy(false); }
  };

  const edit = (p) => {
    setEditing(p);
    setView('create');
    setForm({ name: p.name||'', price: p.price??'', compareAtPrice: p.compareAtPrice??'', stock: p.stock??'', sku: p.sku||'', brand: p.brand||'', category: p.category||'Equipment', description: p.description||'', seller: p.seller||'', contact: p.contact||'', listingType: p.listingType||'own', featured: !!p.featured, active: p.active !== false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggle = async (p, patch) => {
    try {
      const r = await fetch(`/api/admin/products/${p._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Update failed');
      show('success', 'Product updated.');
      load();
    } catch (e) { show('error', e.message); }
  };
  const del = async (p) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      const r = await fetch(`/api/admin/products/${p._id}`, { method: 'DELETE' });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Delete failed');
      show('success', 'Product deleted.');
      load();
    } catch (e) { show('error', e.message); }
  };
  const seedDemo = async () => {
    setSeeding(true);
    try {
      const r = await fetch('/api/admin/seed-demo', { method: 'POST' });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Seed failed');
      show('success', d.added ? `${d.added} demo products added.` : 'Demo products already exist.');
      load();
    } catch (e) { show('error', e.message); }
    finally { setSeeding(false); }
  };

  return (
    <div className="admin-stack">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />
      {err && <div className="card admin-error-panel"><p className="err" role="alert">{err}</p></div>}
      <div className="admin-view-tabs" role="group" aria-label="Product management views">
        <button className="admin-view-tab" type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
          Product list <span>{items.length}</span>
        </button>
        <button className="admin-view-tab" type="button" aria-pressed={view === 'create'} onClick={() => setView('create')}>
          {editing ? 'Edit product' : 'Create product'}
        </button>
      </div>
      {view === 'create' ? (
      <form className="card admin-view-panel" onSubmit={submit}>
        <div className="row">
          <div>
            <h2 style={{display:'flex',alignItems:'center',gap:10}}><span className="icon-badge"><Icon d={icons.box} /></span>{editing ? 'Edit Product' : 'Add New Product'}</h2>
            <p className="note">Create and manage products shown in the store and equipment pages.</p>
          </div>
          {editing && <button type="button" className="btn ghost-dark sm" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
        </div>
        <div className="admin-form-sections">
          <section className="admin-form-section">
            <div className="admin-form-section-head"><span>01</span><div><h3>Product details</h3><p>Name, category, supplier, and listing type.</p></div></div>
            <div className="grid">
              <label>Product name<input value={form.name} onChange={set('name')} placeholder="e.g. Digital Blood Pressure Monitor" required /></label>
              <label>Category<input value={form.category} onChange={set('category')} placeholder="e.g. Monitor, Mobility, Diagnostic" /></label>
              <label>Brand<input value={form.brand} onChange={set('brand')} placeholder="Brand or manufacturer" /></label>
              <label>Listing type
                <select value={form.listingType} onChange={set('listingType')}>
                  <option value="own">Our equipment (store)</option>
                  <option value="marketplace">Marketplace listing</option>
                </select>
              </label>
              <label>Seller / Source<input value={form.seller} onChange={set('seller')} placeholder="DH Medical Support" /></label>
              <label>Contact number<input value={form.contact} onChange={set('contact')} placeholder="01XXXXXXXXX" /></label>
            </div>
          </section>
          <section className="admin-form-section admin-form-section-location">
            <div className="admin-form-section-head"><span>02</span><div><h3>Pricing & inventory</h3><p>Set the current price and available quantity.</p></div></div>
            <div className="grid">
              <label>Price (BDT)<input type="number" min="0" step="any" value={form.price} onChange={set('price')} placeholder="e.g. 1450" required /></label>
              <label>Compare-at price<input type="number" min="0" step="any" value={form.compareAtPrice} onChange={set('compareAtPrice')} placeholder="Optional old price" /></label>
              <label>Stock quantity<input type="number" min="0" step="1" value={form.stock} onChange={set('stock')} placeholder="Available units" /></label>
              <label>SKU<input value={form.sku} onChange={set('sku')} placeholder="e.g. DH-BP-1001" /></label>
            </div>
          </section>
          <section className="admin-form-section">
            <div className="admin-form-section-head"><span>03</span><div><h3>Description & images</h3><p>Help customers understand the equipment before ordering.</p></div></div>
            <div className="grid">
              <label className="full">Description<textarea rows={3} value={form.description} onChange={set('description')} placeholder="Describe the condition and key features..." /></label>
              {!editing && <label className="full drop">Product images (first image is cover)
                <input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />
                <span className="note">Use clear product photos. You can select multiple images.</span>
              </label>}
            </div>
          </section>
          <section className="admin-form-section admin-form-section-visibility">
            <div className="admin-form-section-head"><span>04</span><div><h3>Store visibility</h3><p>Choose how this product appears in the store.</p></div></div>
            <div className="admin-form-options">
              <label className="check"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Featured product</label>
              <label className="check"><input type="checkbox" checked={form.active} onChange={set('active')} /> Active / visible in store</label>
            </div>
          </section>
        </div>
        <div className="form-actions">
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : editing ? 'Update product' : 'Add product'}</button>
          {!editing && <button type="button" className="btn ghost-dark" onClick={seedDemo} disabled={seeding}>{seeding ? 'Adding demos...' : 'Add demo products'}</button>}
        </div>
      </form>
      ) : (
      <div className="card admin-view-panel">
        <div className="row">
          <div>
            <h2>Products</h2>
            <p className="note">{items.length} item(s) total</p>
          </div>
          <button className="btn ghost-dark sm" onClick={load} type="button"><span style={{display:'inline-flex',gap:6,alignItems:'center'}}><Icon d={icons.refresh} />Refresh</span></button>
        </div>
        {loading ? <p className="note">Loading products...</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Product</th><th>Type</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="prod-cell">
                        {p.cover ? <img src={p.cover} alt="" className="cart-thumb" /> : <div className="cart-thumb ph">🩺</div>}
                        <div><strong>{p.name}</strong><div className="note">{p.category || 'Equipment'}{p.sku ? ` · ${p.sku}` : ''}</div></div>
                      </div>
                    </td>
                    <td><span className="status processing">{p.listingType || 'own'}</span></td>
                    <td>{fmt(p.price)}</td>
                    <td><span className={Number(p.stock) <= 5 ? 'stock-low' : ''}>{p.stock ?? 0}</span></td>
                    <td>
                      <span className={`status ${p.active !== false ? 'delivered' : 'cancelled'}`}>{p.active !== false ? 'active' : 'hidden'}</span>
                      {p.featured && <span className="status confirmed" style={{marginLeft:6}}>featured</span>}
                    </td>
                    <td className="actions">
                      <button className="icon-btn" onClick={() => edit(p)} title="Edit"><Icon d={icons.edit} /></button>
                      <button className="icon-btn" onClick={() => toggle(p, { active: p.active === false })} title={p.active === false ? 'Show' : 'Hide'}><Icon d={icons.eye} /></button>
                      <button className="icon-btn" onClick={() => toggle(p, { featured: !p.featured })} title="Toggle featured"><Icon d={icons.plus} /></button>
                      <button className="icon-btn danger" onClick={() => del(p)} title="Delete"><Icon d={icons.trash} /></button>
                    </td>
                  </tr>
                ))}
                {!items.length && <tr><td colSpan="6"><div className="empty-state"><strong>No products yet</strong><span className="note">Create a product to make it available in the store.</span><button className="btn sm" type="button" onClick={() => setView('create')}>Create product</button></div></td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
