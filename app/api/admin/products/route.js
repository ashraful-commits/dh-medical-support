import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const items = await Product.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ items });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
