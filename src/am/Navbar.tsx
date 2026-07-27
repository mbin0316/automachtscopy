import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './Icon';
import { Button } from './primitives';
import { Brand } from './Brand';

const LINKS: [string, string][] = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/approach', 'Approach'],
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

  const solid = scrolled || open || pathname === '/contact';
  const go = (to: string) => { navigate(to); setOpen(false); };

  return (
    <header className={`am-nav ${solid ? 'is-scrolled' : ''}`}>
      <div className="am-nav__inner">
        <Link className="am-nav__brand" to="/" aria-label="FoundryOps home">
          <Brand inverse={!solid} />
        </Link>
        <nav className="am-nav__links" aria-label="Primary navigation">
          {LINKS.map(([to, label]) => (
            <button key={to} className={`am-nav__link ${pathname === to ? 'is-active' : ''}`} onClick={() => go(to)}>{label}</button>
          ))}
        </nav>
        <div className="am-nav__cta"><Button variant="primary" iconEnd="arrow-right" to="/contact">Start a project</Button></div>
        <button className="am-nav__burger" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          <Icon name={open ? 'x' : 'menu'} size={24} stroke={2.2} />
        </button>
      </div>
      {open && (
        <div className="am-nav__mobile">
          {LINKS.map(([to, label]) => (
            <button key={to} className={`am-nav__mlink ${pathname === to ? 'is-active' : ''}`} onClick={() => go(to)}>{label}</button>
          ))}
          <Button variant="primary" iconEnd="arrow-right" to="/contact">Start a project</Button>
        </div>
      )}
    </header>
  );
};
