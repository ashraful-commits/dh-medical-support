'use client';
import { useEffect, useState } from 'react';
import AuthModal from './AuthModal';
const links = [['হোম', '#home'], ['রিপোর্ট', '#report'], ['ইন্স্যুরেন্স', '#insurance'], ['মেডিকেল শপ', '#shop']];
export default function Header() {
  const [user, setUser] = useState(null), [open, setOpen] = useState(false);
  useEffect(() => { fetch('/api/auth').then(r => r.json()).then(d => setUser(d.user)).catch(() => {}); }, []);
  const logout = async () => { await fetch('/api/auth', { method: 'DELETE' }); setUser(null); };
  return (<>
    <header className="hdr"><div className="hdr-in">
      <a href="#home" className="logo">DH <b>MEDICAL</b> SUPPORT</a>
      <nav className="nav">{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
      {user ? <button className="btn sm" onClick={logout}>{user.name || 'প্রোফাইল'} · লগআউট</button>
            : <button className="btn sm" onClick={() => setOpen(true)}>লগইন / রেজিস্টার</button>}
    </div></header>
    {open && <AuthModal onClose={() => setOpen(false)} onDone={(u) => { setUser(u); setOpen(false); }} />}
  </>);
}
