import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Pharmacy } from '@/lib/models';
import { parsePharmacyPayload } from '@/lib/pharmacy';
import { requireAdmin } from '@/lib/auth';
import { linkProviderAccount } from '@/lib/provider-accounts';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const items = await Pharmacy.find({}).sort({ name: 1 }).lean();
    return NextResponse.json({ items });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const { value, error } = parsePharmacyPayload(await req.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const linked = await linkProviderAccount('pharmacy', value);
    if (linked.error) return NextResponse.json({ error: linked.error }, { status: 400 });
    const item = await Pharmacy.create(linked.value);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
