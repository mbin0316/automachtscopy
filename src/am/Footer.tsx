import React from 'react';
import { Link, useLocation } from 'react-router';
import { Brand } from './Brand';

export const Footer: React.FC = () => {
  const { pathname } = useLocation();
  if (pathname === '/blog' || pathname.startsWith('/blog/')) return (
    <footer className="fo-journal-footer">
      <div className="fo-journal-footer__inner">
        <Link to="/" aria-label="FoundryOps home"><Brand /></Link>
        <nav aria-label="Footer navigation"><Link to="/">Home</Link><Link to="/services">Services</Link><Link to="/works">Our Works</Link><Link to="/blog">Blog</Link><Link to="/contact">Contact</Link></nav>
        <a href="mailto:foundryops@protonmail.com" aria-label="Email FoundryOps">Get in touch ↗</a>
      </div>
      <p>© {new Date().getFullYear()} FoundryOps. Software, forged for the work ahead.</p>
    </footer>
  );
  return (
  <footer className="am-footer">
    <div className="am-footer__inner">
      <div className="am-footer__brand">
        <Brand inverse />
        <p className="am-footer__tag">Custom software development and digital solutions for teams ready to work smarter, serve better, and grow with confidence.</p>
        <span className="am-footer__location">Kuala Lumpur, Malaysia · Working globally</span>
      </div>
      <div className="am-footer__cols">
        <div className="am-footer__col"><h5>Services</h5><Link to="/services">Web applications</Link><Link to="/services">Business systems</Link><Link to="/services">Mobile products</Link><Link to="/services">API &amp; Integration</Link><Link to="/services">AI &amp; automation</Link><Link to="/services">Modernisation &amp; Support</Link></div>
        <div className="am-footer__col"><h5>Company</h5><Link to="/approach">Our approach</Link><Link to="/works">Our works</Link><Link to="/blog">Blog</Link><Link to="/contact">Contact</Link></div>
        <div className="am-footer__col"><h5>Start here</h5><Link to="/contact">Discuss a project</Link><a href="mailto:foundryops@protonmail.com">foundryops@protonmail.com</a></div>
      </div>
    </div>
    <div className="am-footer__base"><span>© {new Date().getFullYear()} FoundryOps. Software, forged for the work ahead.</span><span className="am-footer__base-links"><a href="/#">Privacy</a><a href="/#">Terms</a></span></div>
  </footer>
  );
};
