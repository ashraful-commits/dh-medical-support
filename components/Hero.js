'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import gsap from 'gsap';
const stats = [['২৪/৭', 'ডিজিটাল তথ্য অ্যাক্সেস'], ['১ জায়গায়', 'রিপোর্ট ও প্রেসক্রিপশন'], ['ভিডিও', 'ডাক্তার কনসাল্টেশন'], ['Family', 'অনুমোদিত পরিবারের অ্যাক্সেস']];
export default function Hero() {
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
      <div className="hero-in">
        <p className="tag">আপনার পরিবারের স্বাস্থ্যসেবায় পাশে</p>
        <h1 className="h1"><div className="mask"><span>চিকিৎসার তথ্য থাকুক</span></div><div className="mask"><span>পরিবারের হাতের নাগালে</span></div></h1>
        <p className="hero-sub">রিপোর্ট, প্রেসক্রিপশন, ডাক্তার, রোগীর পরিচর্যা ও পরিবারের আপডেট—একটি ডিজিটাল প্ল্যাটফর্মে। বাংলাদেশে রোগী, বিদেশে থাকা পরিবার—সবার জন্য সহজ সংযোগ।</p>
        <div className="hero-cta"><Link className="btn light" href="/report">রিপোর্ট আপলোড করুন</Link><Link className="btn ghost" href="/doctor">ডাক্তারের অ্যাপয়েন্টমেন্ট</Link></div>
        <svg className="pulse" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 30 H210 L235 8 L265 52 L290 30 H600" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="600" />
        </svg>
      </div>
      <div className="stats">{stats.map(([a, b], i) => (
        <motion.div key={a} className="stat" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
          <strong>{a}</strong><span>{b}</span></motion.div>))}
      </div>
    </section>);
}
