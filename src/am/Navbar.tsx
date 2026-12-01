import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Icon } from './Icon';
import { Button } from './primitives';
import { Brand } from './Brand';

const LINKS: [string, string][] = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/approach', 'Approach'],
  ['/works', 'Our Works'],
  ['/blog', 'Blog'],
  ['/contact', 'Contact'],
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const lightPage = pathname === '/contact' || pathname === '/blog' || pathname.startsWith('/blog/');
  const solid = scrolled || open || lightPage;
  const go = (to: string) => { navigate(to); setOpen(false); };
  const isActive = (to: string) => pathname === to || (to !== '/' && pathname.startsWith(`${to}/`));

  return (
    <header className={`am-nav ${pathname === '/' ? 'on-home' : ''} ${solid ? 'is-scrolled' : ''}`}>
      <div className="am-nav__inner">
        <Link className="am-nav__brand" to="/" aria-label="FoundryOps home">
          <Brand inverse={!solid} />
        </Link>
        <nav className="am-nav__links" aria-label="Primary navigation">
          {LINKS.map(([to, label]) => (
            <button key={to} className={`am-nav__link ${isActive(to) ? 'is-active' : ''}`} aria-current={isActive(to) ? 'page' : undefined} onClick={() => go(to)}>{label}</button>
          ))}
        </nav>
        <div className="am-nav__cta"><Button variant="primary" iconEnd="arrow-up-right" to="/contact">Get in touch</Button></div>
        <button className="am-nav__burger" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-navigation">
          <Icon name={open ? 'x' : 'menu'} size={24} stroke={2.2} />
        </button>
      </div>
      {open && (
        <nav id="mobile-navigation" className="am-nav__mobile" aria-label="Mobile navigation">
          {LINKS.map(([to, label]) => (
            <button key={to} className={`am-nav__mlink ${isActive(to) ? 'is-active' : ''}`} aria-current={isActive(to) ? 'page' : undefined} onClick={() => go(to)}>{label}</button>
          ))}
          <Button variant="primary" iconEnd="arrow-up-right" to="/contact">Get in touch</Button>
        </nav>
      )}
    </header>
  );
};
