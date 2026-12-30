'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from './CartContext';

const links = [['/', 'Home'], ['/services', 'Services'], ['/clothes', 'Clothes'], ['/cart', 'Cart'], ['/contact', 'Contact']];

export default function Navbar() {
  const path = usePathname();
  const { count } = useCart();
  const [theme, setTheme] = useState('light');
  const [open, setOpen] = useState(false);

  useEffect(() => { setTheme(document.documentElement.dataset.theme || 'light'); }, []);
  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  };

  return (
    <header className="nav">
      <Link href="/" className="logo">Haroon<b>.</b></Link>
      <nav className={open ? 'links open' : 'links'}>
        {links.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} className={path === href ? 'active' : ''}>
            {label}{href === '/cart' && count > 0 && <span className="badge">{count}</span>}
          </Link>
        ))}
      </nav>
      <div className="nav-actions">
        <button className="icon-btn" onClick={toggle} aria-label="Switch black and white mode" title="Switch black / white mode">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
    </header>
  );
}
