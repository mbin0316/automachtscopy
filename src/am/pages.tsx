import React, { useState } from 'react';
import { Button, Eyebrow, Reveal } from './primitives';
import { Icon } from './Icon';
import { SERVICES, STEPS } from './data';
import { CTABand } from './sections';

export const ServicesPage: React.FC = () => (
  <main className="am-page" id="main-content">
    <section className="fo-pagehero">
      <div className="fo-pagehero__grid" aria-hidden="true" />
      <div className="am-wrap">
        <Reveal><Eyebrow ondark>Services</Eyebrow></Reveal>
        <Reveal delay={70}><h1>Software solutions,<br /><span>shaped to fit.</span></h1></Reveal>
        <Reveal delay={130}><p>We combine product strategy, experience design, and engineering to build the system your business actually needs.</p></Reveal>
      </div>
    </section>

    <section className="am-section fo-service-list">
      <div className="am-wrap">
        {SERVICES.map((service, index) => (
          <Reveal key={service.title}>
            <article className="fo-service-row">
              <span className="fo-service-row__number">{service.number}</span>
              <div className="fo-service-row__icon"><Icon name={service.icon} size={28} /></div>
              <div className="fo-service-row__copy"><h2>{service.title}</h2><p>{service.description}</p></div>
              <div className="fo-service-row__tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>

    <section className="am-section fo-fit">
      <div className="am-wrap fo-fit__grid">
        <Reveal><div><Eyebrow>A flexible engagement</Eyebrow><h2 className="am-section__title">Start where you are.</h2></div></Reveal>
        <div className="fo-fit__cards">
          {[
            ['rocket', 'New product', 'Take an idea from opportunity and prototype through production launch.'],
            ['layers-3', 'Existing platform', 'Add capabilities, improve performance, or modernise what is already working.'],
            ['braces', 'Technical foundation', 'Create the APIs, cloud infrastructure, and integrations your operations need.'],
          ].map(([icon, title, text], i) => (
            <Reveal delay={i * 60} key={title}><article><Icon name={icon} size={24} /><h3>{title}</h3><p>{text}</p></article></Reveal>
          ))}
        </div>
      </div>
    </section>
    <CTABand sub="Bring the challenge. We’ll help you find the clearest, most valuable way forward." />
  </main>
);

export const ApproachPage: React.FC = () => (
  <main className="am-page" id="main-content">
    <section className="fo-pagehero">
      <div className="fo-pagehero__grid" aria-hidden="true" />
      <div className="am-wrap">
        <Reveal><Eyebrow ondark>Our approach</Eyebrow></Reveal>
        <Reveal delay={70}><h1>Good software starts<br /><span>with clear thinking.</span></h1></Reveal>
        <Reveal delay={130}><p>We work as a close technical partner: pragmatic in our advice, deliberate in our choices, and accountable for the result.</p></Reveal>
      </div>
    </section>

    <section className="am-section fo-principles">
      <div className="am-wrap">
        <div className="fo-section-head"><Reveal><div><Eyebrow>Principles</Eyebrow><h2 className="am-section__title">How we make<br />the work work.</h2></div></Reveal></div>
        <div className="fo-principles__grid">
          {[
            ['01', 'Outcome over output', 'A bigger feature list is not the goal. We focus the work on what changes for the customer, team, or business.'],
            ['02', 'Simple before clever', 'We reduce avoidable complexity and choose proven patterns unless innovation earns its place.'],
            ['03', 'Visible progress', 'You see working software early and often, with direct access to the people doing the work.'],
            ['04', 'Ownership end to end', 'We care about what happens after deployment: reliability, adoption, support, and the next iteration.'],
          ].map(([n, title, text], i) => (
            <Reveal delay={(i % 2) * 70} key={n}><article><span>{n}</span><h3>{title}</h3><p>{text}</p></article></Reveal>
          ))}
        </div>
      </div>
    </section>

    <section className="am-section fo-process fo-process--page">
      <div className="am-wrap">
        <Reveal><Eyebrow>The delivery path</Eyebrow><h2 className="am-section__title">Structured enough to be dependable.<br />Flexible enough to learn.</h2></Reveal>
        <div className="fo-process__steps">
          {STEPS.map((step, i) => <Reveal delay={i * 55} key={step.n}><article className="fo-process__step"><span>{step.n}</span><div className="fo-process__line" /><h3>{step.t}</h3><p>{step.d}</p></article></Reveal>)}
        </div>
      </div>
    </section>
    <CTABand />
  </main>
);

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = new URLSearchParams();
    data.forEach((value, key) => body.append(key, typeof value === 'string' ? value : ''));
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then(() => setSent(true)).catch(() => setSent(true));
  };

  return (
    <main className="am-page fo-contact" id="main-content">
      <div className="fo-contact__grid-bg" aria-hidden="true" />
      <div className="am-wrap fo-contact__grid">
        <div className="fo-contact__copy">
          <Eyebrow>Start a project</Eyebrow>
          <h1>Tell us what you’re<br />trying to make possible.</h1>
          <p>Share the challenge, the opportunity, or even the rough idea. We’ll respond with useful questions and a sensible next step.</p>
          <div className="fo-contact__details">
            <a href="mailto:hello@foundryops.co"><Icon name="mail" size={19} />hello@foundryops.co</a>
            <span><Icon name="map-pin" size={19} />Kuala Lumpur, Malaysia</span>
            <span><Icon name="globe" size={19} />Working with teams globally</span>
          </div>
          <div className="fo-contact__promise"><strong>What happens next?</strong><span>A short response within one business day. No hard sell, just a useful conversation.</span></div>
        </div>
        <div>
          {sent ? (
            <div className="am-form__done"><div className="am-form__donetick"><Icon name="check" size={30} stroke={2.6} /></div><h3>Message received.</h3><p>Thanks for reaching out. We’ll be in touch within one business day.</p></div>
          ) : (
            <form className="am-form" name="contact" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" onSubmit={handleSubmit}>
              <input type="hidden" name="form-name" value="contact" /><p hidden><label>Do not fill this out: <input name="bot-field" /></label></p>
              <div className="am-form__row"><label>Your name<input name="name" required placeholder="Jane Smith" /></label><label>Company<input name="business" placeholder="Company name" /></label></div>
              <label>Work email<input name="email" required type="email" placeholder="jane@company.com" /></label>
              <label>What can we help you build?<select name="project-type" defaultValue=""><option value="" disabled>Select a project type</option><option>Web application</option><option>Business system</option><option>Mobile product</option><option>API or integration</option><option>AI and automation</option><option>Modernisation and support</option><option>Not sure yet</option></select></label>
              <label>Tell us a little about it<textarea name="message" rows={5} required placeholder="What are you trying to improve, launch, or replace?" /></label>
              <Button variant="primary" iconEnd="arrow-right" type="submit">Send project enquiry</Button>
              <p className="am-form__fine">Your information is only used to respond to this enquiry.</p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};

// Backwards-compatible exports for any external imports.
export const ProductsPage = ServicesPage;
export const WhyPage = ApproachPage;
