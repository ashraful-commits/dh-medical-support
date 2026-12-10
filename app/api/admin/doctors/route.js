import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Doctor } from '@/lib/models';
import { parseDoctorPayload } from '@/lib/doctors';
import { requireAdmin } from '@/lib/auth';
import { linkProviderAccount } from '@/lib/provider-accounts';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const items = await Doctor.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ items });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const { value, error } = parseDoctorPayload(await request.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const linked = await linkProviderAccount('doctor', value);
    if (linked.error) return NextResponse.json({ error: linked.error }, { status: 400 });
    const item = await Doctor.create(linked.value);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
