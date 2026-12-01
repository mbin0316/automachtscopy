import React, { useEffect, useRef, useState } from 'react';
import { CTABand } from './sections';
import { Eyebrow, Reveal } from './primitives';
import { Icon } from './Icon';

interface WorkImage {
  src: string;
  alt: string;
  label: string;
  detail: string;
  device?: 'iphone-17-pro';
  colorScheme?: 'light' | 'dark';
}

interface PortfolioProject {
  number: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  cover: string;
  website?: string;
  images: WorkImage[];
}

const RENTLAH_IMAGES: WorkImage[] = [
  {
    src: '/works/rentlahcar/customer-home.png',
    alt: 'Rentlah customer homepage with a Kuala Lumpur hero and car rental search form',
    label: 'Customer experience',
    detail: 'Location and date-led rental search',
  },
  {
    src: '/works/rentlahcar/fleet-search.png',
    alt: 'Rentlah fleet page with search filters, sorting, and vehicle cards',
    label: 'Fleet discovery',
    detail: 'Search, filtering, sorting, and live inventory',
  },
  {
    src: '/works/rentlahcar/booking-flow.png',
    alt: 'Rentlah booking page with rental dates, driver information, cover, and price summary',
    label: 'Booking workflow',
    detail: 'Driver details, availability, cover, and pricing',
  },
  {
    src: '/works/rentlahcar/payment-checkout.png',
    alt: 'Rentlah payment checkout overlay with card entry and price summary',
    label: 'Payment checkout',
    detail: 'Integrated payment collection experience',
  },
  {
    src: '/works/rentlahcar/payment-authentication.png',
    alt: 'Rentlah payment authentication step in a test environment',
    label: 'Payment verification',
    detail: 'Secure payment authentication flow',
  },
  {
    src: '/works/rentlahcar/operations-portal.png',
    alt: 'Rentlah administration portal showing booking status, pickup, return, and payment information',
    label: 'Operations portal',
    detail: 'Booking, vehicle, customer, and rental management',
  },
];

const VEHICLEPROVE_IMAGES: WorkImage[] = [
  {
    src: '/works/vehicleprove/comparison-preview.png',
    alt: 'VehicleProve web app comparing check-in and check-out photos of a Toyota with a split-view slider',
    label: 'AI photo inspection',
    detail: 'Compare check-in and check-out photos and review possible new damage',
  },
  {
    src: '/works/vehicleprove/dashboard.webp',
    alt: 'VehicleProve web dashboard showing fleet status, inspections, costs, and renewal reminders',
    label: 'Fleet dashboard',
    detail: 'Vehicle status, inspections, costs, and upcoming renewals',
  },
  {
    src: '/works/vehicleprove/report.webp',
    alt: 'VehicleProve web inspection report with photos recorded around a vehicle',
    label: 'Inspection report',
    detail: 'Review photographed vehicle condition in a sealed report',
  },
  {
    src: '/works/vehicleprove/guided-camera.webp',
    alt: 'VehicleProve mobile app guiding a photo of the front-right corner of a car',
    label: 'Guided photo capture',
    detail: 'Capture the required vehicle angles on a phone',
    device: 'iphone-17-pro',
    colorScheme: 'dark',
  },
  {
    src: '/works/vehicleprove/condition-summary.webp',
    alt: 'VehicleProve mobile inspection summary showing damage marked around a car',
    label: 'Condition summary',
    detail: 'Review inspection findings before sealing the report',
    device: 'iphone-17-pro',
  },
];

const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    number: '01',
    title: 'Rentlah',
    subtitle: 'Car rental management',
    category: 'Custom web application',
    description: 'A connected customer booking and fleet operations platform for managing vehicles, reservations, payments, and active rentals.',
    cover: '/works/rentlahcar/customer-home.png',
    images: RENTLAH_IMAGES,
  },
  {
    number: '02',
    title: 'VehicleProve',
    subtitle: 'AI photo inspection & fleet maintenance',
    category: 'Web & mobile application',
    description: 'AI photo inspection with guided photo capture, damage detection for your team to review, sealed reports, and fleet maintenance reminders.',
    cover: '/works/vehicleprove/comparison-preview.png',
    website: 'https://vehicleprove.com/',
    images: VEHICLEPROVE_IMAGES,
  },
];

const lockDocumentScroll = () => {
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  return () => { document.body.style.overflow = previousOverflow; };
};

const WorkScreenshot: React.FC<{ image: WorkImage; thumbnail?: boolean }> = ({ image, thumbnail = false }) => {
  if (!image.device) return <img src={image.src} alt={thumbnail ? '' : image.alt} loading={thumbnail ? 'lazy' : undefined} />;

  return (
    <div className={`fo-iphone ${image.colorScheme === 'dark' ? 'fo-iphone--dark' : ''} ${thumbnail ? 'fo-iphone--thumbnail' : ''}`}>
      <i className="fo-iphone__action" aria-hidden="true" />
      <i className="fo-iphone__volume" aria-hidden="true" />
      <i className="fo-iphone__power" aria-hidden="true" />
      <div className="fo-iphone__screen">
        <div className="fo-iphone__statusbar" aria-hidden="true">
          <span>9:41</span>
          <span className="fo-iphone__indicators">
            <svg viewBox="0 0 18 12" fill="currentColor"><path d="M1 8h3v4H1zm4-2h3v6H5zm4-3h3v9H9zm4-3h3v12h-3z" /></svg>
            <svg viewBox="0 0 18 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M1 4a12 12 0 0 1 16 0M4 7a7.5 7.5 0 0 1 10 0M7 10a3 3 0 0 1 4 0" /><circle cx="9" cy="12.5" r=".9" fill="currentColor" stroke="none" /></svg>
            <svg viewBox="0 0 26 13" fill="currentColor"><rect x=".5" y="1" width="21" height="11" rx="3" fill="none" stroke="currentColor" /><rect x="2.5" y="3" width="17" height="7" rx="1.5" /><path d="M23 4v5c3 0 3-5 0-5" /></svg>
          </span>
        </div>
        <span className="fo-iphone__island" aria-hidden="true" />
        <img className="fo-iphone__image" src={image.src} alt={thumbnail ? '' : `${image.alt}, displayed in an iPhone 17 Pro frame`} loading={thumbnail ? 'lazy' : undefined} />
        <div className="fo-iphone__home" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
};

export const WorksPage: React.FC = () => {
  const [activeProject, setActiveProject] = useState<number | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const project = activeProject === null ? null : PORTFOLIO_PROJECTS[activeProject];

  const openGallery = (projectIndex: number, opener: HTMLButtonElement) => {
    openerRef.current = opener;
    setActiveProject(projectIndex);
    setActiveImage(0);
  };

  const closeGallery = () => {
    setActiveProject(null);
    requestAnimationFrame(() => openerRef.current?.focus());
  };

  const moveImage = (direction: number) => {
    if (!project) return;
    setActiveImage((current) => (current + direction + project.images.length) % project.images.length);
  };

  useEffect(() => {
    if (activeProject === null) return undefined;

    const restoreDocumentScroll = lockDocumentScroll();
    const imageCount = PORTFOLIO_PROJECTS[activeProject].images.length;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProject(null);
        requestAnimationFrame(() => openerRef.current?.focus());
      }
      if (event.key === 'ArrowLeft') {
        setActiveImage((current) => (current - 1 + imageCount) % imageCount);
      }
      if (event.key === 'ArrowRight') {
        setActiveImage((current) => (current + 1) % imageCount);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      restoreDocumentScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeProject]);

  return (
    <main className="am-page fo-works" id="main-content">
      <section className="fo-pagehero fo-works-hero">
        <div className="fo-pagehero__grid" aria-hidden="true" />
        <div className="am-wrap">
          <Reveal><Eyebrow ondark>Our Works</Eyebrow></Reveal>
          <Reveal delay={70}><h1>Our portfolio of{' '}<br /><span>software projects.</span></h1></Reveal>
          <Reveal delay={130}><p>Explore web applications, business systems, and digital products designed and developed by FoundryOps.</p></Reveal>
        </div>
      </section>

      <section className="am-section fo-portfolio" aria-labelledby="portfolio-heading">
        <div className="am-wrap">
          <Reveal>
            <div className="fo-portfolio__head">
              <div><Eyebrow>Portfolio projects</Eyebrow><h2 id="portfolio-heading" className="am-section__title am-section__title--ondark">Projects we<br />have built.</h2></div>
              <p>Select a project to view screenshots from the application and explore its interface in more detail.</p>
            </div>
          </Reveal>

          <div className="fo-portfolio__grid">
            {PORTFOLIO_PROJECTS.map((item, projectIndex) => (
              <Reveal key={item.title} delay={projectIndex * 70}>
                <article className="fo-portfolio-card">
                <button
                  className="fo-portfolio-card__gallery"
                  type="button"
                  onClick={(event) => openGallery(projectIndex, event.currentTarget)}
                  aria-label={`Open the ${item.title} ${item.subtitle} gallery with ${item.images.length} images`}
                >
                  <span className="fo-portfolio-card__masthead" aria-hidden="true">
                    <span className="fo-portfolio-card__icon"><Icon name="panels-top-left" size={25} stroke={2.2} /></span>
                  </span>
                  <span className="fo-portfolio-card__visual">
                    <img src={item.cover} alt="" />
                    <span className="fo-portfolio-card__action" aria-hidden="true"><Icon name="arrow-up-right" size={30} stroke={1.8} /></span>
                  </span>
                  <span className="fo-portfolio-card__body">
                    <small>{item.category}</small>
                    <strong className={item.title.length > 10 ? 'fo-portfolio-card__title--long' : undefined}>{item.title}</strong>
                    <em>{item.subtitle}</em>
                    <span className="fo-portfolio-card__description">{item.description}</span>
                    <span className="fo-portfolio-card__view">View gallery <Icon name="arrow-right" size={24} stroke={1.8} /></span>
                  </span>
                </button>
                {item.website && <a className="fo-portfolio-card__website" href={item.website} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${item.title} website (opens in a new tab)`}>{new URL(item.website).hostname}<Icon name="arrow-up-right" size={18} /></a>}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTABand sub="Have a product, platform, or operational system in mind? Let’s make the next project yours." />

      {project && (
        <div
          className="fo-work-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="work-gallery-title"
          onMouseDown={(event) => { if (event.target === event.currentTarget) closeGallery(); }}
        >
          <div className="fo-work-lightbox__panel">
            <div className="fo-work-lightbox__bar">
              <span id="work-gallery-title"><strong>{project.number}</strong>{project.title} / {project.subtitle}</span>
              <button ref={closeButtonRef} type="button" onClick={closeGallery} aria-label="Close portfolio gallery"><Icon name="x" size={24} /></button>
            </div>

            <div className="fo-work-lightbox__stage">
              <button className="fo-work-lightbox__arrow fo-work-lightbox__arrow--previous" type="button" onClick={() => moveImage(-1)} aria-label="Previous image"><Icon name="chevron-left" size={24} /></button>
              <div className={`fo-work-lightbox__canvas ${project.images[activeImage].device ? 'fo-work-lightbox__canvas--device' : ''}`}>
                <WorkScreenshot image={project.images[activeImage]} />
              </div>
              <button className="fo-work-lightbox__arrow fo-work-lightbox__arrow--next" type="button" onClick={() => moveImage(1)} aria-label="Next image"><Icon name="chevron-right" size={24} /></button>
            </div>

            <div className="fo-work-lightbox__footer">
              <div className="fo-work-lightbox__caption" aria-live="polite">
                <strong>{String(activeImage + 1).padStart(2, '0')} / {String(project.images.length).padStart(2, '0')}</strong>
                <span><b>{project.images[activeImage].label}</b>{project.images[activeImage].detail}</span>
              </div>
              <div className="fo-work-lightbox__thumbs" aria-label="Choose a portfolio image" style={{ gridTemplateColumns: `repeat(${project.images.length}, minmax(0, 1fr))` }}>
                {project.images.map((image, imageIndex) => (
                  <button
                    key={image.src}
                    className={imageIndex === activeImage ? 'is-active' : ''}
                    type="button"
                    onClick={() => setActiveImage(imageIndex)}
                    aria-label={`View ${image.label}`}
                    aria-current={imageIndex === activeImage ? 'true' : undefined}
                  >
                    <WorkScreenshot image={image} thumbnail />
                    <span>{String(imageIndex + 1).padStart(2, '0')}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
