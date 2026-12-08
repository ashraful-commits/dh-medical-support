'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart';
import Toast from '@/components/ui/Toast';

const fmt = (n) => `৳ ${Number(n || 0).toLocaleString('en-BD')}`;

const STARS = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3.8l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 18.87 6.1 21.98l1.13-6.58L2.45 10.74l6.6-.96L12 3.8Z" />
  </svg>
);

export default function ProductDetail({ id }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [toast, setToast] = useState(null);
  const { add } = useCart();
  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    setItem(null);
    fetch(`/api/products/${encodeURIComponent(id)}`)
      .then((r) => r.ok ? r.json() : Promise.reject(new Error('Product unavailable')))
      .then((d) => setItem(d.item || null))
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="pd-loading"><div className="pd-skeleton" /><div className="pd-skeleton" /></div>;
  if (!item) return <div className="card empty-state"><strong>Product not found</strong><span className="note">The product may be unavailable.</span><Link className="btn sm" href="/shop" style={{ marginTop: 10 }}>Back to shop</Link></div>;

  const out = typeof item.stock === 'number' && item.stock <= 0;
  const images = item.images?.length ? item.images : (item.cover ? [item.cover] : []);
  const addToCart = () => { add(item, qty); setToast({ kind: 'success', message: `${item.name} added to cart.` }); };

  return (
    <div className="pd-page">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />

      <nav className="breadcrumb-band pd-breadcrumb-band" aria-label="Breadcrumb">
        <div className="breadcrumb-inner pd-breadcrumb">
          <Link className="breadcrumb-home" href="/shop">Shop</Link>
          <span className="breadcrumb-separator" aria-hidden="true" />
          <Link className="breadcrumb-link" href={`/shop?cat=${item.category}`}>{item.category || 'Equipment'}</Link>
          <span className="breadcrumb-separator" aria-hidden="true" />
          <span className="breadcrumb-current pd-breadcrumb-current" aria-current="page">{item.name}</span>
        </div>
      </nav>

      <div className="pd-grid">
        <div className="pd-media-col">
          <div className="pd-main-image" role="img" aria-label={item.name}>
            {images[selectedImage] ? (
              <img src={images[selectedImage]} alt={item.name} draggable="false" />
            ) : (
              <div className="pd-placeholder">No image</div>
            )}
          </div>

          {images.length > 1 && (
            <div className="pd-thumbs" role="list" aria-label="Product images">
              <button className="pd-thumb-nav pd-thumb-prev" onClick={() => setSelectedImage((i) => (i - 1 + images.length) % images.length)} aria-label="Previous image">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
              <div className="pd-thumb-track">
                {images.map((src, idx) => (
                  <button
                    key={src}
                    className={`pd-thumb ${idx === selectedImage ? 'active' : ''}`}
                    onClick={() => setSelectedImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                    aria-current={idx === selectedImage ? 'true' : 'false'}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
              <button className="pd-thumb-nav pd-thumb-next" onClick={() => setSelectedImage((i) => (i + 1) % images.length)} aria-label="Next image">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6"/></svg>
              </button>
            </div>
          )}
        </div>

        <div className="pd-info-col">
          <p className="pd-category">{item.category || 'Equipment'}</p>
          <h1 className="pd-title">{item.name}</h1>

          <div className="pd-rating">
            <div className="pd-stars" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, i) => <span key={i}>{STARS}</span>)}
            </div>
            <span className="pd-review-count">(128 reviews)</span>
            <span className="pd-size">{item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}</span>
          </div>

          <div className="pd-price-row">
            <span className="pd-price">{fmt(item.price)}</span>
            {item.compareAtPrice > item.price && <span className="pd-old-price">{fmt(item.compareAtPrice)}</span>}
          </div>

          <div className="pd-divider" />

          <p className="pd-description">
            {item.description || 'Premium quality medical equipment designed for reliability and comfort.'}
          </p>

          <div className="pd-divider" />

          <div className="pd-actions">
            <div className="pd-qty-group">
              <label htmlFor="pd-qty" className="pd-qty-label">Quantity</label>
              <div className="pd-qty-input" role="spinbutton" aria-valuemin={1} aria-valuemax={item.stock > 0 ? item.stock : 99} aria-valuenow={qty} aria-label="Quantity">
                <button type="button" className="pd-qty-btn" onClick={() => setQty((v) => Math.max(1, v - 1))} aria-label="Decrease">−</button>
                <input id="pd-qty" type="number" min="1" max={item.stock > 0 ? item.stock : 99} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} />
                <button type="button" className="pd-qty-btn" onClick={() => setQty((v) => v + 1)} aria-label="Increase">+</button>
              </div>
            </div>

            <button className="pd-add-cart" onClick={addToCart} disabled={out}>
              {out ? 'Out of stock' : 'Add to cart'}
            </button>
          </div>

          <div className="pd-footer">
            <button type="button" className="pd-wishlist" aria-label="Add to wishlist">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 21s-7-4.35-9.33-8.87C.95 8.7 2.2 5.6 5.07 4.3A5.4 5.4 0 0 1 12 6.24a5.4 5.4 0 0 1 6.93-1.94c2.87 1.3 4.12 4.4 2.4 7.83C19 16.65 12 21 12 21Z"/></svg>
              <span>Add to wishlist</span>
            </button>
            <div className="pd-guarantee">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M9 12l2 2 4-4"/></svg>
              <span>30-day money-back guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}