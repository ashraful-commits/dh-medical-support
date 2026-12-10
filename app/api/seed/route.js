import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BloodBank, Pharmacy } from '@/lib/models';

const DEMO_BLOOD_BANKS = [
  { demoKey: 'dh-demo-blood-bank-dhaka', name: 'DEMO ONLY — Sample Blood Bank (Dhaka)', division: 'DEMO DATA', district: 'DEMO DATA', area: 'DEMO AREA', address: 'Example only — not a real blood bank.', phone: '', groups: [], active: false, isDemo: true },
  { demoKey: 'dh-demo-blood-bank-khulna', name: 'DEMO ONLY — Sample Blood Bank (Khulna)', division: 'DEMO DATA', district: 'DEMO DATA', area: 'DEMO AREA', address: 'Example only — not a real blood bank.', phone: '', groups: [], active: false, isDemo: true },
];

const DEMO_PHARMACIES = [
  { demoKey: 'dh-demo-pharmacy-dhaka', name: 'DEMO ONLY — Sample Pharmacy (Dhaka)', district: 'DEMO DATA', area: 'DEMO AREA', address: 'Example only — not a real pharmacy.', phone: '', medicines: [], active: false, isDemo: true, licenseVerified: false },
];

// GET /api/seed?key=SEED_KEY adds hidden demo records without deleting real data.
export async function GET(req) {
  if (!process.env.SEED_KEY || new URL(req.url).searchParams.get('key') !== process.env.SEED_KEY) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  try {
    await connectDB();
    let added = 0;
    for (const bank of DEMO_BLOOD_BANKS) {
      const result = await BloodBank.updateOne({ demoKey: bank.demoKey }, { $setOnInsert: bank }, { upsert: true });
      added += result.upsertedCount || 0;
    }
    for (const pharmacy of DEMO_PHARMACIES) {
      const result = await Pharmacy.updateOne({ demoKey: pharmacy.demoKey }, { $setOnInsert: pharmacy }, { upsert: true });
      added += result.upsertedCount || 0;
    }
    return NextResponse.json({ ok: true, added });
  } catch (error) {
    console.error('Failed to add hidden demo directory records.', error);
    return NextResponse.json({ error: 'Unable to add demo records.' }, { status: 500 });
  }
}
