'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { event, navigation, partners, universities } from '../../../data/event';
import { featuredPhase, phases } from '../../../data/phases';
import { ui } from '../../../data/interface';
import { encodeBinary } from '../../lib/binary';
import { SocialIcon } from './social-icon';

type Section = (typeof navigation)[number]['id'];

export function BrandMark() {
  return (
    <svg className="brand-mark" width="36" height="30" viewBox="0 12 200 170" fill="none" aria-hidden="true">
      <g fill="currentColor">
        <path d="M127,175L196,175L186.12,158.03L126.49,169.78A27,27 0 0,1 127,175Z" />
        <path d="M126.04,167.85L182.78,152.28L174.41,137.9L124.16,162.95A27,27 0 0,1 126.04,167.85Z" />
        <path d="M123.22,161.22L171.35,132.63L163.11,118.47L120.11,156.99A27,27 0 0,1 123.22,161.22Z" />
        <path d="M118.74,155.56L159.87,112.9L150.45,96.71L114.63,152.3A27,27 0 0,1 118.74,155.56Z" />
        <path d="M112.92,151.29L146.44,89.82L133.67,67.88L108.1,149.24A27,27 0 0,1 112.92,151.29Z" />
        <path d="M106.19,148.72L127.66,57.54L105.69,19.78L100.99,148.02A27,27 0 0,1 106.19,148.72Z" />
        <path d="M99.01,148.02L94.31,19.78L72.34,57.54L93.81,148.72A27,27 0 0,1 99.01,148.02Z" />
        <path d="M91.9,149.24L66.33,67.88L53.56,89.82L87.08,151.29A27,27 0 0,1 91.9,149.24Z" />
        <path d="M85.37,152.3L49.55,96.71L40.13,112.9L81.26,155.56A27,27 0 0,1 85.37,152.3Z" />
        <path d="M79.89,156.99L36.89,118.47L28.65,132.63L76.78,161.22A27,27 0 0,1 79.89,156.99Z" />
        <path d="M75.84,162.95L25.59,137.9L17.22,152.28L73.96,167.85A27,27 0 0,1 75.84,162.95Z" />
        <path d="M73.51,169.78L13.88,158.03L4,175L73,175A27,27 0 0,1 73.51,169.78Z" />
      </g>
      <text className="brand-edition" x="100" y="173" textAnchor="middle" fontSize="22" fontWeight="800" letterSpacing="-0.5">{event.edition}</text>
    </svg>
  );
}

function HeaderBar({ children, onNavigate }: {
  children: ReactNode;
  onNavigate?: (section: Section) => void;
}) {
  return (
    <div className="header-inner">
      {children}
      <a href="#home" className="brand" aria-label={`${event.shortName}${event.edition} · ${event.name}`}
        onClick={onNavigate ? () => onNavigate('home') : undefined}>
        <BrandMark />
        <span>{event.shortName}</span>
      </a>
      <a href="#timeline" className="button button-small button-primary header-cta"
        onClick={onNavigate ? () => onNavigate('timeline') : undefined}>{event.primaryAction}</a>
    </div>
  );
}

const registration = phases.find(({ id }) => id === 'delegates');
const sampleByte = encodeBinary('R');
const previewPartners = partners.filter(({ slug }) => ['ieee-foundation', 'studpro', 'ieee-students'].includes(slug));

function PreviewContent({ section }: { section: Section }) {
  switch (section) {
    case 'home':
      return <div className="menu-event-mark">{event.titleLines.join(' ')} <b>{event.edition}</b></div>;
    case 'timeline':
      return featuredPhase && (
        <div className="menu-phase-preview">
          <span className="eyebrow">Featured phase</span>
          <strong>{featuredPhase.label}</strong>
          <span className="status" data-status={featuredPhase.status.toLowerCase()}>{featuredPhase.status}</span>
          <p>{featuredPhase.detail}</p>
        </div>
      );
    case 'about':
      return (
        <div className="menu-purpose-preview">
          <Image src="/purpose/mentoring-small.webp" alt="" width={640} height={360} unoptimized />
          <strong>{event.purpose.heading}</strong>
        </div>
      );
    case 'audience':
      return (
        <ul className="menu-audience-preview">
          {event.audiences.map(({ label, title }) => <li key={label}><span>{label}</span><strong>{title}</strong></li>)}
        </ul>
      );
    case 'translator':
      return (
        <div className="menu-byte-preview">
          <code>{[...sampleByte].map((bit, index) => <span key={index} data-set={bit === '1'}>{bit}</span>)}</code>
          <span className="menu-byte-arrow">↓</span>
          <strong>R</strong>
        </div>
      );
    case 'collaboration':
      return (
        <div className="menu-campus-preview">
          <ul>{universities.map(({ abbreviation }) => (
            <li key={abbreviation}><span className="menu-campus-code">{abbreviation}</span></li>
          ))}</ul>
        </div>
      );
    case 'partners':
      return (
        <ul className="menu-partner-preview">
          {previewPartners.map(({ slug, name }) => (
            <li key={slug}><Image src={`/logos/${slug}.webp`} alt={name} width={140} height={52} unoptimized /></li>
          ))}
        </ul>
      );
    case 'contact':
      return (
        <ul className="menu-contact-preview">
          {event.socials.map(({ id, label, handle }) => (
            <li key={id}>
              <SocialIcon id={id} />
              <div>
                <strong>{label}</strong>
                <span>{handle}</span>
              </div>
            </li>
          ))}
        </ul>
      );
  }
}

export function SiteMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const destination = useRef<Section | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Section>('home');
  const [preview, setPreview] = useState<Section>('home');
  const selected = navigation.find(({ id }) => id === preview) ?? navigation[0];

  useEffect(() => {
    let frame = 0;
    let lastGrowth = -1;
    const measure = () => {
      frame = 0;
      const growth = 1 - Math.min(1, Math.max(0, window.scrollY / 320));
      if (growth === lastGrowth) return;
      header.current?.style.setProperty('--brand-growth', String(growth));
      lastGrowth = growth;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  function showMenu() {
    const marker = window.innerHeight * .34;
    const section = navigation.findLast(({ id }) => {
      const element = document.getElementById(id);
      return element && element.getBoundingClientRect().top <= marker;
    });
    const current = section?.id ?? 'home';
    setActive(current);
    setPreview(current);
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
    setOpen(true);
  }

  function navigateFromMenu(id: Section) {
    destination.current = id;
    dialog.current?.close();
  }

  function handleMenuClose() {
    setOpen(false);
    if (destination.current) {
      document.getElementById(destination.current)?.focus({ preventScroll: true });
      destination.current = null;
    } else {
      trigger.current?.focus({ preventScroll: true });
    }
  }

  return (
    <header className="site-header" ref={header}>
      <HeaderBar>
        <button className="menu-toggle" type="button" ref={trigger} aria-haspopup="dialog" aria-controls="site-menu" aria-expanded={open} onClick={showMenu}>
          <span className="menu-bars" aria-hidden="true" />{ui.menu}
        </button>
      </HeaderBar>
      <dialog ref={dialog} id="site-menu" className="menu-dialog" data-lenis-prevent aria-labelledby="menu-heading" onClose={handleMenuClose}>
        <div className="menu-top">
          <HeaderBar onNavigate={navigateFromMenu}>
            <button type="button" className="menu-toggle" aria-label={ui.menuClose} onClick={() => dialog.current?.close()}>
              <span className="close-icon" aria-hidden="true" />{ui.close}
            </button>
          </HeaderBar>
        </div>
        <h2 id="menu-heading" className="sr-only">{ui.menuLabel}</h2>
        <div className="wrap">
          <div className="menu-body">
            <nav className="menu-links" aria-label="Page sections">
              {navigation.map(({ id, label }, index) => (
                <a key={id} href={`#${id}`} aria-current={id === active ? 'location' : undefined}
                  style={{ '--menu-index': index } as CSSProperties}
                  onFocus={() => setPreview(id)}
                  onPointerEnter={(event) => { if (event.pointerType !== 'touch') setPreview(id); }}
                  onClick={() => navigateFromMenu(id)}>
                  <span>{label}</span>
                  {id === 'timeline' && registration && (
                    <span className="menu-mobile-status">Registration {registration.status.toLowerCase()}</span>
                  )}
                </a>
              ))}
            </nav>
            {open && (
              <div className="menu-preview" aria-hidden="true">
                <div className="menu-preview-top"><BrandMark /><span>{selected.label}</span></div>
                <div key={preview} className="menu-preview-content" data-section={preview}>
                  <PreviewContent section={preview} />
                </div>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}
