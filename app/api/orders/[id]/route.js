import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Order } from '@/lib/models';
import { getUser, requireAdmin } from '@/lib/auth';

export async function GET(_, { params }) {
  try {
    const admin = await requireAdmin();
    const user = getUser();
    await connectDB();
    const item = await Order.findById(params.id).lean();
    if (!item) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    if (!admin && (!user || item.userId !== user.id)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    return NextResponse.json({ item });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
