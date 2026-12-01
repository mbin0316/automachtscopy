import React, { useState } from 'react';
import { Link } from 'react-router';
import { Icon } from './Icon';
import { Button, Eyebrow, Reveal } from './primitives';
import { FAQS, SERVICES } from './data';

const pointOnCircle = (radius: number, angle: number) => {
  const radians = (angle - 90) * Math.PI / 180;
  return { x: 250 + radius * Math.cos(radians), y: 250 + radius * Math.sin(radians) };
};

const ringSegment = (startAngle: number, endAngle: number) => {
  const outerStart = pointOnCircle(218, endAngle);
  const outerEnd = pointOnCircle(218, startAngle);
  const innerStart = pointOnCircle(112, startAngle);
  const innerEnd = pointOnCircle(112, endAngle);
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A 218 218 0 0 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerStart.x} ${innerStart.y}`,
    `A 112 112 0 0 1 ${innerEnd.x} ${innerEnd.y}`,
    'Z',
  ].join(' ');
};

const SDLCVisual: React.FC = () => {
  const phases = [
    { number: '01', label: 'Plan', detail: 'Outcomes' },
    { number: '02', label: 'Analyse', detail: 'Requirements' },
    { number: '03', label: 'Design', detail: 'Experience' },
    { number: '04', label: 'Build', detail: 'Engineering' },
    { number: '05', label: 'Test', detail: 'Assurance' },
    { number: '06', label: 'Evolve & Maintain', detail: 'Operate' },
  ];

  return (
    <div className="fo-sdlc" aria-label="Software development lifecycle: plan, analyse, design, build, test, evolve, and maintain">
      <svg viewBox="0 0 500 500" role="img">
        <title>FoundryOps software development lifecycle</title>
        <circle className="fo-sdlc__guide" cx="250" cy="250" r="232" />
        {phases.map((phase, index) => {
          const segmentInset = 1.5;
          const start = index * 60 + segmentInset;
          const end = (index + 1) * 60 - segmentInset;
          const midpoint = index * 60 + 30;
          const labelPoint = pointOnCircle(162, midpoint);
          const nodePoint = pointOnCircle(232, midpoint);
          const radians = (midpoint - 90) * Math.PI / 180;
          return (
            <g
              className="fo-sdlc__phase"
              style={{
                '--phase': index,
                '--lift-x': `${Math.cos(radians) * 8}px`,
                '--lift-y': `${Math.sin(radians) * 8}px`,
              } as React.CSSProperties}
              key={phase.label}
            >
              <path className="fo-sdlc__segment" d={ringSegment(start, end)} />
              <circle className="fo-sdlc__node-halo" cx={nodePoint.x} cy={nodePoint.y} r="11" />
              <circle className="fo-sdlc__node" cx={nodePoint.x} cy={nodePoint.y} r="4" />
              <text className="fo-sdlc__number" x={labelPoint.x} y={labelPoint.y - 16} textAnchor="middle">{phase.number}</text>
              <text className={`fo-sdlc__label${phase.label.length > 12 ? ' fo-sdlc__label--long' : ''}`} x={labelPoint.x} y={labelPoint.y + 5} textAnchor="middle">{phase.label}</text>
              <text className="fo-sdlc__detail" x={labelPoint.x} y={labelPoint.y + 24} textAnchor="middle">{phase.detail}</text>
            </g>
          );
        })}
        <g className="fo-sdlc__logo" aria-label="FoundryOps">
          <circle className="fo-sdlc__logo-panel" cx="250" cy="250" r="104" />
          <path className="fo-sdlc__logo-red" d="M158 231 H194 V237 L188 242 H158 Z" />
          <path className="fo-sdlc__logo-ink" d="M158 246 H188 V252 L182 257 H158 Z" />
          <path className="fo-sdlc__logo-steel" d="M158 261 H178 V267 L172 272 H158 Z" />
          <text className="fo-sdlc__logo-word" x="203" y="260">FoundryOps</text>
        </g>
        <g className="fo-sdlc__runner">
          <circle cx="250" cy="18" r="9" />
          <circle className="fo-sdlc__runner-core" cx="250" cy="18" r="3" />
        </g>
      </svg>
    </div>
  );
};

export const Hero: React.FC = () => (
  <section className="fo-hero" aria-labelledby="hero-title">
    <div className="fo-hero__matrix" aria-hidden="true" />
    <SDLCVisual />
    <div className="am-wrap fo-hero__inner">
      <div className="fo-hero__copy">
        <Reveal>
          <h1 className="fo-hero__title" id="hero-title">
            Custom software.<br /><span>Engineered for operations.</span>
          </h1>
        </Reveal>
        <Reveal delay={90}>
          <p className="fo-hero__lead">Digital products, business systems, and software solutions designed around your operations.</p>
        </Reveal>
        <Reveal delay={160}>
          <div className="fo-hero__actions">
            <Button variant="primary" iconEnd="arrow-up-right" to="/contact">Discuss your project</Button>
          </div>
        </Reveal>
      </div>
      <a className="fo-hero__scroll" href="#what-we-do">Scroll down <span>↓</span></a>
    </div>
  </section>
);

export const ProofBar: React.FC = () => (
  <section className="fo-proofbar" aria-label="FoundryOps at a glance">
    <div className="am-wrap fo-proofbar__inner">
      <div><strong>Built around your business</strong><span>Software designed for your actual workflow</span></div>
      <div><strong>Clear scope and pricing</strong><span>Know what is included before development begins</span></div>
      <div><strong>Production-ready delivery</strong><span>Secure, tested and documented for long-term use</span></div>
      <div><strong>Support after launch</strong><span>Maintenance, improvements and technical assistance</span></div>
    </div>
  </section>
);

export const WhatWeDo: React.FC = () => (
  <section className="am-section fo-intro" id="what-we-do" aria-labelledby="intro-title">
    <div className="am-wrap fo-intro__grid">
      <Reveal>
        <div>
          <Eyebrow>What we do</Eyebrow>
          <h2 className="am-section__title" id="intro-title">Built for the way your business actually runs.</h2>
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

export const ServiceVisual: React.FC<{ index: number }> = ({ index }) => {
  const shared = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    vectorEffect: 'non-scaling-stroke' as const,
  };

  if (index === 0) return (
    <svg viewBox="0 0 320 170" role="presentation">
      <rect {...shared} x="18" y="18" width="284" height="134" />
      <line {...shared} x1="18" y1="42" x2="302" y2="42" />
      <circle className="fo-service-visual__dot" cx="31" cy="30" r="3" />
      <circle className="fo-service-visual__dot" cx="41" cy="30" r="3" />
      <circle className="fo-service-visual__dot" cx="51" cy="30" r="3" />
      <rect {...shared} x="31" y="55" width="58" height="84" />
      <line {...shared} x1="43" y1="69" x2="76" y2="69" /><line {...shared} x1="43" y1="81" x2="70" y2="81" /><line {...shared} x1="43" y1="93" x2="78" y2="93" />
      <rect {...shared} x="102" y="55" width="82" height="34" /><rect {...shared} x="195" y="55" width="94" height="34" />
      <rect {...shared} x="102" y="100" width="187" height="39" />
      <polyline {...shared} points="115,128 137,119 158,124 181,110 206,116 232,105 276,112" />
      <line {...shared} x1="115" y1="132" x2="276" y2="132" />
    </svg>
  );

  if (index === 1) return (
    <svg viewBox="0 0 320 170" role="presentation">
      <rect {...shared} x="18" y="22" width="78" height="38" /><rect {...shared} x="18" y="110" width="78" height="38" />
      <rect {...shared} x="224" y="22" width="78" height="38" /><rect {...shared} x="224" y="110" width="78" height="38" />
      <rect {...shared} x="122" y="62" width="76" height="48" />
      <text className="fo-service-visual__text" x="57" y="45" textAnchor="middle">SALES</text>
      <text className="fo-service-visual__text" x="57" y="133" textAnchor="middle">SUPPORT</text>
      <text className="fo-service-visual__text" x="263" y="45" textAnchor="middle">FINANCE</text>
      <text className="fo-service-visual__text" x="263" y="133" textAnchor="middle">DELIVERY</text>
      <text className="fo-service-visual__text fo-service-visual__text--strong" x="160" y="91" textAnchor="middle">WORKFLOW</text>
      <path {...shared} d="M96 41 H110 V72 H122 M96 129 H110 V100 H122 M224 41 H210 V72 H198 M224 129 H210 V100 H198" />
      <polyline {...shared} points="114,67 122,72 114,77" /><polyline {...shared} points="114,95 122,100 114,105" />
      <polyline {...shared} points="206,67 198,72 206,77" /><polyline {...shared} points="206,95 198,100 206,105" />
    </svg>
  );

  if (index === 2) return (
    <svg viewBox="0 0 320 170" role="presentation">
      <rect {...shared} x="66" y="14" width="76" height="142" rx="7" /><rect {...shared} x="178" y="14" width="76" height="142" rx="7" />
      <line {...shared} x1="91" y1="26" x2="117" y2="26" /><line {...shared} x1="203" y1="26" x2="229" y2="26" />
      <circle className="fo-service-visual__dot" cx="104" cy="144" r="4" /><circle className="fo-service-visual__dot" cx="216" cy="144" r="4" />
      <rect {...shared} x="78" y="38" width="52" height="36" /><line {...shared} x1="78" y1="84" x2="130" y2="84" /><line {...shared} x1="78" y1="94" x2="119" y2="94" />
      <rect {...shared} x="78" y="106" width="21" height="21" /><rect {...shared} x="108" y="106" width="22" height="21" />
      <circle {...shared} cx="216" cy="60" r="20" /><path {...shared} d="M204 61 L212 69 L229 50" />
      <rect {...shared} x="190" y="91" width="52" height="34" /><line {...shared} x1="198" y1="102" x2="233" y2="102" /><line {...shared} x1="198" y1="113" x2="224" y2="113" />
    </svg>
  );

  if (index === 3) return (
    <svg viewBox="0 0 320 170" role="presentation">
      <circle {...shared} cx="160" cy="85" r="38" /><circle {...shared} cx="160" cy="85" r="27" />
      <text className="fo-service-visual__text fo-service-visual__text--strong" x="160" y="89" textAnchor="middle">API</text>
      <rect {...shared} x="18" y="21" width="75" height="34" /><rect {...shared} x="227" y="21" width="75" height="34" />
      <rect {...shared} x="18" y="115" width="75" height="34" /><rect {...shared} x="227" y="115" width="75" height="34" />
      <text className="fo-service-visual__text" x="55" y="42" textAnchor="middle">CRM</text><text className="fo-service-visual__text" x="264" y="42" textAnchor="middle">ERP</text>
      <text className="fo-service-visual__text" x="55" y="136" textAnchor="middle">APP</text><text className="fo-service-visual__text" x="264" y="136" textAnchor="middle">DATA</text>
      <path {...shared} d="M93 38 L132 65 M227 38 L188 65 M93 132 L132 105 M227 132 L188 105" />
      <circle className="fo-service-visual__dot" cx="112" cy="51" r="3" /><circle className="fo-service-visual__dot" cx="208" cy="51" r="3" /><circle className="fo-service-visual__dot" cx="112" cy="119" r="3" /><circle className="fo-service-visual__dot" cx="208" cy="119" r="3" />
    </svg>
  );

  if (index === 4) return (
    <svg viewBox="0 0 320 170" role="presentation">
      <rect {...shared} x="18" y="58" width="75" height="54" /><rect {...shared} x="123" y="47" width="74" height="76" /><rect {...shared} x="227" y="58" width="75" height="54" />
      <text className="fo-service-visual__text fo-service-visual__text--strong" x="55" y="82" textAnchor="middle">INPUT</text>
      <text className="fo-service-visual__text" x="55" y="97" textAnchor="middle">DATA</text>
      <text className="fo-service-visual__text fo-service-visual__text--strong" x="160" y="79" textAnchor="middle">AI</text>
      <text className="fo-service-visual__text" x="160" y="96" textAnchor="middle">DECIDE</text>
      <text className="fo-service-visual__text fo-service-visual__text--strong" x="264" y="82" textAnchor="middle">ACTION</text>
      <text className="fo-service-visual__text" x="264" y="97" textAnchor="middle">EXECUTE</text>
      <line {...shared} x1="93" y1="85" x2="123" y2="85" /><polyline {...shared} points="116,78 123,85 116,92" />
      <line {...shared} x1="197" y1="85" x2="227" y2="85" /><polyline {...shared} points="220,78 227,85 220,92" />
      <path {...shared} d="M143 67 H177 M143 104 H177 M151 59 V112 M169 59 V112" opacity=".5" />
      <circle className="fo-service-visual__dot" cx="160" cy="36" r="4" /><line {...shared} x1="160" y1="40" x2="160" y2="47" />
      <path {...shared} d="M264 48 V31 H55 V58" strokeDasharray="4 5" opacity=".7" />
    </svg>
  );

  return (
    <svg viewBox="0 0 320 170" role="presentation">
      <rect {...shared} x="154" y="24" width="148" height="94" /><line {...shared} x1="154" y1="42" x2="302" y2="42" />
      <rect {...shared} x="169" y="56" width="118" height="47" /><polyline {...shared} points="180,91 196,80 214,85 232,68 251,75 277,62" />
      <line {...shared} x1="211" y1="118" x2="211" y2="137" /><line {...shared} x1="245" y1="118" x2="245" y2="137" /><line {...shared} x1="193" y1="137" x2="263" y2="137" />
      <path {...shared} d="M22 48 L111 48 L139 71 L139 145 L22 145 Z" /><polyline {...shared} points="111,48 111,73 139,73" />
      <path {...shared} d="M31 38 L119 38 L147 61" opacity=".72" /><path {...shared} d="M40 28 L128 28 L155 51" opacity=".42" />
      <line {...shared} x1="40" y1="88" x2="119" y2="88" /><line {...shared} x1="40" y1="102" x2="111" y2="102" /><line {...shared} x1="40" y1="116" x2="121" y2="116" />
      <path {...shared} d="M139 104 C157 104 159 91 169 87" strokeDasharray="4 5" />
    </svg>
  );
};

export const Capabilities: React.FC = () => (
  <section className="am-section fo-services" id="services" aria-labelledby="services-title">
    <div className="am-wrap">
      <div className="fo-section-head">
        <Reveal><div><Eyebrow>Capabilities</Eyebrow><h2 className="am-section__title" id="services-title">Service<br />Suite</h2></div></Reveal>
        <Reveal delay={80}><div className="fo-services__intro"><p className="am-section__lead">A complete software practice for teams building new products, improving operations, or modernising critical systems.</p><Button variant="outline" iconEnd="arrow-up-right" to="/services">Discover services</Button></div></Reveal>
      </div>
      <div className="fo-service-grid">
        {SERVICES.map((service, index) => (
          <Reveal delay={(index % 3) * 60} key={service.title}>
            <Link className="fo-service-card__link" to="/services" aria-label={`View ${service.title} services`}>
              <article className="fo-service-card">
                <div className="fo-service-card__top">
                  <span className="fo-service-card__icon"><Icon name={service.icon} size={24} /></span>
                </div>
                <div className="fo-service-card__diagram" aria-hidden="true"><ServiceVisual index={index} /></div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="fo-service-card__tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
              </article>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const BuildShowcase: React.FC = () => (
  <section className="am-section fo-showcase" aria-labelledby="showcase-title">
    <div className="am-wrap fo-showcase__grid">
      <Reveal className="fo-showcase__panel-wrap">
        <div className="fo-handover-panel">
          <div className="fo-handover-panel__bar"><span>PROJECT HANDOVER PACKAGE</span><em>FO / HANDOVER / 01</em></div>
          <div className="fo-handover-panel__body">
            <div className="fo-handover-panel__heading"><Icon name="file-text" size={22} /><div><strong>Delivery manifest</strong><span>Technical and operational assets</span></div></div>
            <div className="fo-handover-panel__list">
              {[
                'Source code repository',
                'System architecture',
                'Database design and ERD',
                'API documentation',
                'Deployment guide',
                'Administrator manual',
                'User guide',
                'Backup and recovery plan',
              ].map((item, index) => (
                <div key={item}><i>{String(index + 1).padStart(2, '0')}</i><span>{item}</span><Icon name="check" size={14} /></div>
              ))}
            </div>
          </div>
          <div className="fo-handover-panel__status"><Icon name="check-circle-2" size={18} /><span>Status: Complete and ready for handover</span></div>
        </div>
      </Reveal>
      <div className="fo-showcase__copy">
        <Reveal><Eyebrow ondark>What you receive</Eyebrow></Reveal>
        <Reveal delay={60}><h2 className="am-section__title am-section__title--ondark" id="showcase-title">No black boxes.</h2></Reveal>
        <Reveal delay={100}><h3 className="fo-showcase__ownership">Your software.<br />Your code.<br />Your documentation.</h3></Reveal>
        <Reveal delay={140}><p>We deliver more than a functioning application. Your organisation receives the technical assets, documentation, and operational knowledge needed to manage, maintain, and expand the system confidently.</p></Reveal>
        <Reveal delay={180}>
          <ul className="fo-checklist">
            <li><Icon name="check" size={18} /> Complete source-code handover</li>
            <li><Icon name="check" size={18} /> System architecture and database documentation</li>
            <li><Icon name="check" size={18} /> Deployment, configuration, and recovery guides</li>
            <li><Icon name="check" size={18} /> Administrator and user documentation</li>
            <li><Icon name="check" size={18} /> Digital and professionally prepared physical copies</li>
            <li><Icon name="check" size={18} /> Knowledge-transfer and handover session</li>
          </ul>
        </Reveal>
      </div>
    </div>
  </section>
);

export const DocumentationHandover: React.FC = () => (
  <section className="am-section fo-docs" id="documentation" aria-labelledby="documentation-title">
    <div className="am-wrap">
      <div className="fo-docs__head">
        <Reveal>
          <div>
            <Eyebrow>Documentation &amp; handover</Eyebrow>
            <h2 className="fo-docs__title" id="documentation-title">More than working software.<br /><span>A system your organisation can understand and own.</span></h2>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <p className="fo-docs__lead">Every project includes structured technical documentation, delivered digitally and, where required, as a professionally prepared physical documentation set for internal reference, audits, compliance, and future development.</p>
        </Reveal>
      </div>
      <div className="fo-docs__cards">
        {[
          ['01', 'Requirements', 'Clear documentation of the project scope, business processes, user roles, functional requirements, and agreed acceptance criteria.'],
          ['02', 'System Design', 'Detailed system architecture, database design, process flows, module structure, integrations, and security considerations.'],
          ['03', 'Technical Documentation', 'API references, environment configuration, deployment instructions, testing records, dependencies, and maintenance guidance.'],
          ['04', 'Handover', 'Complete source-code handover, administrator and user guides, operational procedures, and printed documentation where required.'],
        ].map(([number, title, text], i) => (
          <Reveal delay={i * 65} key={number}>
            <article className="fo-docs__card">
              <span className="fo-docs__number">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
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
          <h2 className="am-section__title" id="why-title">Enterprise experience, hands-on delivery</h2>
          <p>Built by engineers with enterprise software experience, combining practical technical advice, direct collaboration, and full ownership from the first workshop to production.</p>
          <Button variant="primary" iconEnd="arrow-right" to="/approach">How we work</Button>
        </div>
      </Reveal>
      <div className="fo-why__points">
        {[
          ['lock-keyhole', 'Enterprise-grade security', 'Secure authentication, role-based access, validation, encryption, and protection for sensitive business data. Where required, we can also support additional security reviews and compliance requirements set by regulators or industry bodies.'],
          ['circle-check-big', 'Reliable by design', 'Structured architecture, automated testing, error handling, and monitoring help keep critical systems stable.'],
          ['chart-no-axes-combined', 'Built to scale', 'Designed to handle growing users, transactions, integrations, and business operations without rebuilding from scratch.'],
          ['wrench', 'Long-term maintainability', 'Modular code built on mature technology frameworks widely used in banking and other critical industries. This makes your system easier to maintain, update, and support as your business grows.'],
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
