'use client';

import { useEffect, useRef, useState } from 'react';
import { event } from '../../../data/event';
import { featuredPhase, phases } from '../../../data/phases';
import { ui } from '../../../data/interface';

export function PhaseSummary() {
  return (
    <div className="phase-summary wrap">
      <a href="#timeline" className="summary-title"><span aria-hidden="true" className="summary-marker">⌁</span>{ui.timeline}</a>
      {phases.slice(0, 2).map((phase) => (
        <a className="summary-phase" href={`#${phase.id}`} key={phase.id}>
          <span>{phase.label}</span><span className="status" data-status={phase.status.toLowerCase()}>{phase.status}</span>
        </a>
      ))}
    </div>
  );
}

const mapWidth = 560;
const mapHeight = 360;
const waypoints = phases.map((phase, index) => {
  const distance = index / Math.max(phases.length - 1, 1);
  const x = 65 + distance * 430;
  const y = 294 - distance * 208 - Math.sin(distance * Math.PI * 2) * 54;
  return { ...phase, step: String(index + 1).padStart(2, '0'), x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
});
const route = waypoints.map(({ x, y }, index) => {
  const previous = waypoints[index - 1];
  if (!previous) return `M ${x} ${y}`;
  const middle = ((x + previous.x) / 2).toFixed(2);
  return `C ${middle} ${previous.y} ${middle} ${y} ${x} ${y}`;
}).join(' ');

export function Timeline() {
  const list = useRef<HTMLOListElement>(null);
  const [visible, setVisible] = useState<string | null>(featuredPhase?.id ?? null);
  const progress = useRef<SVGPathElement>(null);
  useEffect(() => {
    const phaseList = list.current;
    const path = progress.current;
    if (!phaseList || !path) return;

    let frame = 0;
    let visible = false;
    let lastOffset = -1;
    const drawRoute = () => {
      frame = 0;
      const { top, height } = phaseList.getBoundingClientRect();
      const viewport = window.innerHeight;
      const start = viewport * .78;
      const distance = height + viewport * .23;
      const offset = 1 - Math.max(0, Math.min(1, (start - top) / distance));
      if (offset !== lastOffset) {
        path.style.setProperty('--route-offset', String(offset));
        lastOffset = offset;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(drawRoute);
    };
    const scroll = () => { if (visible) schedule(); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const resize = new ResizeObserver(schedule);
    observer.observe(phaseList);
    resize.observe(phaseList);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    const cards = list.current?.querySelectorAll<HTMLElement>('[data-phase]');
    if (!cards) return;
    const observer = new IntersectionObserver((entries) => {
      const active = entries.filter((entry) => entry.isIntersecting).at(-1);
      if (active) setVisible(active.target.id);
    }, { rootMargin: '-20% 0px -40% 0px' });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function openLinkedPhase() {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.closest('.phase-list')) {
        const details = target.querySelector('details');
        if (details) details.open = true;
      }
    }
    openLinkedPhase();
    window.addEventListener('hashchange', openLinkedPhase);
    return () => window.removeEventListener('hashchange', openLinkedPhase);
  }, []);

  return (
    <section className="section timeline-shell" id="timeline" tabIndex={-1} aria-labelledby="timeline-heading">
      <div className="wrap timeline">
        <div className="timeline-overview">
          <div className="section-intro">
            <p className="eyebrow">{ui.timeline}</p>
            <h2 id="timeline-heading">{ui.timelineTitle}</h2>
            <p className="section-description">{ui.timelineSummary}</p>
          </div>
          <nav className="phase-map" aria-label={ui.routeLabel}>
            <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} aria-hidden="true">
              <path d={route} className="route-base" />
              <path ref={progress} d={route} pathLength={1} className="route-progress" />
            </svg>
            {waypoints.map(({ id, label, step, x, y, status }) => (
              <a key={id} href={`#${id}`} className="waypoint" aria-label={`${step}. ${label} (${status})`}
                aria-current={visible === id ? 'step' : undefined}
                style={{ left: `${(x / mapWidth * 100).toFixed(2)}%`, top: `${(y / mapHeight * 100).toFixed(2)}%` }}
                onClick={() => {
                  const details = document.getElementById(id)?.querySelector('details');
                  if (details) details.open = true;
                }}>
                {step}
              </a>
            ))}
          </nav>
        </div>
        <ol className="phase-list" ref={list}>
          {phases.map((phase, index) => (
            <li className="phase-card" key={phase.id} id={phase.id} data-phase data-active={visible === phase.id}>
              <details name="rtl-event-phases" open={phase.id === featuredPhase?.id}>
                <summary>
                  <span className="phase-label"><span className="phase-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{phase.label}</span>
                  <span className="phase-meta"><span className="phase-date">{phase.date}</span>
                    <span className="status" data-status={phase.status.toLowerCase()}>{phase.status}</span>
                    <span className="phase-plus" aria-hidden="true" />
                  </span>
                </summary>
                <div className="phase-detail">
                  <p>{phase.detail}</p>
                  {phase.status === 'Closed' && <button className="button button-small button-ghost" disabled>Applications closed</button>}
                  {phase.status === 'Open' && phase.url && <a className="button button-small button-primary" href={phase.url}>Register for {event.shortName}</a>}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
