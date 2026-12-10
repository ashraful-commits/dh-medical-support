import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BloodBank } from '@/lib/models';
import { parseBloodBankPayload } from '@/lib/blood-banks';
import { requireAdmin } from '@/lib/auth';
import { linkProviderAccount } from '@/lib/provider-accounts';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const items = await BloodBank.find({}).sort({ name: 1 }).lean();
    return NextResponse.json({ items });
  } catch (error) {
    console.error('Failed to load blood banks.', error);
    return NextResponse.json({ error: 'Unable to load blood banks.' }, { status: 500 });
  }
}

export async function POST(request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const { value, error } = parseBloodBankPayload(await request.json());
    if (error) return NextResponse.json({ error }, { status: 400 });
    await connectDB();
    const linked = await linkProviderAccount('bloodbank', value);
    if (linked.error) return NextResponse.json({ error: linked.error }, { status: 400 });
    const item = await BloodBank.create(linked.value);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (error) {
    console.error('Failed to create blood bank.', error);
    return NextResponse.json({ error: 'Unable to create blood bank.' }, { status: 500 });
  }
}
