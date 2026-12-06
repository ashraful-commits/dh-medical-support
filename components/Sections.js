'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const services = [
  ['📄', 'রিপোর্ট ও প্রেসক্রিপশন', 'রিপোর্টের ছবি সংরক্ষণ, ডিজিটাল রেকর্ড এবং যাচাইকৃত ওষুধের তালিকা।', '/report'],
  ['🧑‍⚕️', 'ডাক্তার ও ভিডিও কল', 'ডাক্তারের প্রোফাইল, অ্যাপয়েন্টমেন্ট এবং ভিডিও কনসালটেশনের ব্যবস্থা।', '/doctor'],
  ['🌍', 'বিদেশে থাকা পরিবার', 'রোগীর সম্পর্কিত পরিবারের সদস্যরা চিকিৎসার আপডেট দেখতে পারবেন।', '/family'],
  ['🛡️', 'ইন্স্যুরেন্স', 'আবেদন, পলিসির তথ্য এবং ক্লেইম স্ট্যাটাস ব্যবস্থাপনা।', '/insurance'],
  ['🩺', 'Patient Care', 'কেয়ারগিভারের দৈনিক আপডেট, দায়িত্ব ও রোগীর ফিডব্যাক।', '/caregiver'],
  ['💊', 'ফার্মেসি লোকেটার', 'ফার্মেসির ঠিকানা, যোগাযোগ ও যাচাইকৃত স্টক তথ্য।', '/pharmacy'],
  ['🏥', 'মেডিকেল ইকুইপমেন্ট', 'মেডিকেল যন্ত্রপাতি কেনা-বেচা ও ৩৬০° ভিউতে পণ্য দেখা।', '/equipment'],
];

export default function Sections() {
  const root = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.svc', { opacity: 0, y: 24, stagger: 0.08, duration: 0.6, ease: 'power3.out',
        scrollTrigger: { trigger: '.svcs', start: 'top 90%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <div className="wrap" ref={root}>
      <h2 className="sec">আমাদের সেবাসমূহ</h2>
      <div className="svcs">{services.map(([i, t, d, h]) => (
        <Link key={h} className="svc" href={h}><span className="ico" aria-hidden>{i}</span><h3>{t}</h3><p>{d}</p><span className="btn sm">খুলুন</span></Link>))}</div>
      <p className="warn big"><b>গুরুত্বপূর্ণ নিরাপত্তা নোট:</b> বাস্তব রোগীর তথ্য ব্যবহারের আগে এনক্রিপশন, role-based access, audit log, consent, backup, নিরাপদ hosting এবং চিকিৎসা-যাচাইসহ ব্যাকএন্ড তৈরি করতে হবে।</p>
    </div>);
}
