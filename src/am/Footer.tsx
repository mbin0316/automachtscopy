import React from 'react';
import { Link } from 'react-router-dom';
import { Brand } from './Brand';

export const Footer: React.FC = () => (
  <footer className="am-footer">
    <div className="am-footer__inner">
      <div className="am-footer__brand">
        <Brand inverse />
        <p className="am-footer__tag">Custom software development and digital solutions for teams ready to work smarter, serve better, and grow with confidence.</p>
        <span className="am-footer__location">Kuala Lumpur, Malaysia · Working globally</span>
      </div>
      <div className="am-footer__cols">
        <div className="am-footer__col"><h5>Services</h5><Link to="/services">Web applications</Link><Link to="/services">Business systems</Link><Link to="/services">Mobile products</Link><Link to="/services">AI & automation</Link></div>
        <div className="am-footer__col"><h5>Company</h5><Link to="/approach">Our approach</Link><Link to="/#process">Process</Link><Link to="/contact">Contact</Link></div>
        <div className="am-footer__col"><h5>Start here</h5><Link to="/contact">Discuss a project</Link><a href="mailto:hello@foundryops.co">hello@foundryops.co</a></div>
      </div>
    </div>
    <div className="am-footer__base"><span>© {new Date().getFullYear()} FoundryOps. Software, forged for the work ahead.</span><span className="am-footer__base-links"><a href="/#">Privacy</a><a href="/#">Terms</a></span></div>
  </footer>
);
