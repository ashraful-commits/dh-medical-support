'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import gsap from 'gsap';
import { useI18n } from '@/lib/i18n';

export default function Hero() {
  const { t } = useI18n();
  const root = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.h1 span', { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.12 });
      gsap.from('.pulse path', { strokeDashoffset: 600, duration: 2, ease: 'power2.out' });
      gsap.from('.hero-sub, .hero-cta', { opacity: 0, y: 14, delay: 0.5, stagger: 0.1 });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section id="home" className="hero" ref={root}>
      <div className="hero-photo" aria-hidden="true">
        <img src="/hero%20img.png" alt="" />
      </div>
      <div className="hero-in">
        <p className="tag">{t('hero.tag')}</p>
        <h1 className="h1"><div className="mask"><span>{t('hero.title1')}</span></div><div className="mask"><span>{t('hero.title2')}</span></div></h1>
        <p className="hero-sub">{t('hero.sub')}</p>
        <div className="hero-cta"><Link className="btn light" href="/report">{t('hero.cta1')}</Link><Link className="btn ghost" href="/doctor">{t('hero.cta2')}</Link></div>
        <svg className="pulse" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 30 H210 L235 8 L265 52 L290 30 H600" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="600" />
        </svg>
      </div>
      <div className="stats">
        <motion.div key="1" className="stat" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0 }}>
          <img className="stat-icon-image" src="/247%20digital%20acces.jpg" alt="" loading="lazy" />
          <strong>{t('stats.1a')}</strong><span>{t('stats.1b')}</span>
        </motion.div>
        <motion.div key="2" className="stat" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08 }}>
          <img className="stat-icon-image" src="/reports%20%26%20prescriptions2.jpg" alt="" loading="lazy" />
          <strong>{t('stats.2a')}</strong><span>{t('stats.2b')}</span>
        </motion.div>
        <motion.div key="3" className="stat" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.16 }}>
          <img className="stat-icon-image" src="/video%20doctor%20consultation.jpg" alt="" loading="lazy" />
          <strong>{t('stats.3a')}</strong><span>{t('stats.3b')}</span>
        </motion.div>
        <motion.div key="4" className="stat" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.24 }}>
          <img className="stat-icon-image" src="/family.jpg" alt="" loading="lazy" />
          <strong>{t('stats.4a')}</strong><span>{t('stats.4b')}</span>
        </motion.div>
      </div>
    </section>
  );
}