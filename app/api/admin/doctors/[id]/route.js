import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Doctor } from '@/lib/models';
import { parseDoctorPayload } from '@/lib/doctors';
import { requireAdmin } from '@/lib/auth';
import { linkProviderAccount } from '@/lib/provider-accounts';

export async function PATCH(request, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid doctor ID' }, { status: 400 });
  try {
    const { value, error } = parseDoctorPayload(await request.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const linked = await linkProviderAccount('doctor', value);
    if (linked.error) return NextResponse.json({ error: linked.error }, { status: 400 });
    const item = await Doctor.findByIdAndUpdate(params.id, linked.value, { new: true, runValidators: true }).lean();
    if (!item) return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(_, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: 'Invalid doctor ID' }, { status: 400 });
  try {
    await connectDB();
    const item = await Doctor.findByIdAndDelete(params.id);
    if (!item) return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
