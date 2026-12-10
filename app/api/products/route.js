import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';
import { uploadFile } from '@/lib/cloudinary';
import { requireAdmin } from '@/lib/auth';

const MAX = 10 * 1024 * 1024;
const MAX_IMAGES = 36;

export async function GET(req) {
  try {
    await connectDB();
    const sp = req.nextUrl?.searchParams;
    const type = sp?.get('type');
    const q = sp?.get('q');
    const category = sp?.get('category');
    const featured = sp?.get('featured');
    const all = sp?.get('all');
    const filter = {};
    if (all !== '1') filter.active = true;
    if (type === 'own') filter.$or = [{ listingType: 'own' }, { listingType: { $exists: false } }];
    else if (type === 'marketplace') filter.listingType = 'marketplace';
    if (category) filter.category = category;
    if (featured === '1') filter.featured = true;
    if (q) filter.name = { $regex: q, $options: 'i' };
    const items = await Product.find(filter).sort({ createdAt: -1, serial: 1 }).lean();
    return NextResponse.json({ items });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req) {
  try {
    const fd = await req.formData();
    const listingType = fd.get('listingType') === 'marketplace' ? 'marketplace' : 'own';
    if (listingType === 'own' && !(await requireAdmin())) {
      return NextResponse.json({ error: 'Admin login required' }, { status: 403 });
    }
    const name = (fd.get('name') || '').toString().trim();
    const price = Number(fd.get('price'));
    if (!name) return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: 'Valid price is required' }, { status: 400 });

    const files = fd.getAll('images').filter((f) => f && typeof f === 'object' && f.size);
    if (files.length > MAX_IMAGES) return NextResponse.json({ error: `Max ${MAX_IMAGES} images allowed` }, { status: 400 });
    for (const f of files) if (f.size > MAX) return NextResponse.json({ error: 'Each image must be under 10MB' }, { status: 413 });

    await connectDB();

    const rawSerial = fd.get('serial');
    let serial = rawSerial ? Number(rawSerial) : 0;
    if (!Number.isFinite(serial) || serial <= 0) {
      const last = await Product.findOne().sort('-serial').lean();
      serial = (last?.serial || 0) + 1;
    }

    const dateRaw = fd.get('date');
    const date = dateRaw ? new Date(dateRaw) : new Date();
    const images = await Promise.all(files.map((f, idx) => uploadFile(f, 'dh-medical/equipment').then((r) => ({ idx, url: r.secure_url }))));
    const ordered = images.sort((a, b) => a.idx - b.idx).map((x) => x.url);
    const stockRaw = Number(fd.get('stock'));
    const compareAtRaw = Number(fd.get('compareAtPrice'));
    const doc = await Product.create({
      serial, name, price, date,
      stock: Number.isFinite(stockRaw) ? stockRaw : 0,
      compareAtPrice: Number.isFinite(compareAtRaw) ? compareAtRaw : 0,
      sku: (fd.get('sku') || '').toString().slice(0, 100),
      brand: (fd.get('brand') || '').toString().slice(0, 100),
      category: (fd.get('category') || 'equipment').toString().slice(0, 100),
      description: (fd.get('description') || '').toString().slice(0, 4000),
      seller: (fd.get('seller') || '').toString().slice(0, 200),
      contact: (fd.get('contact') || '').toString().slice(0, 200),
      listingType,
      featured: fd.get('featured') === 'true',
      active: fd.get('active') !== 'false',
      images: ordered,
      cover: ordered[0] || '',
    });
    return NextResponse.json({ ok: true, id: doc._id, item: doc });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
