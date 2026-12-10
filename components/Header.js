'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AuthModal from './AuthModal';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';

const links = [
  ['nav.home', '/'],
  ['nav.shop', '/shop'],
  ['nav.report', '/report'],
  ['nav.doctor', '/doctor'],
  ['nav.pharmacy', '/pharmacy'],
  ['nav.blood', '/blood-bank'],
  ['nav.contact', '/contact'],
];

export default function Header() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();
  const { count } = useCart();
  const { t, lang, toggle } = useI18n();

  useEffect(() => { fetch('/api/auth').then(r => r.json()).then(d => setUser(d.user)).catch(() => {}); }, []);
  useEffect(() => { setMenu(false); }, [pathname]);
  useEffect(() => {
    const openAuth = () => setOpen(true);
    window.addEventListener('dh:open-auth', openAuth);
    return () => window.removeEventListener('dh:open-auth', openAuth);
  }, []);

  const logout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    setUser(null);
    window.dispatchEvent(new Event('dh:auth-changed'));
    if (pathname.startsWith('/admin')) window.location.href = '/';
  };

  return (<>
    <header className="hdr hdr-store">
      <div className="hdr-in hdr-in-store">
        <Link href="/" className="logo" onClick={() => setMenu(false)} aria-label="DH Medical Support home">
          <span className="logo-mark" aria-hidden="true">
            <img src="/logo1.jpg" alt="" />
          </span>
          <span className="logo-text">
            <span className="logo-primary">DH <b>MEDICAL</b></span>
            <span className="logo-support">SUPPORT</span>
          </span>
        </Link>

        <nav id="main-nav" className={`nav ${menu ? 'open' : ''}`} aria-label="Main menu">
          {links.map(([k, h]) => (
            <Link key={k} href={h} className={pathname === h ? 'active' : ''} onClick={() => setMenu(false)}><span>{t(k)}</span></Link>
          ))}
          {user && user.role !== 'admin' && <Link href="/chat" className={pathname.startsWith('/chat') ? 'active' : ''} onClick={() => setMenu(false)}><span>{t('nav.chats')}</span></Link>}
          {user?.role === 'admin' && <Link href="/admin" className={pathname.startsWith('/admin') ? 'active' : ''} onClick={() => setMenu(false)}><span>{t('nav.admin')}</span></Link>}
        </nav>

        <div className="hdr-right">
          <button className="hdr-lang-switch" onClick={toggle} aria-label={lang === 'bn' ? 'Switch to English' : 'Switch to Bangla'} role="switch" aria-checked={lang === 'en'}>
            <span className="hdr-lang-track">
              <span className="hdr-lang-thumb" />
            </span>
          </button>
          <Link href="/checkout" className="hdr-icon-btn" aria-label="Cart">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 8V6a6 6 0 1 1 12 0v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M3.5 8h17l-1 13H4.5l-1-13Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>
            {count > 0 && <span className="hdr-badge">{count}</span>}
          </Link>
          {user
            ? <button className="btn sm hdr-auth" onClick={logout}>{user.name || t('nav.logout')}</button>
            : <button className="btn sm hdr-auth" onClick={() => { setMenu(false); setOpen(true); }}>{t('nav.login')}</button>}
          <button className={`hdr-burger ${menu ? 'open' : ''}`} aria-label="Menu" aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu((v) => !v)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
    {open && <AuthModal onClose={() => setOpen(false)} onDone={(u) => { setUser(u); setOpen(false); window.dispatchEvent(new Event('dh:auth-changed')); }} />}
  </>);
}
