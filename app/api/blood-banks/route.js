import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BloodBank } from '@/lib/models';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export async function GET(req) {
  try {
    const p = new URL(req.url).searchParams, q = {};
    for (const k of ['division', 'district', 'area']) if (p.get(k)) q[k] = new RegExp(esc(p.get(k)), 'i');
    if (p.get('group')) q.groups = p.get('group');
    await connectDB();
    return NextResponse.json({ items: await BloodBank.find(q).limit(30).lean() });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
