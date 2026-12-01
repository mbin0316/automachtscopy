import React, { useState } from 'react';
import { Button, Eyebrow, Reveal } from './primitives';
import { Icon } from './Icon';
import { SERVICES } from './data';
import { CTABand, DocumentationHandover, ServiceVisual } from './sections';
import { AnimatedFitCards } from './AnimatedFitCards';
import {
  CONTACT_FIELD_NAMES,
  contactRequestSchema,
  getContactFieldErrors,
  type ContactFieldErrors,
  type ContactFieldName,
} from '../../shared/contactSchema';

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

    <section className="am-section fo-service-list fo-service-list--cards">
      <div className="am-wrap fo-service-grid fo-service-page-grid">
        {SERVICES.map((service, index) => (
          <Reveal delay={(index % 3) * 60} key={service.title}>
            <article className="fo-service-card fo-service-page-card">
              <div className="fo-service-page-card__visual">
                <div className="fo-service-card__top">
                  <span className="fo-service-card__icon"><Icon name={service.icon} size={24} /></span>
                </div>
                <div className="fo-service-card__diagram" aria-hidden="true"><ServiceVisual index={index} /></div>
              </div>
              <div className="fo-service-page-card__content">
                <h2>{service.title}</h2>
                <p>{service.description}</p>
                <div className="fo-service-card__tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>

    <section className="am-section fo-fit">
      <div className="am-wrap fo-fit__grid">
        <Reveal><div><Eyebrow>A flexible engagement</Eyebrow><h2 className="am-section__title">Start where you are.</h2></div></Reveal>
        <AnimatedFitCards />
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
            ['01', 'Security and privacy by design', 'We consider security, privacy and responsible data handling throughout the software development lifecycle—not only after a system is built.'],
            ['02', 'Data-protection considerations', 'Systems that process personal data are designed to support our clients’ obligations under the Personal Data Protection Act 2010 (Act 709), including appropriate access controls, data security, retention and responsible disclosure practices.'],
            ['03', 'Guided by recognised security standards', 'Our development and security practices are informed by relevant principles and controls from ISO/IEC 27001, including risk-based security, access management, data protection and continuous improvement.'],
            ['04', 'Clear and honest assurance', 'We do not represent ourselves as ISO/IEC 27001 certified. Where formal certification, independent auditing or regulatory approval is required, we can work with the client and qualified third-party specialists to meet the project’s specific requirements.'],
          ].map(([n, title, text], i) => (
            <Reveal delay={(i % 2) * 70} key={n}>
              <article>
                <span>{n}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    <DocumentationHandover />
    <CTABand />
  </main>
);

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});

  const focusFirstInvalidField = (form: HTMLFormElement, errors: ContactFieldErrors) => {
    const fieldName = CONTACT_FIELD_NAMES.find((name) => name !== 'website' && errors[name]);
    if (!fieldName) return;
    const field = form.elements.namedItem(fieldName);
    if (field instanceof HTMLElement) field.focus();
  };

  const clearFieldError = (event: React.FormEvent<HTMLFormElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) return;
    const fieldName = target.name as ContactFieldName;
    if (!CONTACT_FIELD_NAMES.includes(fieldName)) return;
    setFieldErrors((current) => {
      if (!current[fieldName]) return current;
      const next = { ...current };
      delete next[fieldName];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setSubmitError('');
    setFieldErrors({});

    const validation = contactRequestSchema.safeParse(data);
    if (!validation.success) {
      const errors = getContactFieldErrors(validation.error);
      setFieldErrors(errors);
      setSubmitError(errors.form || 'Please check the highlighted fields and try again.');
      requestAnimationFrame(() => focusFirstInvalidField(form, errors));
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      });
      const result = await response.json().catch(() => null) as { errors?: ContactFieldErrors; message?: string } | null;
      if (!response.ok) {
        if (result?.errors) {
          setFieldErrors(result.errors);
          requestAnimationFrame(() => focusFirstInvalidField(form, result.errors || {}));
        }
        throw new Error(result?.message || `Form submission failed with status ${response.status}.`);
      }
      form.reset();
      setSent(true);
    } catch (error) {
      const message = error instanceof Error && error.message !== 'Failed to fetch'
        ? error.message
        : 'We could not reach the contact service. Please try again or email foundryops@protonmail.com directly.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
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
            <a href="mailto:foundryops@protonmail.com"><Icon name="mail" size={19} />foundryops@protonmail.com</a>
            <span><Icon name="map-pin" size={19} />Kuala Lumpur, Malaysia</span>
            <span><Icon name="globe" size={19} />Working with clients globally</span>
            <span><Icon name="messages-square" size={19} />Bahasa Malaysia &amp; English supported</span>
          </div>
          <div className="fo-contact__promise"><strong>What happens next?</strong><span>A short response within one business day. No hard sell, just a useful conversation.</span></div>
        </div>
        <div>
          {sent ? (
            <div className="am-form__done"><div className="am-form__donetick"><Icon name="check" size={30} stroke={2.6} /></div><h3>Message received.</h3><p>Thanks for reaching out. We’ll be in touch within one business day.</p></div>
          ) : (
            <form className="am-form" onSubmit={handleSubmit} onInput={clearFieldError}>
              <p hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" maxLength={200} /></label></p>
              <div className="am-form__row">
                <label>Your name
                  <input name="name" required minLength={2} maxLength={100} placeholder="Jane Smith" aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined} />
                  {fieldErrors.name && <span className="am-form__field-error" id="contact-name-error">{fieldErrors.name}</span>}
                </label>
                <label>Company
                  <input name="business" maxLength={120} placeholder="Company name" aria-invalid={Boolean(fieldErrors.business)} aria-describedby={fieldErrors.business ? 'contact-business-error' : undefined} />
                  {fieldErrors.business && <span className="am-form__field-error" id="contact-business-error">{fieldErrors.business}</span>}
                </label>
              </div>
              <label>Work email
                <input name="email" required type="email" maxLength={254} placeholder="jane@company.com" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined} />
                {fieldErrors.email && <span className="am-form__field-error" id="contact-email-error">{fieldErrors.email}</span>}
              </label>
              <label>What can we help you build?
                <select name="project-type" defaultValue="" required aria-invalid={Boolean(fieldErrors['project-type'])} aria-describedby={fieldErrors['project-type'] ? 'contact-project-type-error' : undefined}>
                  <option value="" disabled>Select a project type</option><option>Web application</option><option>Business system</option><option>Mobile product</option><option>API or integration</option><option>AI and automation</option><option>Modernisation and support</option><option>Not sure yet</option>
                </select>
                {fieldErrors['project-type'] && <span className="am-form__field-error" id="contact-project-type-error">{fieldErrors['project-type']}</span>}
              </label>
              <label>Tell us a little about it
                <textarea name="message" rows={5} required minLength={10} maxLength={5_000} placeholder="What are you trying to improve, launch, or replace?" aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined} />
                {fieldErrors.message && <span className="am-form__field-error" id="contact-message-error">{fieldErrors.message}</span>}
              </label>
              {submitError && <p className="am-form__error" role="alert">{submitError}</p>}
              <Button variant="primary" iconEnd="arrow-right" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending enquiry…' : 'Send project enquiry'}</Button>
              <p className="am-form__fine">Your information is only used to respond to this enquiry.</p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};
