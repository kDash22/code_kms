'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { careerPaths } from '../../../data/explore';

export function CareerExplorer({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let scrollStep = 0;
    let pinTop = 0;
    let travel = 0;

    const updatePath = () => {
      frame = 0;
      if (!travel) return;
      const distance = Math.max(0, pinTop - track.getBoundingClientRect().top);
      const next = Math.min(careerPaths.length - 1, Math.floor(distance / travel * careerPaths.length));
      // Keep a manual selection until scrolling reaches a different step.
      if (next === scrollStep) return;
      scrollStep = next;
      setSelected(next);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updatePath);
    };

    const measure = () => {
      pinTop = Number.parseFloat(getComputedStyle(stage).top);
      const fits = stage.offsetHeight + pinTop + 12 <= window.innerHeight;
      track.toggleAttribute('data-scroll', !reducedMotion.matches && fits);
      travel = track.clientHeight - stage.offsetHeight;
      schedule();
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(stage);
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    reducedMotion.addEventListener('change', measure);

    return () => {
      sizes.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      reducedMotion.removeEventListener('change', measure);
      track.removeAttribute('data-scroll');
    };
  }, []);

  return (
    <div className="career-track" ref={trackRef}>
      <div className="career-stage" ref={stageRef}>
        {children}
        <div className="career-explorer">
          <div className="career-intro">
            <h3>What do you enjoy doing?</h3>
            <div className="career-options" role="group" aria-label="Pick an interest">
              {careerPaths.map(({ interest }, index) => (
                <button type="button" key={interest} aria-pressed={index === selected} onClick={() => setSelected(index)}>
                  <span aria-hidden="true">{index === selected ? '1' : '0'}</span>{interest}
                </button>
              ))}
            </div>
          </div>
          <div className="career-result" aria-live="polite" aria-atomic="true">
            {careerPaths.map((route, index) => (
              <div className="career-path" key={route.path} aria-hidden={index !== selected}>
                <p className="eyebrow">A path to explore</p>
                <h4>{route.path}</h4>
                <dl>
                  <div><dt>Try this first</dt><dd>{route.firstStep}</dd></div>
                  <div><dt>Ask a mentor</dt><dd>{route.question}</dd></div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
