import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';
import { uploadFile } from '@/lib/cloudinary';

export async function PATCH(req, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const ct = req.headers.get('content-type') || '';
    let patch = {};
    if (ct.includes('multipart/form-data')) {
      const fd = await req.formData();
      const fields = ['name','description','seller','contact','category','listingType','sku','brand'];
      for (const k of fields) { const v = fd.get(k); if (v !== null) patch[k] = String(v).slice(0, 4000); }
      if (fd.get('price') !== null) patch.price = Number(fd.get('price'));
      if (fd.get('stock') !== null) patch.stock = Number(fd.get('stock'));
      if (fd.get('compareAtPrice') !== null) patch.compareAtPrice = Number(fd.get('compareAtPrice'));
      if (fd.get('serial') !== null) patch.serial = Number(fd.get('serial'));
      if (fd.get('active') !== null) patch.active = fd.get('active') === 'true';
      if (fd.get('featured') !== null) patch.featured = fd.get('featured') === 'true';
      const files = fd.getAll('images').filter((f) => f && typeof f === 'object' && f.size);
      if (files.length) {
        const images = await Promise.all(files.map((f, idx) => uploadFile(f, 'dh-medical/equipment').then((r) => ({ idx, url: r.secure_url }))));
        const ordered = images.sort((a, b) => a.idx - b.idx).map((x) => x.url);
        patch.images = ordered; patch.cover = ordered[0] || '';
      }
    } else {
      const body = await req.json();
      const allowed = ['name','price','compareAtPrice','stock','sku','brand','description','seller','contact','category','listingType','images','cover','featured','active','serial'];
      for (const k of allowed) if (k in body) patch[k] = body[k];
    }
    const item = await Product.findByIdAndUpdate(params.id, patch, { new: true }).lean();
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true, item });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(_, { params }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    await Product.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
