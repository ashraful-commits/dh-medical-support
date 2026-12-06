import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BloodBank, Pharmacy } from '@/lib/models';
// GET /api/seed?key=SEED_KEY inserts SAMPLE data only. Replace with verified real data.
export async function GET(req) {
  if (!process.env.SEED_KEY || new URL(req.url).searchParams.get('key') !== process.env.SEED_KEY) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  await connectDB();
  await BloodBank.deleteMany({}); await Pharmacy.deleteMany({});
  await BloodBank.insertMany([
    { name: 'Sample Blood Bank', division: 'ঢাকা', district: 'ঢাকা', area: 'ধানমন্ডি', phone: '01700000000', groups: ['A+', 'B+', 'O+'] },
    { name: 'Sample Blood Bank', division: 'খুলনা', district: 'খুলনা', area: 'সোনাডাঙ্গা', phone: '01700000001', groups: ['A+', 'AB+', 'O-'] },
  ]);
  await Pharmacy.insertMany([{ name: 'Sample Pharmacy', district: 'খুলনা', area: 'সোনাডাঙ্গা', phone: '01800000000', licenseVerified: false, medicines: ['Napa', 'Seclo'] }]);
  return NextResponse.json({ ok: true });
}
