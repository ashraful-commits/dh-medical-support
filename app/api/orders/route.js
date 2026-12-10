import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Order, Product } from '@/lib/models';
import { getUser, requireAdmin } from '@/lib/auth';

function orderNo() {
  const d = new Date();
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `DH-${ymd}-${rnd}`;
}

export async function GET(req) {
  try {
    const admin = await requireAdmin();
    const user = getUser();
    if (!admin && !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const sp = req.nextUrl?.searchParams;
    const mine = sp?.get('mine') === '1';
    const filter = (admin && !mine) ? {} : { userId: user.id };
    const items = await Order.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    return NextResponse.json({ items });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { customer, items, paymentMethod } = body || {};
    if (!customer?.name || !customer?.phone || !customer?.address) {
      return NextResponse.json({ error: 'Name, phone and address are required' }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }
    await connectDB();

    const ids = items.map((i) => i.productId).filter(Boolean);
    const products = await Product.find({ _id: { $in: ids }, active: true }).lean();
    const map = new Map(products.map((p) => [p._id.toString(), p]));
    const clean = [];
    for (const it of items) {
      const p = map.get(String(it.productId));
      if (!p) return NextResponse.json({ error: `Product unavailable: ${it.name || it.productId}` }, { status: 400 });
      const qty = Math.max(1, Math.min(99, Number(it.qty) || 1));
      if (typeof p.stock === 'number' && p.stock > 0 && qty > p.stock) {
        return NextResponse.json({ error: `Insufficient stock for ${p.name}` }, { status: 400 });
      }
      clean.push({ productId: p._id.toString(), name: p.name, price: Number(p.price) || 0, qty, cover: p.cover || '' });
    }

    const subtotal = clean.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = subtotal >= 5000 || subtotal === 0 ? 0 : 120;
    const total = subtotal + shipping;
    const user = getUser();

    // reserve stock where tracked
    for (const it of clean) {
      const p = map.get(it.productId);
      if (typeof p.stock === 'number' && p.stock > 0) {
        await Product.updateOne({ _id: p._id, stock: { $gte: it.qty } }, { $inc: { stock: -it.qty } });
      }
    }

    let doc;
    for (let i = 0; i < 4; i++) {
      try {
        doc = await Order.create({
          orderNo: orderNo(),
          customer: {
            name: String(customer.name).slice(0, 120),
            phone: String(customer.phone).slice(0, 40),
            email: String(customer.email || '').slice(0, 120),
            address: String(customer.address).slice(0, 500),
            city: String(customer.city || '').slice(0, 120),
            note: String(customer.note || '').slice(0, 500),
          },
          items: clean, subtotal, shipping, total,
          paymentMethod: ['cod', 'bkash', 'nagad', 'bank'].includes(paymentMethod) ? paymentMethod : 'cod',
          userId: user?.id || '',
        });
        break;
      } catch (err) {
        if (err?.code === 11000) continue;
        throw err;
      }
    }
    return NextResponse.json({ ok: true, order: { id: doc._id, orderNo: doc.orderNo, total: doc.total, status: doc.status } });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
