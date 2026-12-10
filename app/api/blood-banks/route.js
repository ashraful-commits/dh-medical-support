import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BloodBank, User } from '@/lib/models';
import { demoBloodBanks } from '@/lib/directory-demo';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export async function GET(req) {
  try {
    const p = new URL(req.url).searchParams, q = { active: { $ne: false } };
    for (const k of ['division', 'district', 'area']) if (p.get(k)) q[k] = new RegExp(esc(p.get(k)), 'i');
    if (p.get('group')) q.groups = p.get('group');
    await connectDB();
    let query = BloodBank.find(q)
      .select('name division district area address phone groups active latitude longitude imageUrl ownerUserId')
      .sort({ name: 1 });
    if (p.get('all') !== '1') query = query.limit(30);
    const [items, totalActive] = await Promise.all([
      query.lean(),
      BloodBank.countDocuments({ active: { $ne: false } }),
    ]);
    const hasFilters = ['division', 'district', 'area', 'group'].some((key) => p.has(key));
    if (!items.length && totalActive === 0 && p.get('all') === '1'
      && !hasFilters && process.env.NODE_ENV === 'development') {
      return NextResponse.json({ items: demoBloodBanks, demoOnly: true, totalActive });
    }
    const ownerIds = items.map((item) => item.ownerUserId).filter(Boolean);
    const activeOwners = await User.find({ _id: { $in: ownerIds }, role: 'bloodbank', active: { $ne: false } }).select('_id').lean();
    const ownerSet = new Set(activeOwners.map((owner) => String(owner._id)));
    const publicItems = items.map(({ ownerUserId, ...item }) => ({
      ...item,
      chatAvailable: Boolean(ownerUserId && ownerSet.has(String(ownerUserId))),
    }));
    return NextResponse.json({ items: publicItems, totalActive });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
