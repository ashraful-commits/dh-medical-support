import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

const demos = [
  { serial: 1001, name: 'Digital Blood Pressure Monitor', price: 2850, compareAtPrice: 3400, stock: 15, sku: 'DH-BP-1001', brand: 'Omron Style', category: 'Monitor', listingType: 'own', featured: true, active: true, seller: 'DH Medical Support', contact: '01700000000', description: 'Automatic upper-arm blood pressure monitor with large display, memory, and accurate pulse reading. Suitable for home use.', images: ['https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?auto=format&fit=crop&w=900&q=80'], cover: 'https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?auto=format&fit=crop&w=900&q=80' },
  { serial: 1002, name: 'Pulse Oximeter', price: 1450, compareAtPrice: 1800, stock: 30, sku: 'DH-OXI-1002', brand: 'MediCare', category: 'Monitor', listingType: 'own', featured: true, active: true, seller: 'DH Medical Support', contact: '01700000000', description: 'Fingertip pulse oximeter for SpO2 and pulse rate monitoring. Fast reading with clear display.', images: ['https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?auto=format&fit=crop&w=900&q=80'], cover: 'https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?auto=format&fit=crop&w=900&q=80' },
  { serial: 1003, name: 'Portable Nebulizer Machine', price: 3200, compareAtPrice: 3800, stock: 10, sku: 'DH-NEB-1003', brand: 'Philips Style', category: 'Respiratory', listingType: 'own', featured: false, active: true, seller: 'DH Medical Support', contact: '01700000000', description: 'Compact nebulizer for asthma and respiratory care. Low-noise operation and easy-to-clean parts.', images: ['https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=900&q=80'], cover: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=900&q=80' },
  { serial: 1004, name: 'Digital Thermometer', price: 450, compareAtPrice: 600, stock: 50, sku: 'DH-TH-1004', brand: 'MediCare', category: 'Diagnostic', listingType: 'own', featured: false, active: true, seller: 'DH Medical Support', contact: '01700000000', description: 'Fast digital thermometer with fever alert. Suitable for adults and children.', images: ['https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=900&q=80'], cover: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=900&q=80' },
  { serial: 1005, name: 'Medical Stethoscope', price: 1850, compareAtPrice: 2200, stock: 20, sku: 'DH-ST-1005', brand: 'Littmann Style', category: 'Diagnostic', listingType: 'own', featured: false, active: true, seller: 'DH Medical Support', contact: '01700000000', description: 'Dual-head stethoscope for clear auscultation. Comfortable ear tips and durable tubing.', images: ['https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=80'], cover: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=80' },
  { serial: 1006, name: 'Patient Wheelchair', price: 12500, compareAtPrice: 14000, stock: 5, sku: 'DH-WC-1006', brand: 'CareMove', category: 'Mobility', listingType: 'own', featured: true, active: true, seller: 'DH Medical Support', contact: '01700000000', description: 'Foldable steel wheelchair with comfortable seat, armrests, and footrests. Easy to transport.', images: ['https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80'], cover: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80' },
];

export async function POST() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    let added = 0;
    for (const p of demos) {
      const exists = await Product.findOne({ $or: [{ sku: p.sku }, { name: p.name, listingType: 'own' }] });
      if (exists) continue;
      await Product.create(p);
      added++;
    }
    const total = await Product.countDocuments({});
    return NextResponse.json({ ok: true, added, total });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
