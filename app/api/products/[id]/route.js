import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';

export async function GET(_, { params }) {
  try {
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    await connectDB();
    const item = await Product.findById(params.id).lean();
    if (!item) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json({ item });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
