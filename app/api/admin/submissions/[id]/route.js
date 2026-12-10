import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Submission } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

export async function PATCH(req, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = await req.json();
    const patch = {};
    if (body.status) patch.status = String(body.status).slice(0, 40);
    if (body.note !== undefined) patch.note = String(body.note).slice(0, 1000);
    await connectDB();
    const item = await Submission.findByIdAndUpdate(params.id, patch, { new: true }).lean();
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(_, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    await Submission.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
