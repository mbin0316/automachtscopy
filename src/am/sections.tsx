import React, { useState } from 'react';
import { Icon } from './Icon';
import { Button, Eyebrow, Reveal } from './primitives';
import { FAQS, SERVICES, STEPS } from './data';
import { Brand } from './Brand';

export const Hero: React.FC = () => (
  <section className="fo-hero" aria-labelledby="hero-title">
    <div className="fo-hero__grid" aria-hidden="true" />
    <div className="am-wrap fo-hero__inner">
      <div className="fo-hero__copy">
        <Reveal><Eyebrow ondark>Custom software · Built with intent</Eyebrow></Reveal>
        <Reveal delay={70}>
          <h1 className="fo-hero__title" id="hero-title">
            Software that moves<br /><span>your business forward.</span>
          </h1>
        </Reveal>
        <Reveal delay={140}>
          <p className="fo-hero__lead">
            FoundryOps designs and builds custom digital products, business systems, and software solutions—engineered around your goals, not forced into a template.
          </p>
        </Reveal>
        <Reveal delay={210}>
          <div className="fo-hero__actions">
            <Button variant="primary" iconEnd="arrow-right" to="/contact">Discuss your project</Button>
            <a className="fo-text-link fo-text-link--light" href="#services">Explore our services <Icon name="arrow-up-right" size={17} /></a>
          </div>
        </Reveal>
        <Reveal delay={270}>
          <div className="fo-hero__proof">
            <span><Icon name="check-circle-2" size={16} /> Senior-led delivery</span>
            <span><Icon name="check-circle-2" size={16} /> Clear scope & communication</span>
            <span><Icon name="check-circle-2" size={16} /> Built to last</span>
          </div>
        </Reveal>
      </div>

      <Reveal delay={120} className="fo-hero__visual-wrap">
        <div className="fo-hero__visual">
          <div className="fo-visual__top">
            <span className="fo-visual__label">BUILD / 001</span>
            <span className="fo-live"><span />In progress</span>
          </div>
          <div className="fo-visual__brand"><Brand inverse /></div>
          <div className="fo-visual__statement">IDEA<br /><span>→</span> SYSTEM</div>
          <div className="fo-visual__stack">
            <span>Product strategy</span>
            <span>Experience design</span>
            <span>Engineering</span>
            <span>Launch & support</span>
          </div>
          <div className="fo-visual__footer">
            <span>Web</span><span>Mobile</span><span>Cloud</span><span>AI</span>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

export const ProofBar: React.FC = () => (
  <section className="fo-proofbar" aria-label="FoundryOps at a glance">
    <div className="am-wrap fo-proofbar__inner">
      <div><strong>Malaysia-based</strong><span>Built for teams anywhere</span></div>
      <div><strong>Full-cycle</strong><span>Strategy through support</span></div>
      <div><strong>Technology-neutral</strong><span>The right tool for the job</span></div>
      <div><strong>Outcome-focused</strong><span>Software with a business case</span></div>
    </div>
  </section>
);

export const WhatWeDo: React.FC = () => (
  <section className="am-section fo-intro" id="what-we-do" aria-labelledby="intro-title">
    <div className="am-wrap fo-intro__grid">
      <Reveal>
        <div>
          <Eyebrow>What we do</Eyebrow>
          <h2 className="am-section__title" id="intro-title">We turn operational friction into working software.</h2>
        </div>
      </Reveal>
      <Reveal delay={90}>
        <div className="fo-intro__body">
          <p>Some businesses need a new digital product. Others need an internal system that finally fits the way they work. Many need the tools they already have to talk to each other.</p>
          <p>FoundryOps brings product thinking, design, and engineering together to solve those problems end to end.</p>
          <a href="#services" className="fo-text-link">See what we build <Icon name="arrow-right" size={17} /></a>
        </div>
      </Reveal>
    </div>
  </section>
);

export const Capabilities: React.FC = () => (
  <section className="am-section fo-services" id="services" aria-labelledby="services-title">
    <div className="am-wrap">
      <div className="fo-section-head">
        <Reveal><div><Eyebrow>Services</Eyebrow><h2 className="am-section__title" id="services-title">Built for the work<br />that matters.</h2></div></Reveal>
        <Reveal delay={80}><p className="am-section__lead">From customer-facing platforms to the systems behind the scenes, we shape the right solution around your business.</p></Reveal>
      </div>
      <div className="fo-service-grid">
        {SERVICES.map((service, index) => (
          <Reveal delay={(index % 3) * 60} key={service.title}>
            <article className="fo-service-card">
              <div className="fo-service-card__top">
                <span className="fo-service-card__number">{service.number}</span>
                <span className="fo-service-card__icon"><Icon name={service.icon} size={24} /></span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <div className="fo-service-card__tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal delay={120}>
        <div className="fo-ai-note">
          <div className="fo-ai-note__icon"><Icon name="bot" size={26} /></div>
          <div><span>AI, applied responsibly</span><p>We use AI where it improves the product—not as a label pasted onto every problem.</p></div>
          <Button variant="outline" iconEnd="arrow-right" to="/services">View all services</Button>
        </div>
      </Reveal>
    </div>
  </section>
);

export const BuildShowcase: React.FC = () => (
  <section className="am-section fo-showcase" aria-labelledby="showcase-title">
    <div className="am-wrap fo-showcase__grid">
      <Reveal className="fo-showcase__panel-wrap">
        <div className="fo-showcase__panel">
          <div className="fo-code__bar"><span /><span /><span /><em>operations-platform.ts</em></div>
          <div className="fo-code__body">
            <div><i>01</i><code><b>const</b> problem = <q>disconnected operations</q>;</code></div>
            <div><i>02</i><code><b>const</b> solution = <q>one clear system</q>;</code></div>
            <div><i>03</i><code>&nbsp;</code></div>
            <div><i>04</i><code><b>build</b>({'{'}</code></div>
            <div><i>05</i><code>&nbsp;&nbsp;users: <q>your team</q>,</code></div>
            <div><i>06</i><code>&nbsp;&nbsp;outcome: <q>less friction</q>,</code></div>
            <div><i>07</i><code>&nbsp;&nbsp;quality: <q>production-grade</q></code></div>
            <div><i>08</i><code>{'}'});</code></div>
          </div>
          <div className="fo-code__result"><Icon name="check-circle-2" size={18} /> Ready to ship <span>v1.0</span></div>
        </div>
      </Reveal>
      <div className="fo-showcase__copy">
        <Reveal><Eyebrow ondark>How we think</Eyebrow></Reveal>
        <Reveal delay={60}><h2 className="am-section__title am-section__title--ondark" id="showcase-title">No theatre.<br />Just useful software.</h2></Reveal>
        <Reveal delay={120}><p>We start with the business outcome, choose technology deliberately, and keep the path from idea to launch visible.</p></Reveal>
        <Reveal delay={170}>
          <ul className="fo-checklist">
            <li><Icon name="check" size={18} /> A clear plan before complexity</li>
            <li><Icon name="check" size={18} /> Working releases, not long silences</li>
            <li><Icon name="check" size={18} /> Maintainable code and clean handover</li>
          </ul>
        </Reveal>
      </div>
    </div>
  </section>
);

export const HowItWorks: React.FC = () => (
  <section className="am-section fo-process" id="process" aria-labelledby="process-title">
    <div className="am-wrap">
      <div className="fo-section-head">
        <Reveal><div><Eyebrow>Our process</Eyebrow><h2 className="am-section__title" id="process-title">From first conversation<br />to dependable product.</h2></div></Reveal>
        <Reveal delay={80}><p className="am-section__lead">A straightforward delivery rhythm that keeps decisions fast, risks visible, and progress tangible.</p></Reveal>
      </div>
      <div className="fo-process__steps">
        {STEPS.map((step, i) => (
          <Reveal delay={i * 55} key={step.n}>
            <article className="fo-process__step">
              <span>{step.n}</span>
              <div className="fo-process__line" />
              <h3>{step.t}</h3>
              <p>{step.d}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const WhyFoundryOps: React.FC = () => (
  <section className="am-section fo-why" aria-labelledby="why-title">
    <div className="am-wrap fo-why__grid">
      <Reveal>
        <div className="fo-why__lead">
          <Eyebrow>Why FoundryOps</Eyebrow>
          <h2 className="am-section__title" id="why-title">A hands-on technical partner, not a ticket queue.</h2>
          <p>Direct collaboration, honest technical advice, and ownership from the first workshop to production.</p>
          <Button variant="primary" iconEnd="arrow-right" to="/approach">How we work</Button>
        </div>
      </Reveal>
      <div className="fo-why__points">
        {[
          ['compass', 'Clarity before code', 'We define the valuable problem and the leanest credible path to solve it.'],
          ['users-round', 'Senior attention', 'The people shaping the solution stay close to the work and your team.'],
          ['gauge', 'Built for momentum', 'Small releases, short feedback loops, and progress you can see.'],
          ['shield-check', 'Quality that compounds', 'Secure foundations and maintainable systems that do not become tomorrow’s bottleneck.'],
        ].map(([icon, title, text], i) => (
          <Reveal delay={(i % 2) * 70} key={title}>
            <article><Icon name={icon} size={23} /><h3>{title}</h3><p>{text}</p></article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const FAQ: React.FC = () => {
  const [open, setOpen] = useState(0);
  return (
    <section className="am-section fo-faq" aria-labelledby="faq-title">
      <div className="am-wrap fo-faq__grid">
        <Reveal><div><Eyebrow>Frequently asked</Eyebrow><h2 className="am-section__title" id="faq-title">Good questions,<br />straight answers.</h2></div></Reveal>
        <div className="am-faq">
          {FAQS.map((item, i) => (
            <div className={`am-faq__item ${open === i ? 'is-open' : ''}`} key={item.q}>
              <button className="am-faq__q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                <span>{item.q}</span><span className="am-faq__plus"><Icon name="plus" size={21} /></span>
              </button>
              <div className="am-faq__a"><p>{item.a}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const CTABand: React.FC<{ sub?: string }> = ({ sub }) => (
  <section className="fo-cta">
    <div className="fo-cta__grid" aria-hidden="true" />
    <div className="am-wrap fo-cta__inner">
      <Reveal><Eyebrow ondark>Have something worth building?</Eyebrow></Reveal>
      <Reveal delay={60}><h2>Let’s turn it into<br />working software.</h2></Reveal>
      <Reveal delay={110}><p>{sub || 'Tell us where you are, what is getting in the way, and what a better system would make possible.'}</p></Reveal>
      <Reveal delay={160}><Button variant="primary" iconEnd="arrow-right" to="/contact">Start a conversation</Button></Reveal>
    </div>
  </section>
);
