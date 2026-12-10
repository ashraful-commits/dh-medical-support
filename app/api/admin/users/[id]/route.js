import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

export async function PATCH(req, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = await req.json();
    const patch = {};
    if (body.role && ['patient', 'caregiver', 'doctor', 'pharmacy', 'bloodbank', 'admin'].includes(body.role)) patch.role = body.role;
    if (typeof body.active === 'boolean') patch.active = body.active;
    if (body.name) patch.name = String(body.name).slice(0, 120);
    if (body.phone !== undefined) patch.phone = String(body.phone).slice(0, 40);
    await connectDB();
    // prevent admin from demoting themselves accidentally
    if (admin.id === params.id && patch.role && patch.role !== 'admin') {
      return NextResponse.json({ error: 'You cannot change your own admin role' }, { status: 400 });
    }
    const item = await User.findByIdAndUpdate(params.id, patch, { new: true, projection: { password: 0 } }).lean();
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
