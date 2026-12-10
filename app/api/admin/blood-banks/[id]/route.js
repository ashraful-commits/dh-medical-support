import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BloodBank } from '@/lib/models';
import { parseBloodBankPayload } from '@/lib/blood-banks';
import { requireAdmin } from '@/lib/auth';
import { linkProviderAccount } from '@/lib/provider-accounts';

export async function PATCH(request, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid blood bank ID' }, { status: 400 });
  try {
    const { value, error } = parseBloodBankPayload(await request.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const linked = await linkProviderAccount('bloodbank', value);
    if (linked.error) return NextResponse.json({ error: linked.error }, { status: 400 });
    const item = await BloodBank.findByIdAndUpdate(params.id, linked.value, { new: true, runValidators: true }).lean();
    if (!item) return NextResponse.json({ error: 'Blood bank not found' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    console.error('Failed to update blood bank.', error);
    return NextResponse.json({ error: 'Unable to update blood bank.' }, { status: 500 });
  }
}

export async function DELETE(_, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid blood bank ID' }, { status: 400 });
  try {
    await connectDB();
    const item = await BloodBank.findByIdAndDelete(params.id);
    if (!item) return NextResponse.json({ error: 'Blood bank not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to delete blood bank.', error);
    return NextResponse.json({ error: 'Unable to delete blood bank.' }, { status: 500 });
  }
}
