import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';

export const sign = (u) => jwt.sign({ id: u._id.toString(), role: u.role, name: u.name, email: u.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

export function getUser() {
  try { return jwt.verify(cookies().get('token')?.value, process.env.JWT_SECRET); } catch { return null; }
}

export async function requireAdmin() {
  const u = getUser();
  if (!u || u.role !== 'admin' || typeof u.id !== 'string') return null;
  await connectDB();
  const currentUser = await User.findById(u.id).select('role active').lean();
  if (!currentUser || currentUser.role !== 'admin' || currentUser.active === false) return null;
  return u;
}
