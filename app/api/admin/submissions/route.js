import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Submission } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

export async function GET(req) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const sp = req.nextUrl?.searchParams;
    const type = sp?.get('type');
    const status = sp?.get('status');
    const q = {};
    if (type && type !== 'all') q.type = type;
    if (status && status !== 'all') q.status = status;
    const items = await Submission.find(q).sort({ createdAt: -1 }).limit(500).lean();
    return NextResponse.json({ items });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
