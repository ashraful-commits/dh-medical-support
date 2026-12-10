import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Pharmacy, Submission } from '@/lib/models';

export async function POST(req) {
  try {
    const body = await req.json();
    const pharmacyId = String(body.pharmacyId || '').trim();
    const medicineQuery = String(body.medicine || '').trim();
    if (!mongoose.Types.ObjectId.isValid(pharmacyId) || !medicineQuery || medicineQuery.length > 120) {
      return NextResponse.json({ error: 'Choose a pharmacy and enter a valid medicine name.' }, { status: 400 });
    }

    await connectDB();
    const pharmacy = await Pharmacy.findOne({ _id: pharmacyId, active: { $ne: false } })
      .select('name medicines')
      .lean();
    if (!pharmacy) return NextResponse.json({ error: 'This pharmacy is no longer listed.' }, { status: 404 });

    const medicine = (pharmacy.medicines || []).find((listed) => (
      typeof listed === 'string' && listed.toLocaleLowerCase().includes(medicineQuery.toLocaleLowerCase())
    ));
    if (!medicine) return NextResponse.json({ error: 'This medicine is no longer listed by the pharmacy.' }, { status: 409 });

    const submission = await Submission.create({
      type: 'pharmacy-order',
      data: { pharmacyId: String(pharmacy._id), pharmacyName: pharmacy.name, medicine },
      status: 'pending',
    });
    return NextResponse.json({ ok: true, id: submission._id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Could not save the pharmacy order request.' }, { status: 500 });
  }
}
