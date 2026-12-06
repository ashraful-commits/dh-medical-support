'use client';
import { motion } from 'framer-motion';
const items = [['🩺', 'BP Monitor'], ['🌡️', 'Thermometer'], ['🩸', 'Glucometer'], ['♿', 'Wheelchair'], ['🫁', 'Nebulizer'], ['🧰', 'First Aid Kit']];
export default function Products() {
  return (
    <section className="card wide" id="shop">
      <div className="row"><h2>Medical Products</h2><small>Swipe / টেনে দেখুন</small></div>
      <div className="rail">{items.map(([i, n]) => (
        <motion.article key={n} className="prod" whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}>
          <div className="ico" aria-hidden>{i}</div><h3>{n}</h3><p>দাম: ৳ —</p><small>স্টক ও মূল্য যাচাই সাপেক্ষে</small></motion.article>))}
      </div>
    </section>);
}
