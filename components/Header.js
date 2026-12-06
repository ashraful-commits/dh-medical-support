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
  const [user, setUser] = useState(null), [open, setOpen] = useState(false), [menu, setMenu] = useState(false);
  const pathname = usePathname();
  useEffect(() => { fetch('/api/auth').then(r => r.json()).then(d => setUser(d.user)).catch(() => {}); }, []);
  useEffect(() => { setMenu(false); }, [pathname]);
  const logout = async () => { await fetch('/api/auth', { method: 'DELETE' }); setUser(null); };
  return (<>
    <header className="hdr"><div className="hdr-in">
      <Link href="/" className="logo" onClick={() => setMenu(false)}>DH <b>MEDICAL</b> SUPPORT</Link>
      <nav id="main-nav" className={`nav ${menu ? 'open' : ''}`} aria-label="প্রধান মেনু">
        {links.map(([t, h]) => (
          <Link key={h} href={h} className={pathname === h ? 'active' : ''} onClick={() => setMenu(false)}>{t}</Link>))}
      </nav>
      <div className="hdr-right">
        {user ? <button className="btn sm" onClick={logout}>{user.name || 'প্রোফাইল'} · লগআউট</button>
              : <button className="btn sm" onClick={() => { setMenu(false); setOpen(true); }}>লগইন / রেজিস্টার</button>}
        <button className={`hdr-burger ${menu ? 'open' : ''}`} aria-label="মেনু" aria-expanded={menu} aria-controls="main-nav"
          onClick={() => setMenu((v) => !v)}><span /><span /><span /></button>
      </div>
    </div></header>
    {open && <AuthModal onClose={() => setOpen(false)} onDone={(u) => { setUser(u); setOpen(false); }} />}
  </>);
}
