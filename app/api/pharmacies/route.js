import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Pharmacy } from '@/lib/models';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export async function GET(req) {
  try {
    const t = new URL(req.url).searchParams.get('q')?.trim();
    await connectDB();
    const r = t ? new RegExp(esc(t), 'i') : null;
    const q = r ? { $or: [{ medicines: r }, { area: r }, { district: r }, { name: r }] } : {};
    return NextResponse.json({ items: await Pharmacy.find(q).limit(30).lean() });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
