'use client';
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/lib/cart';
import Toast from '@/components/ui/Toast';
import ProductCard from '@/components/ProductCard';
import { useI18n } from '@/lib/i18n';

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m21 21-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Products() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState('new');
  const { add } = useCart();
  const [toast, setToast] = useState(null);
  const [wished, setWished] = useState({});

  useEffect(() => {
    setLoading(true);
    fetch('/api/products?type=own')
      .then((r) => r.json()).then((d) => setItems(d.items || []))
      .catch(() => setItems([])).finally(() => setLoading(false));
  }, []);

  const cats = useMemo(() => ['all', ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))], [items]);
  const popularTags = useMemo(() => {
    const real = cats.filter((c) => c !== 'all').slice(0, 4);
    return real.length ? real : [];
  }, [cats]);

  const filtered = useMemo(() => {
    let list = items.filter((p) => {
      const hay = `${p.name} ${p.brand || ''} ${p.description || ''} ${p.category || ''}`.toLowerCase();
      return (!q || hay.includes(q.toLowerCase())) && (cat === 'all' || p.category === cat);
    });
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list;
  }, [items, q, cat, sort]);

  const onAdd = (p) => { add(p, 1); setToast({ kind: 'success', message: `${p.name} ${t('shop.added')}` }); };
  const toggleWish = (id) => setWished((s) => ({ ...s, [id]: !s[id] }));
  const applyTag = (tag) => {
    const matchCat = cats.find((c) => c.toLowerCase() === tag.toLowerCase());
    if (matchCat && matchCat !== 'all') { setCat(matchCat); setQ(''); }
    else { setQ(tag); setCat('all'); }
  };

  return (
    <section className="store store-pro">
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />

      <div className="shop-hero-sage">
        <div className="shop-hero-sage-inner">
          <p className="shop-section-kicker">{t('shop.kicker')}</p>
          <h1 className="shop-section-title">{t('shop.heroTitle')}<br className="br-desktop" /> {t('shop.heroTitle2')}</h1>
          <p className="shop-section-sub">{t('shop.heroSub')}</p>

          <div className="shop-searchbar shop-searchbar-sage" role="search">
            <div className="shop-searchbar-field">
              <input
                className="shop-searchbar-input"
                placeholder={t('shop.searchPh')}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label={t('shop.searchPh')}
              />
            </div>
            <div className="shop-searchbar-divider" aria-hidden="true" />
            <div className="shop-searchbar-cat">
              <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label={t('shop.allCategories')}>
                <option value="all">{t('shop.allCategories')}</option>
                {cats.filter((c) => c !== 'all').map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="shop-searchbar-divider" aria-hidden="true" />
            <div className="shop-searchbar-cat shop-searchbar-sort">
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('shop.sortNewest')}>
                <option value="new">{t('shop.sortNewest')}</option>
                <option value="price-asc">{t('shop.sortLow')}</option>
                <option value="price-desc">{t('shop.sortHigh')}</option>
                <option value="name">{t('shop.sortName')}</option>
              </select>
            </div>
            <button type="button" className="shop-searchbar-btn" aria-label={t('shop.searchPh')} onClick={() => document.querySelector('.shop-searchbar-input')?.focus()}>
              <SearchIcon />
            </button>
          </div>

          <div className="shop-popular">
            <span className="shop-popular-label">{t('shop.popular')}</span>
            <div className="shop-popular-tags">
              {popularTags.map((tag) => (
                <button key={tag} type="button" className="shop-popular-tag" onClick={() => applyTag(tag)}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="shop-filter-bar">
        <div className="shop-filter-left">
          <div className="shop-results-summary">
            <strong>{cat === 'all' ? t('shop.allEquipment') : cat}</strong>
            <span className="shop-results-count">{filtered.length} {t('shop.products')}</span>
          </div>
        </div>
        <div className="shop-filter-right">
          <label className="shop-sort-label" htmlFor="shop-sort">{t('shop.sortNewest')}</label>
          <select id="shop-sort" className="shop-sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="new">{t('shop.sortNewest')}</option>
            <option value="price-asc">{t('shop.sortLow')}</option>
            <option value="price-desc">{t('shop.sortHigh')}</option>
            <option value="name">{t('shop.sortName')}</option>
          </select>
          {(q || cat !== 'all' || sort !== 'new') && <button className="shop-clear-btn" onClick={() => { setQ(''); setCat('all'); setSort('new'); }}>{t('shop.clear')}</button>}
        </div>
      </div>

      {loading ? (
        <div className="shop-grid">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="shop-skeleton card" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state"><strong>{t('shop.noProducts')}</strong><span className="note">{t('shop.noProductsNote')}</span></div>
      ) : (
        <div className="shop-grid">
          {filtered.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              wished={!!wished[p._id]}
              onToggleWish={toggleWish}
              onAdd={onAdd}
            />
          ))}
        </div>
      )}
    </section>
  );
}