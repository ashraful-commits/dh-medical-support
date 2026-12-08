'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Icon = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const links = [
  ['Dashboard', '/admin', 'M3 3h8v8H3V3Zm10 0h8v5h-8V3ZM3 14h8v7H3v-7Zm10 3h8v4h-8v-4Z'],
  ['Orders', '/admin/orders', 'M7 3h7l5 5v13H7V3Zm7 0v5h5M9 13h6M9 17h5'],
  ['Products', '/admin/products', 'M12 3 4 7.5 12 12l8-4.5L12 3Zm-8 4.5V17l8 4 8-4V7.5M12 12v9'],
  ['Users', '/admin/users', 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75'],
  ['Submissions', '/admin/submissions', 'M9 12h6M9 16h6M7 3h7l5 5v13H7zM14 3v5h5'],
  ['View Store', '/shop', 'M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5'],
];

export default function AdminShell({ title, subtitle = '', children, action = null }) {
  const pathname = usePathname();
  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="admin-brand-wrap">
          <div className="admin-brand-mark" aria-hidden>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3v18M5 7c2-2 4-3 7-3s5 1 7 3M5 17c2 2 4 3 7 3s5-1 7-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </div>
          <div>
            <div className="admin-brand">DH <b>Admin</b></div>
            <p className="admin-brand-sub">Medical Store Console</p>
          </div>
        </div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map(([t, h, d]) => {
            const active = h === '/admin' ? pathname === h : pathname === h || pathname.startsWith(h + '/');
            return (
              <Link key={h} href={h} className={active ? 'active' : ''}>
                <span className="admin-nav-icon"><Icon d={d} /></span>
                <span>{t}</span>
              </Link>
            );
          })}
        </nav>
        <div className="admin-side-foot">
          <div className="admin-side-foot-title">Operations</div>
          <p className="note">Manage orders, inventory, customers, and storefront content from one workspace.</p>
        </div>
      </aside>
      <section className="admin-main">
        <div className="admin-top">
          <div>
            <p className="admin-kicker">DH Medical Support</p>
            <h1>{title}</h1>
            {subtitle && <p className="note admin-sub">{subtitle}</p>}
          </div>
          {action ? <div className="admin-top-action">{action}</div> : <div className="admin-top-meta"><span className="admin-live-dot" aria-hidden />Live dashboard</div>}
        </div>
        {children}
      </section>
    </div>
  );
}
