import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Doctor, User } from '@/lib/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const items = await Doctor.find({ active: true, verified: true })
      .select('name specialty qualifications bmdcNumber experienceYears district address phone languages bio photoUrl ownerUserId')
      .sort({ specialty: 1, name: 1 })
      .lean();
    const ownerIds = items.map((item) => item.ownerUserId).filter(Boolean);
    const activeOwners = await User.find({ _id: { $in: ownerIds }, role: 'doctor', active: { $ne: false } }).select('_id').lean();
    const ownerSet = new Set(activeOwners.map((owner) => String(owner._id)));
    const publicItems = items.map(({ ownerUserId, ...item }) => ({
      ...item,
      chatAvailable: Boolean(ownerUserId && ownerSet.has(String(ownerUserId))),
    }));
    return NextResponse.json({ items: publicItems });
  } catch (error) {
    console.error('Failed to load public doctor profiles.', error);
    return NextResponse.json({ error: 'Unable to load doctor profiles.' }, { status: 500 });
  }
}
