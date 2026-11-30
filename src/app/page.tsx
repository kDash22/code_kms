import { BackToTop } from '../components/features/back-to-top';
import { FooterReveal } from '../components/features/footer-reveal';
import { SiteMenu } from '../components/features/site-menu';
import { SmoothScroll } from '../components/features/smooth-scroll';
import { ExperienceEffects, Hero } from '../components/features/hero';
import { PhaseSummary, Timeline } from '../components/features/timeline';
import { Audience, Collaboration, Partners, Purpose, SiteFooter } from '../components/features/event-sections';
import { Translator } from '../components/features/translator';
import { ui } from '../../data/interface';
import { signalIntroBootstrap } from '../lib/signal-intro';

export default function HomePage() {
  return (
    <>
      <script id="signal-lock-bootstrap" dangerouslySetInnerHTML={{ __html: signalIntroBootstrap }} />
      <div className="signal-lock" id="signal-lock">
        <span className="signal-lock-fallback" aria-hidden="true">01010010 01010100 01001100</span>
        <canvas aria-hidden="true" />
      </div>
      <a className="skip-link" href="#main">{ui.skip}</a>
      <SiteMenu />
      <div className="page-content">
        <main id="main" tabIndex={-1}>
          <Hero />
          <PhaseSummary />
          <Timeline />
          <Purpose />
          <Audience />
          <Translator />
          <Collaboration />
          <Partners />
        </main>
        <SiteFooter />
      </div>
      <FooterReveal />
      <BackToTop />
      <ExperienceEffects />
      <SmoothScroll />
    </>
  );
}
