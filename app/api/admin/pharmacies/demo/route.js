import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Pharmacy } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

const DEMO_PHARMACIES = [
  {
    demoKey: 'dh-demo-dhaka-dhanmondi',
    name: 'DEMO ONLY — Dhanmondi Pharmacy',
    district: 'Dhaka',
    area: 'Dhanmondi',
    address: 'Demo record only — replace with a verified pharmacy address',
    phone: 'DEMO ONLY',
    latitude: 23.7461,
    longitude: 90.3742,
    medicines: ['Demo medicine A', 'Demo medicine B'],
    licenseVerified: false,
    active: false,
    isDemo: true,
  },
  {
    demoKey: 'dh-demo-khulna-sonadanga',
    name: 'DEMO ONLY — Sonadanga Pharmacy',
    district: 'Khulna',
    area: 'Sonadanga',
    address: 'Demo record only — replace with a verified pharmacy address',
    phone: 'DEMO ONLY',
    latitude: 22.8152,
    longitude: 89.5501,
    medicines: ['Demo medicine A', 'Demo medicine C'],
    licenseVerified: false,
    active: false,
    isDemo: true,
  },
  {
    demoKey: 'dh-demo-chattogram-nasirabad',
    name: 'DEMO ONLY — Nasirabad Pharmacy',
    district: 'Chattogram',
    area: 'Nasirabad',
    address: 'Demo record only — replace with a verified pharmacy address',
    phone: 'DEMO ONLY',
    latitude: 22.3649,
    longitude: 91.8144,
    medicines: ['Demo medicine B', 'Demo medicine C'],
    licenseVerified: false,
    active: false,
    isDemo: true,
  },
];

export async function POST() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    let added = 0;
    for (const pharmacy of DEMO_PHARMACIES) {
      const result = await Pharmacy.updateOne(
        { demoKey: pharmacy.demoKey },
        { $setOnInsert: pharmacy },
        { upsert: true },
      );
      added += result.upsertedCount || 0;
    }
    return NextResponse.json({ ok: true, added, total: DEMO_PHARMACIES.length });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
