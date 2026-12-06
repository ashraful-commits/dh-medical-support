'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import FormCard from './FormCard';
import { BloodBankFinder, PharmacyLocator } from './Finders';
import Scanner from './Scanner';
import Products from './Products';

const services = [
  ['📄', 'রিপোর্ট ও প্রেসক্রিপশন', 'রিপোর্টের ছবি সংরক্ষণ, ডিজিটাল রেকর্ড এবং যাচাইকৃত ওষুধের তালিকা।', '#report'],
  ['🧑‍⚕️', 'ডাক্তার ও ভিডিও কল', 'ডাক্তারের প্রোফাইল, অ্যাপয়েন্টমেন্ট এবং ভিডিও কনসালটেশনের ব্যবস্থা।', '#doctor'],
  ['🌍', 'বিদেশে থাকা পরিবার', 'রোগীর সম্পর্কিত পরিবারের সদস্যরা চিকিৎসার আপডেট দেখতে পারবেন।', '#family'],
  ['🛡️', 'ইন্স্যুরেন্স', 'আবেদন, পলিসির তথ্য এবং ক্লেইম স্ট্যাটাস ব্যবস্থাপনা।', '#insurance'],
  ['🩺', 'Patient Care', 'কেয়ারগিভারের দৈনিক আপডেট, দায়িত্ব ও রোগীর ফিডব্যাক।', '#caregiver'],
  ['💊', 'ফার্মেসি লোকেটার', 'ফার্মেসির ঠিকানা, যোগাযোগ ও যাচাইকৃত স্টক তথ্য।', '#pharmacy'],
];
const rating = { name: 'rating', label: 'সেবার রেটিং', type: 'select', options: ['৫ - খুব ভালো', '৪ - ভালো', '৩ - মোটামুটি', '২ - খারাপ', '১ - খুব খারাপ'] };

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
        <a key={h} className="svc" href={h}><span className="ico" aria-hidden>{i}</span><h3>{t}</h3><p>{d}</p><span className="btn sm">খুলুন</span></a>))}</div>

      <FormCard id="report" wide title="রিপোর্ট ও প্রেসক্রিপশন আপলোড" type="report" button="আপলোড করুন"
        file="📷 প্রেসক্রিপশন / রিপোর্টের ছবি নির্বাচন করুন"
        note="সতর্কতা: AI/OCR এর লেখা শনাক্ত করার পর ডাক্তার/ফার্মাসিস্টের যাচাই বাধ্যতামূলক হবে।"
        fields={[{ name: 'patient', label: 'রোগীর নাম', ph: 'রোগীর পূর্ণ নাম', req: true },
          { name: 'reportType', label: 'রিপোর্টের ধরন', type: 'select', options: ['প্রেসক্রিপশন', 'ল্যাব রিপোর্ট', 'এক্স-রে / স্ক্যান', 'ডিসচার্জ সামারি'] },
          { name: 'doctor', label: 'ডাক্তারের নাম (যদি জানা থাকে)', ph: 'ডাক্তারের নাম' },
          { name: 'notes', label: 'নোট', type: 'textarea', ph: 'প্রয়োজনীয় তথ্য লিখুন' }]} />

      <div className="two">
        <FormCard id="doctor" title="ডাক্তার ও ভিডিও কনসালটেশন" type="appointment" button="অ্যাপয়েন্টমেন্ট অনুরোধ"
          note="ভিডিও কল বাস্তবায়নে ডাক্তার যাচাই, বুকিং ও নিরাপদ ভিডিও অবকাঠামো প্রয়োজন।"
          fields={[{ name: 'specialty', label: 'বিশেষজ্ঞতা নির্বাচন', type: 'select', options: ['মেডিসিন', 'গাইনি', 'শিশু', 'হৃদরোগ', 'অর্থোপেডিক্স'], full: true },
            { name: 'date', label: 'পছন্দের তারিখ', type: 'date', full: true, req: true },
            { name: 'contact', label: 'মোবাইল নম্বর', ph: '+8801XXXXXXXXX', full: true, req: true }]} />
        <FormCard id="family" title="Family Access" type="family" button="অ্যাক্সেস অনুরোধ"
          note="রোগীর অনুমতি ছাড়া মেডিকেল তথ্য শেয়ার করা হবে না।"
          fields={[{ name: 'contact', label: 'পরিবারের সদস্যের ইমেইল / মোবাইল', ph: 'ইমেইল বা মোবাইল নম্বর', full: true, req: true },
            { name: 'relation', label: 'সম্পর্ক', type: 'select', options: ['সন্তান', 'স্বামী/স্ত্রী', 'পিতা/মাতা', 'ভাই/বোন', 'অন্যান্য'], full: true }]} />
      </div>

      <FormCard id="insurance" wide title="Insurance Application" type="insurance" button="আবেদন জমা দিন"
        note="বীমা কভারেজ, প্রিমিয়াম, অনুমোদন ও ক্লেইম সংশ্লিষ্ট অনুমোদিত বীমা প্রতিষ্ঠানের শর্ত অনুযায়ী হবে।"
        fields={[{ name: 'applicant', label: 'আবেদনকারীর নাম', ph: 'পূর্ণ নাম', req: true },
          { name: 'mobile', label: 'মোবাইল নম্বর', ph: '+8801XXXXXXXXX', req: true },
          { name: 'nid', label: 'পাসপোর্ট / NID নম্বর', ph: 'পরিচয়পত্র নম্বর', req: true },
          { name: 'plan', label: 'বীমার ধরন', type: 'select', options: ['স্বাস্থ্য বীমা', 'জীবন বীমা', 'পরিবার বীমা'] },
          { name: 'extra', label: 'অতিরিক্ত তথ্য', type: 'textarea', ph: 'আবেদনের বিবরণ', full: true }]} />

      <div className="two">
        <FormCard id="caregiver" title="Caregiver Update & Review" type="caregiver" button="আপডেট জমা"
          fields={[{ name: 'patientId', label: 'রোগীর আইডি', ph: 'Patient ID', full: true, req: true },
            { name: 'update', label: 'আজকের আপডেট', type: 'textarea', ph: 'রোগীর যত্ন, খাবার, চলাফেরা ও পর্যবেক্ষণ', full: true }, { ...rating, full: true }]} />
        <PharmacyLocator />
      </div>
      <Scanner />
      <BloodBankFinder />
      <Products />
      <p className="warn big"><b>গুরুত্বপূর্ণ নিরাপত্তা নোট:</b> বাস্তব রোগীর তথ্য ব্যবহারের আগে এনক্রিপশন, role-based access, audit log, consent, backup, নিরাপদ hosting এবং চিকিৎসা-যাচাইসহ ব্যাকএন্ড তৈরি করতে হবে।</p>
    </div>);
}
