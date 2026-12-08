'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '@/lib/i18n';

const services = [
  ['📄', 'svc.report.t', 'svc.report.d', '/report', 'svc.report.cta'],
  ['🧑‍⚕️', 'svc.doctor.t', 'svc.doctor.d', '/doctor', 'svc.doctor.cta'],
  ['🌍', 'svc.family.t', 'svc.family.d', '/family', 'svc.family.cta'],
  ['🛡️', 'svc.insurance.t', 'svc.insurance.d', '/insurance', 'svc.insurance.cta'],
  ['🩺', 'svc.caregiver.t', 'svc.caregiver.d', '/caregiver', 'svc.caregiver.cta'],
  ['💊', 'svc.pharmacy.t', 'svc.pharmacy.d', '/pharmacy', 'svc.pharmacy.cta'],
  ['🏪', 'svc.shop.t', 'svc.shop.d', '/shop', 'svc.shop.cta'],
];

const features = [
  { icon: '🔒', titleKey: 'home.feat.secure.title', descKey: 'home.feat.secure.desc' },
  { icon: '👨‍👩‍👧‍👦', titleKey: 'home.feat.family.title', descKey: 'home.feat.family.desc' },
  { icon: '📱', titleKey: 'home.feat.mobile.title', descKey: 'home.feat.mobile.desc' },
  { icon: '⚡', titleKey: 'home.feat.fast.title', descKey: 'home.feat.fast.desc' },
  { icon: '🌐', titleKey: 'home.feat.access.title', descKey: 'home.feat.access.desc' },
  { icon: '🤝', titleKey: 'home.feat.support.title', descKey: 'home.feat.support.desc' },
];

const trustItems = [
  { labelKey: 'home.trust.patients', value: '50K+' },
  { labelKey: 'home.trust.doctors', value: '500+' },
  { labelKey: 'home.trust.pharmacies', value: '1000+' },
  { labelKey: 'home.trust.cities', value: '64' },
];

export default function Sections() {
  const { t } = useI18n();
  const root = useRef(null);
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
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <div className="wrap" ref={root}>
      <section className="svcs-section" aria-labelledby="services-heading">
        <h2 id="services-heading" className="sec">{t('home.services')}</h2>
        <div className="svcs">{services.map(([i, titleKey, descKey, h, ctaKey]) => (
          <Link key={h} className="svc" href={h}><span className="ico" aria-hidden>{i}</span><h3>{t(titleKey)}</h3><p>{t(descKey)}</p><span className="btn sm">{t(ctaKey)}</span></Link>))}</div>
        <p className="warn big"><b>{t('home.safetyTitle')}</b> {t('home.safety')}</p>
      </section>

      <section className="features-section" aria-labelledby="features-heading">
        <div className="features-head">
          <h2 id="features-heading" className="sec">{t('home.features.title')}</h2>
          <p className="features-sub">{t('home.features.sub')}</p>
        </div>
        <div className="features">
          {features.map((f, idx) => (
            <div key={idx} className="feat">
              <span className="feat-icon" aria-hidden>{f.icon}</span>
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