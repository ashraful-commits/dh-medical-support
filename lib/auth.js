import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export const sign = (u) => jwt.sign({ id: u._id.toString(), role: u.role, name: u.name, email: u.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

export function getUser() {
  try { return jwt.verify(cookies().get('token')?.value, process.env.JWT_SECRET); } catch { return null; }
}

export function requireAdmin() {
  const u = getUser();
  if (!u || u.role !== 'admin') return null;
  return u;
}
