import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { sign, getUser } from '@/lib/auth';

export async function GET() { return NextResponse.json({ user: getUser() }); }

export async function POST(req) {
  try {
    const { action, name, email, password } = await req.json();
    if (!email || !password || password.length < 6) return NextResponse.json({ error: 'Email and password (min 6 chars) required' }, { status: 400 });
    await connectDB();
    let user;
    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const adminPass = process.env.ADMIN_PASSWORD;

    if (action === 'register') {
      if (await User.findOne({ email: email.toLowerCase() })) return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
      const role = (adminEmail && adminPass && email.toLowerCase() === adminEmail && password === adminPass) ? 'admin' : 'patient';
      user = await User.create({ name, email: email.toLowerCase(), password: await bcrypt.hash(password, 10), role });
    } else {
      // Bootstrap admin on login if env creds match and no admin exists for that email
      if (adminEmail && adminPass && email.toLowerCase() === adminEmail && password === adminPass) {
        user = await User.findOne({ email: adminEmail });
        if (!user) user = await User.create({ name: name || 'Admin', email: adminEmail, password: await bcrypt.hash(password, 10), role: 'admin' });
        else if (user.role !== 'admin') { user.role = 'admin'; await user.save(); }
      } else {
        user = await User.findOne({ email: email.toLowerCase() });
      }
      if (!user || !(await bcrypt.compare(password, user.password))) return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
      if (user.active === false) return NextResponse.json({ error: 'Account is disabled. Contact support.' }, { status: 403 });
    }
    const res = NextResponse.json({ user: { name: user.name, email: user.email, role: user.role } });
    res.cookies.set('token', sign(user), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 604800, path: '/' });
    return res;
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
export async function DELETE() { const r = NextResponse.json({ ok: true }); r.cookies.delete('token'); return r; }
