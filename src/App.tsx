import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router';
import './styles/tokens.css';
import './styles/components.css';
import './styles/blog.css';
import { Navbar } from './am/Navbar';
import { Footer } from './am/Footer';
import { Hero, ProofBar, WhatWeDo, Capabilities, BuildShowcase, WhyFoundryOps, FAQ, CTABand } from './am/sections';
import { ServicesPage, ContactPage, ApproachPage } from './am/pages';
import { WorksPage } from './am/WorksPage';
import { BlogPage, BlogPostPage } from './am/BlogPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  React.useEffect(() => {
    if (pathname !== '/blog' && !pathname.startsWith('/blog/')) {
      document.title = 'FoundryOps: Custom Software Development & Solutions';
      const description = 'FoundryOps designs and builds custom web applications, mobile products, business systems, integrations, and AI-enabled software solutions.';
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', 'FoundryOps — Custom Software Development');
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', 'Software solutions shaped around your business, from product strategy through launch and support.');
      document.querySelector('meta[property="og:type"]')?.setAttribute('content', 'website');
      document.querySelectorAll('link[rel="canonical"], meta[property="og:image"], meta[property="og:url"], meta[property="article:published_time"], meta[name="robots"]').forEach(element => element.remove());
    }
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 0);
    else window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

const HomePage: React.FC = () => (
  <main id="main-content">
    <Hero /><ProofBar /><WhatWeDo /><Capabilities /><BuildShowcase /><WhyFoundryOps /><FAQ /><CTABand />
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
      <Route path="/works" element={<WorksPage />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/products" element={<Navigate to="/services" replace />} />
      <Route path="/why" element={<Navigate to="/approach" replace />} />
      <Route path="/portfolio" element={<Navigate to="/works" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <Footer />
  </Router>
);

export default App;
