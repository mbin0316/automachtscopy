import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './styles/tokens.css';
import './styles/components.css';
import { Navbar } from './am/Navbar';
import { Footer } from './am/Footer';
import { Hero, ProofBar, WhatWeDo, Capabilities, BuildShowcase, HowItWorks, WhyFoundryOps, FAQ, CTABand } from './am/sections';
import { ServicesPage, ContactPage, ApproachPage } from './am/pages';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  React.useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 0);
    else window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

const HomePage: React.FC = () => (
  <main id="main-content">
    <Hero /><ProofBar /><WhatWeDo /><Capabilities /><BuildShowcase /><HowItWorks /><WhyFoundryOps /><FAQ /><CTABand />
  </main>
);

const App: React.FC = () => (
  <Router>
    <a href="#main-content" className="am-skip">Skip to content</a>
    <ScrollToTop />
    <Navbar />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/approach" element={<ApproachPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/products" element={<Navigate to="/services" replace />} />
      <Route path="/why" element={<Navigate to="/approach" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <Footer />
  </Router>
);

export default App;
