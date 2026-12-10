'use client';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

const fmt = (n) => `৳ ${Number(n || 0).toLocaleString('en-BD')}`;

const Star = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className="star filled">
    <path d="M12 3.8l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 18.87 6.1 21.98l1.13-6.58L2.45 10.74l6.6-.96L12 3.8Z" fill="currentColor" />
  </svg>
);

const HeartIcon = ({ active }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 21s-7-4.35-9.33-8.87C.95 8.7 2.2 5.6 5.07 4.3A5.4 5.4 0 0 1 12 6.24a5.4 5.4 0 0 1 6.93-1.94c2.87 1.3 4.12 4.4 2.4 7.83C19 16.65 12 21 12 21Z" stroke="currentColor" strokeWidth="1.7" fill={active ? 'currentColor' : 'none'} />
  </svg>
);

const BagIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 8V6a6 6 0 1 1 12 0v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M3.5 8h17l-1 13H4.5l-1-13Z" fill="currentColor" />
  </svg>
);

export default function ProductCard({ product, wished = false, onToggleWish, onAdd, className = '' }) {
  const { t } = useI18n();
  const out = typeof product.stock === 'number' && product.stock <= 0;
  const cardClass = className ? `shop-card shop-card-pro ${className}` : 'shop-card shop-card-pro';

  return (
    <article className={cardClass}>
      <Link href={`/shop/${product._id}`} className="shop-media">
        {product.cover ? (
          <img src={product.cover} alt={product.name} loading="lazy" />
        ) : (
          <div className="shop-media-empty" aria-hidden="true" />
        )}
        {out && <span className="shop-badge">{t('shop.outOfStock')}</span>}
        {!out && product.compareAtPrice > product.price && (
          <span className="shop-badge sale">{t('shop.sale')}</span>
        )}
      </Link>
      <div className="shop-body">
        <div className="shop-body-main">
          <div className="shop-copy">
            <Link href={`/shop/${product._id}`} className="shop-name">{product.name}</Link>
            <div className="shop-price-rating">
              <div className="price-row">
                <span className="price">{fmt(product.price)}</span>
                {product.compareAtPrice > product.price && (
                  <span className="price-old">{fmt(product.compareAtPrice)}</span>
                )}
              </div>
              <div className="shop-rating" aria-label="Rated 5 out of 5">
                {[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}
                <span className="shop-rating-score">(5.0)</span>
              </div>
            </div>
          </div>
          <div className="shop-card-actions">
            <button
              type="button"
              className={`icon-circle-btn wish ${wished ? 'active' : ''}`}
              onClick={() => onToggleWish(product._id)}
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={!!wished}
            >
              <HeartIcon active={!!wished} />
            </button>
            <button
              type="button"
              className="icon-circle-btn bag"
              onClick={() => onAdd(product)}
              disabled={out}
              aria-label={out ? t('shop.unavailable') : `${product.name} ${t('shop.addToCart')}`}
            >
              <BagIcon />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
