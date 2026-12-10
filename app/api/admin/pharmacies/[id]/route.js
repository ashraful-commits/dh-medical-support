import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Pharmacy } from '@/lib/models';
import { parsePharmacyPayload } from '@/lib/pharmacy';
import { requireAdmin } from '@/lib/auth';
import { linkProviderAccount } from '@/lib/provider-accounts';

export async function PATCH(req, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid pharmacy ID' }, { status: 400 });
  try {
    const { value, error } = parsePharmacyPayload(await req.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const linked = await linkProviderAccount('pharmacy', value);
    if (linked.error) return NextResponse.json({ error: linked.error }, { status: 400 });
    const item = await Pharmacy.findByIdAndUpdate(params.id, linked.value, { new: true, runValidators: true }).lean();
    if (!item) return NextResponse.json({ error: 'Pharmacy not found' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid pharmacy ID' }, { status: 400 });
  try {
    await connectDB();
    const item = await Pharmacy.findByIdAndDelete(params.id);
    if (!item) return NextResponse.json({ error: 'Pharmacy not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
