'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AuthModal from './AuthModal';
const links = [
  ['হোম', '/'],
  ['রিপোর্ট', '/report'],
  ['ডাক্তার', '/doctor'],
  ['ইন্স্যুরেন্স', '/insurance'],
  ['ফার্মেসি', '/pharmacy'],
  ['ইকুইপমেন্ট', '/equipment'],
  ['মেডিকেল শপ', '/shop'],
];
export default function Header() {
  const [user, setUser] = useState(null), [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => { fetch('/api/auth').then(r => r.json()).then(d => setUser(d.user)).catch(() => {}); }, []);
  const logout = async () => { await fetch('/api/auth', { method: 'DELETE' }); setUser(null); };
  return (<>
    <header className="hdr"><div className="hdr-in">
      <Link href="/" className="logo">DH <b>MEDICAL</b> SUPPORT</Link>
      <nav className="nav">{links.map(([t, h]) => (
        <Link key={h} href={h} className={pathname === h ? 'active' : ''}>{t}</Link>))}</nav>
      {user ? <button className="btn sm" onClick={logout}>{user.name || 'প্রোফাইল'} · লগআউট</button>
            : <button className="btn sm" onClick={() => setOpen(true)}>লগইন / রেজিস্টার</button>}
    </div></header>
    {open && <AuthModal onClose={() => setOpen(false)} onDone={(u) => { setUser(u); setOpen(false); }} />}
  </>);
}
