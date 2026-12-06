import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { sign, getUser } from '@/lib/auth';

export async function GET() { return NextResponse.json({ user: getUser() }); }

export async function POST(req) {
  try {
    const { action, name, email, password } = await req.json();
    if (!email || !password || password.length < 6) return NextResponse.json({ error: 'ইমেইল ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন' }, { status: 400 });
    await connectDB();
    let user;
    if (action === 'register') {
      if (await User.findOne({ email })) return NextResponse.json({ error: 'এই ইমেইল আগে থেকেই আছে' }, { status: 409 });
      user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    } else {
      user = await User.findOne({ email });
      if (!user || !(await bcrypt.compare(password, user.password))) return NextResponse.json({ error: 'ইমেইল বা পাসওয়ার্ড ভুল' }, { status: 401 });
    }
    const res = NextResponse.json({ user: { name: user.name, email: user.email } });
    res.cookies.set('token', sign(user), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 604800, path: '/' });
    return res;
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
export async function DELETE() { const r = NextResponse.json({ ok: true }); r.cookies.delete('token'); return r; }
