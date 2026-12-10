'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '@/lib/i18n';

const fmt = (n) => `৳ ${Number(n || 0).toLocaleString('en-BD')}`;

const services = [
  { icon: '📄', image: '/Reports%20%26%20Prescriptions.jpg', titleKey: 'svc.report.t', descKey: 'svc.report.d', href: '/report' },
  { icon: '🧑‍⚕️', image: '/Doctor%20%26%20Video%20Call.jpg', titleKey: 'svc.doctor.t', descKey: 'svc.doctor.d', href: '/doctor' },
  { icon: '🌍', image: '/Family%20Abroad!.jpg', titleKey: 'svc.family.t', descKey: 'svc.family.d', href: '/family' },
  { icon: '🛡️', image: '/Insurance.jpg', titleKey: 'svc.insurance.t', descKey: 'svc.insurance.d', href: '/insurance' },
  { icon: '🩺', image: '/Patient%20Care.jpg', titleKey: 'svc.caregiver.t', descKey: 'svc.caregiver.d', href: '/caregiver' },
  { icon: '💊', image: '/6.%20Pharmacy%20Locator.jpg', titleKey: 'svc.pharmacy.t', descKey: 'svc.pharmacy.d', href: '/pharmacy' },
  { icon: '🩸', image: '/bloodbank.jpg', titleKey: 'svc.blood.t', descKey: 'svc.blood.d', href: '/blood-bank' },
  { icon: '🏪', image: '/Medical%20Shop.jpg', titleKey: 'svc.shop.t', descKey: 'svc.shop.d', href: '/shop' },
];

const features = [
  { image: '/Bank-Grade%20Security.jpg', titleKey: 'home.feat.secure.title', descKey: 'home.feat.secure.desc' },
  { image: '/Family-First%20Design.jpg', titleKey: 'home.feat.family.title', descKey: 'home.feat.family.desc' },
  { image: '/Mobile%20Optimized.jpg', titleKey: 'home.feat.mobile.title', descKey: 'home.feat.mobile.desc' },
  { image: '/Instant%20Access.jpg', titleKey: 'home.feat.fast.title', descKey: 'home.feat.fast.desc' },
  { image: '/Nationwide%20Coverage.jpg', titleKey: 'home.feat.access.title', descKey: 'home.feat.access.desc' },
  { image: '/Dedicated%20Support.jpg', titleKey: 'home.feat.support.title', descKey: 'home.feat.support.desc' },
];

const trustItems = [
  { labelKey: 'home.trust.patients', value: '50K+' },
  { labelKey: 'home.trust.doctors', value: '500+' },
  { labelKey: 'home.trust.pharmacies', value: '1000+' },
  { labelKey: 'home.trust.cities', value: '64' },
];

export default function Sections() {
  const { t } = useI18n();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const root = useRef(null);

  useEffect(() => {
    fetch('/api/products?type=own&featured=1')
      .then((r) => r.json())
      .then((d) => setProducts((d.items || []).slice(0, 4)))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.svc', { opacity: 0, y: 24, stagger: 0.08, duration: 0.6, ease: 'power3.out',
        scrollTrigger: { trigger: '.svcs', start: 'top 90%', once: true } });
      gsap.from('.feat', { opacity: 0, y: 20, stagger: 0.06, duration: 0.5, ease: 'power3.out',
        scrollTrigger: { trigger: '.features', start: 'top 85%', once: true } });
      gsap.from('.trust-item', { opacity: 0, y: 16, stagger: 0.08, duration: 0.5, ease: 'power3.out',
        scrollTrigger: { trigger: '.trust-grid', start: 'top 85%', once: true } });
      gsap.from('.prod-card', { opacity: 0, y: 24, stagger: 0.08, duration: 0.6, ease: 'power3.out',
        scrollTrigger: { trigger: '.prod-grid', start: 'top 85%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className="wrap" ref={root}>
      <section className="svcs-section" aria-labelledby="services-heading">
        <h2 id="services-heading" className="sec">{t('home.services')}</h2>
        <div className="svcs">{services.map(({ icon, image, titleKey, descKey, href }) => (
          <Link key={href} className="svc" href={href}>
            {image ? <img className="svc-image" src={image} alt="" loading="lazy" /> : <span className="ico" aria-hidden>{icon}</span>}
            <h3>{t(titleKey)}</h3><p>{t(descKey)}</p>
          </Link>))}</div>
      </section>

      <section className="home-pharmacy-section" aria-labelledby="home-pharmacy-heading">
        <div className="home-pharmacy-heading">
          <div>
            <p className="home-pharmacy-kicker">{t('home.pharmacy.kicker')}</p>
            <h2 id="home-pharmacy-heading" className="sec">{t('home.pharmacy.title')}</h2>
            <p className="home-pharmacy-sub">{t('home.pharmacy.sub')}</p>
          </div>
        </div>
        <div className="home-pharmacy-options">
          <article className="home-pharmacy-option">
            <span className="home-pharmacy-icon" aria-hidden="true"><img src="/6.%20Pharmacy%20Locator.jpg" alt="" loading="lazy" /></span>
            <h3>{t('home.pharmacy.nearbyTitle')}</h3>
            <p>{t('home.pharmacy.nearbySub')}</p>
            <Link className="btn ghost-dark sm" href="/pharmacy#pharmacy">{t('home.pharmacy.nearbyCta')}</Link>
          </article>
          <article className="home-pharmacy-option">
            <span className="home-pharmacy-icon" aria-hidden="true"><img src="/Medical%20Shop.jpg" alt="" loading="lazy" /></span>
            <h3>{t('home.pharmacy.orderTitle')}</h3>
            <p>{t('home.pharmacy.orderSub')}</p>
            <Link className="btn sm" href="/pharmacy#order-medicine">{t('home.pharmacy.orderCta')}</Link>
          </article>
        </div>
      </section>

      <section className="features-section" aria-labelledby="features-heading">
        <div className="features-head">
          <h2 id="features-heading" className="sec">{t('home.features.title')}</h2>
          <p className="features-sub">{t('home.features.sub')}</p>
        </div>
        <div className="features">
          {features.map((f) => (
            <div key={f.titleKey} className="feat">
              <img className="feat-image" src={f.image} alt="" loading="lazy" />
              <h3>{t(f.titleKey)}</h3>
              <p>{t(f.descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="trust-section" aria-labelledby="trust-heading">
        <div className="trust-grid">
          {trustItems.map((item, idx) => (
            <div key={idx} className="trust-item">
              <strong className="trust-value">{item.value}</strong>
              <span className="trust-label">{t(item.labelKey)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="prod-section" aria-labelledby="prod-heading">
        <div className="prod-head">
          <h2 id="prod-heading" className="sec">{t('home.prod.title')}</h2>
          <p className="prod-sub">{t('home.prod.sub')}</p>
          <Link className="prod-see-all" href="/shop">{t('home.prod.seeAll')}</Link>
        </div>
        {loading ? (
          <div className="prod-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="prod-card prod-skeleton" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="card empty-state" style={{ textAlign: 'center', padding: 40 }}>
            <p className="note">{t('home.prod.noProducts')}</p>
          </div>
        ) : (
          <div className="prod-grid">
            {products.map((p) => (
              <Link key={p._id} href={`/shop/${p._id}`} className="prod-card">
                <div className="prod-media">
                  {p.cover ? <img src={p.cover} alt={p.name} loading="lazy" /> : <div className="prod-placeholder" aria-hidden="true" />}
                  {p.compareAtPrice > p.price && <span className="prod-badge sale">{t('shop.sale')}</span>}
                </div>
                <div className="prod-body">
                  <h3 className="prod-name">{p.name}</h3>
                  <div className="prod-price-row">
                    <span className="prod-price">{fmt(p.price)}</span>
                    {p.compareAtPrice > p.price && <span className="prod-old-price">{fmt(p.compareAtPrice)}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="cta-section" aria-labelledby="cta-heading">
        <div className="cta-card">
          <h2 id="cta-heading">{t('home.cta.title')}</h2>
          <p>{t('home.cta.sub')}</p>
          <div className="cta-actions">
            <Link className="btn light" href="/report">{t('home.cta.report')}</Link>
            <Link className="btn ghost" href="/shop">{t('home.cta.shop')}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}