'use client';

import { useEffect, useRef, useState } from 'react';
import { event, universities } from '../../../data/event';

export function UniversityNetwork() {
  const network = useRef<HTMLDivElement>(null);
  const [visited, setVisited] = useState<ReadonlySet<string>>(() => new Set());
  const [handshake, setHandshake] = useState(false);
  const complete = visited.size === universities.length;

  useEffect(() => {
    if (!complete || handshake) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const revealIfReduced = () => { if (motion.matches) setHandshake(true); };
    motion.addEventListener('change', revealIfReduced);
    const fallback = window.setTimeout(() => setHandshake(true), 1300);
    return () => {
      motion.removeEventListener('change', revealIfReduced);
      window.clearTimeout(fallback);
    };
  }, [complete, handshake]);

  function touchCampus(abbreviation: string) {
    if (visited.has(abbreviation)) return;
    const next = new Set(visited).add(abbreviation);
    setVisited(next);
    if (next.size === universities.length && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setHandshake(true);
    }
  }

  useEffect(() => {
    const diagram = network.current;
    if (!diagram || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const entryThreshold = .4;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < entryThreshold) return;
      diagram.dataset.arriving = '';
      observer.disconnect();
    }, { threshold: entryThreshold });
    observer.observe(diagram);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="university-network" ref={network} data-handshake={complete || undefined}>
      <ul className="network-contributors" aria-label="Contributing universities">
        {universities.map(({ abbreviation, name, role }) => (
          <li className="network-contributor" key={abbreviation}>
            <button
              type="button"
              className="network-mark"
              aria-label={name}
              aria-pressed={visited.has(abbreviation)}
              onClick={() => touchCampus(abbreviation)}
            >
              <span>{abbreviation}</span>
            </button>
            <h3>{name}</h3>
            <p>{role}</p>
          </li>
        ))}
      </ul>
      <div className="network-event">
        <div key={complete ? "pulses-handshake" : "pulses-entry"} className="network-pulses" aria-hidden="true">
          {universities.map(({ abbreviation }) => <span key={abbreviation} />)}
        </div>
        <span className="sr-only">{event.name}</span>
        <span key={complete ? "hub-handshake" : "hub-entry"} className="network-hub" aria-hidden="true"
          onAnimationStart={(event) => {
            if (complete && event.animationName === 'network-hub-signal') setHandshake(true);
          }}>{event.shortName}<b>{event.edition}</b></span>
      </div>
      <p className="network-handshake" role="status">{handshake ? "Handshake complete" : ""}</p>
    </div>
  );
}
