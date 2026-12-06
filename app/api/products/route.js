import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';
import { uploadFile } from '@/lib/cloudinary';

const MAX = 10 * 1024 * 1024;
const MAX_IMAGES = 36;

export async function GET() {
  try {
    await connectDB();
    const items = await Product.find({ active: true }).sort({ serial: 1, date: 1 }).lean();
    return NextResponse.json({ items });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req) {
  try {
    const fd = await req.formData();
    const name = (fd.get('name') || '').toString().trim();
    const price = Number(fd.get('price'));
    if (!name) return NextResponse.json({ error: 'পণ্যের নাম দিন' }, { status: 400 });
    if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: 'সঠিক দাম দিন' }, { status: 400 });

    const files = fd.getAll('images').filter((f) => f && typeof f === 'object' && f.size);
    if (files.length > MAX_IMAGES) return NextResponse.json({ error: `সর্বোচ্চ ${MAX_IMAGES}টি ছবি দেওয়া যাবে` }, { status: 400 });
    for (const f of files) if (f.size > MAX) return NextResponse.json({ error: 'প্রতিটি ছবি ১০MB এর কম হতে হবে' }, { status: 413 });

    await connectDB();

    const rawSerial = fd.get('serial');
    let serial = rawSerial ? Number(rawSerial) : 0;
    if (!Number.isFinite(serial) || serial <= 0) {
      const last = await Product.findOne().sort('-serial').lean();
      serial = (last?.serial || 0) + 1;
    }

    const dateRaw = fd.get('date');
    const date = dateRaw ? new Date(dateRaw) : new Date();

    // Upload frames in the exact order they were selected (serial order).
    const images = await Promise.all(files.map((f, idx) => uploadFile(f, 'dh-medical/equipment').then((r) => ({ idx, url: r.secure_url }))));
    const ordered = images.sort((a, b) => a.idx - b.idx).map((x) => x.url);

    const doc = await Product.create({
      serial, name, price, date,
      description: (fd.get('description') || '').toString().slice(0, 2000),
      seller: (fd.get('seller') || '').toString().slice(0, 200),
      contact: (fd.get('contact') || '').toString().slice(0, 200),
      images: ordered,
      cover: ordered[0] || '',
    });
    return NextResponse.json({ ok: true, id: doc._id, item: doc });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
