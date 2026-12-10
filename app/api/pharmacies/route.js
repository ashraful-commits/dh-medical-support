import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Pharmacy, User } from '@/lib/models';
import { demoPharmacies } from '@/lib/directory-demo';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export async function GET(req) {
  try {
    const params = new URL(req.url).searchParams;
    const area = (params.get('area') || params.get('q') || '').trim();
    const medicine = (params.get('medicine') || '').trim();
    await connectDB();
    const publicFilter = { active: { $ne: false } };
    const filters = [publicFilter];
    if (area) {
      const r = new RegExp(esc(area), 'i');
      filters.push({ $or: [{ area: r }, { district: r }, { address: r }, { name: r }] });
    }
    if (medicine) filters.push({ medicines: new RegExp(esc(medicine), 'i') });
    const filter = filters.length === 1 ? filters[0] : { $and: filters };
    let pharmacyQuery = Pharmacy.find(filter)
      .select('name district area address phone licenseVerified medicines latitude longitude imageUrl ownerUserId')
      .sort({ name: 1 });
    if (params.get('all') !== '1') pharmacyQuery = pharmacyQuery.limit(100);
    const [items, totalActive] = await Promise.all([
      pharmacyQuery.lean(),
      Pharmacy.countDocuments(publicFilter),
    ]);
    if (!items.length && totalActive === 0 && params.get('all') === '1'
      && !area && !medicine && process.env.NODE_ENV === 'development') {
      return NextResponse.json({ items: demoPharmacies, totalActive, demoOnly: true });
    }
    const ownerIds = items.map((item) => item.ownerUserId).filter(Boolean);
    const activeOwners = await User.find({ _id: { $in: ownerIds }, role: 'pharmacy', active: { $ne: false } }).select('_id').lean();
    const ownerSet = new Set(activeOwners.map((owner) => String(owner._id)));
    const publicItems = items.map(({ ownerUserId, ...item }) => ({
      ...item,
      chatAvailable: Boolean(item.licenseVerified && ownerUserId && ownerSet.has(String(ownerUserId))),
    }));
    return NextResponse.json({ items: publicItems, totalActive });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
