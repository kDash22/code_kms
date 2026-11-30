import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { FooterTransmission } from './footer-transmission';
import { CareerExplorer } from './career-explorer';
import { PartnerCarousel } from './partner-carousel';
import { SocialIcon } from './social-icon';
import { UniversityNetwork } from './university-network';
import { event, navigation, partners } from '../../../data/event';
import { ui } from '../../../data/interface';

export function Purpose() {
  return (
    <section className="section purpose" id="about" tabIndex={-1} aria-labelledby="purpose-heading">
      <div className="wrap purpose-inner">
        <div>
          <p className="eyebrow">{event.purpose.label}</p>
          <h2 id="purpose-heading">{event.purpose.heading}</h2>
        </div>
        <div className="purpose-description">
          <p className="section-description">{event.purpose.body}</p>
          <a href="#audience" className="button purpose-action">Explore your options</a>
          <figure className="purpose-window">
            <picture>
              <source media="(max-width: 710px)" srcSet="/purpose/mentoring-small.webp" />
              <img src="/purpose/mentoring.webp" width={1120} height={630} decoding="async" fetchPriority="low"
                alt="Illustration of Sri Lankan university students and a mentor discussing a project around a laptop." />
            </picture>
          </figure>
        </div>
      </div>
    </section>
  );
}

export function Audience() {
  return (
    <section className="section wrap audience" id="audience" tabIndex={-1} aria-labelledby="audience-heading">
      <CareerExplorer>
        <div className="audience-heading">
          <p className="eyebrow">{ui.audience}</p>
          <h2 id="audience-heading">Find your starting point.</h2>
        </div>
      </CareerExplorer>
      <div className="audience-cards">
        {event.audiences.map(({ label, title, detail }) => (
          <article className="audience-card" key={label}>
            <p className="eyebrow">{label}</p>
            <h3>{title}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Collaboration() {
  return (
    <section className="section collaboration" id="collaboration" tabIndex={-1} aria-labelledby="collaboration-heading">
      <div className="wrap collaboration-inner">
        <div className="section-intro">
          <p className="eyebrow">{ui.collaboration}</p>
          <h2 id="collaboration-heading" className="collaboration-heading">
            {event.collaboration.prefix} <em>{event.collaboration.accent}</em> {event.collaboration.suffix}
          </h2>
          <p className="section-description">{event.collaboration.detail}</p>
        </div>
        <UniversityNetwork />
      </div>
    </section>
  );
}

export function Partners() {
  const slides = partners.map(({ slug, mark, name }) => {
    const base = `/logos/${slug}`;
    const path = ['webp', 'svg'].map((format) => `${base}.${format}`)
      .find((asset) => existsSync(join(process.cwd(), 'public', asset)));
    return { name, mark, path };
  });

  return (
    <section className="section partner-band" id="partners" tabIndex={-1} aria-labelledby="partners-heading">
      <div className="wrap">
        <h2 className="section-small-heading" id="partners-heading">{event.partnersTitle}</h2>
        <PartnerCarousel partners={slides} />
      </div>
    </section>
  );
}

export function SiteFooter() {
  const explore = navigation.filter(({ id }) => id === 'timeline' || id === 'about' || id === 'audience');
  const community = navigation.filter(({ id }) => id === 'collaboration' || id === 'partners');
  const socials = event.socials.filter(({ url }) => url);

  return (
    <footer className="site-footer" id="contact" tabIndex={-1}>
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-feature">
            <p className="footer-event"><span aria-hidden="true">&gt;_</span> {event.name}</p>
            <p className="footer-title">{event.tagline}</p>
            <a className="footer-lab" href="#translator">{event.secondaryAction}<span aria-hidden="true">↗</span></a>
          </div>
          <nav className="footer-navigation" aria-label="Footer">
            <div>
              <h2>Explore</h2>
              <ul>
                {explore.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
              </ul>
            </div>
            <div>
              <h2>Community</h2>
              <ul>
                {community.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
              </ul>
            </div>
            {socials.length > 0 && (
              <div>
                <h2>Contact</h2>
                <ul className="footer-contact-list" aria-label="Contact channels">
                  {socials.map(({ id, label, url }) => (
                    <li key={id}>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        <SocialIcon id={id} />
                        <span>{label}</span>
                        <span className="footer-external" aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>{event.copyright}</span>
          <FooterTransmission />
        </div>
      </div>
    </footer>
  );
}
