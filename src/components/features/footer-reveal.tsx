'use client';

import { useEffect, useRef } from 'react';
import { event } from '../../../data/event';

const wheelQuietPeriod = 200;
const wheelThreshold = 120;
const touchThreshold = 52;
const highlightHold = 780;

export function FooterReveal() {
  const reveal = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = reveal.current;
    if (!panel) return;
    const revealPanel = panel;
    const body = document.body;
    const root = document.scrollingElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let distance = 0;
    let effort = 0;
    let armed = false;
    let highlighting = false;
    let releaseTimer = 0;
    let lastWheelAt = -Infinity;
    let lastTouchY: number | null = null;

    function atBottom() {
      return !!root && root.scrollHeight - root.clientHeight - root.scrollTop <= 2;
    }

    function reset() {
      window.clearTimeout(releaseTimer);
      distance = 0;
      effort = 0;
      armed = false;
      highlighting = false;
      delete body.dataset.footerPulling;
      delete body.dataset.footerHighlight;
      body.style.removeProperty('--footer-pull');
    }

    function beginGesture() {
      if (highlighting) return;
      reset();
      armed = !reduced.matches && atBottom() && !document.querySelector('dialog[open]');
    }

    function pull(delta: number, threshold: number, strength: number) {
      if (!armed || highlighting) return;
      if (delta <= 0 || !atBottom() || document.querySelector('dialog[open]')) {
        reset();
        return;
      }

      const previousEffort = effort;
      effort += delta;
      if (effort <= threshold) return;
      const excess = effort - Math.max(previousEffort, threshold);
      const limit = revealPanel.offsetHeight;
      if (!limit) return;

      distance = Math.min(limit, distance + excess * strength * (0.55 - 0.3 * distance / limit));
      body.dataset.footerPulling = '';
      body.style.setProperty('--footer-pull', `${distance}px`);
      if (distance >= limit) {
        highlighting = true;
        body.dataset.footerHighlight = '';
        window.clearTimeout(releaseTimer);
        releaseTimer = window.setTimeout(reset, highlightHold);
      }
    }

    function wheel(input: WheelEvent) {
      if (input.ctrlKey || Math.abs(input.deltaX) > Math.abs(input.deltaY) || !input.deltaY) return;
      const now = performance.now();
      if (now - lastWheelAt >= wheelQuietPeriod) beginGesture();
      lastWheelAt = now;
      const scale = input.deltaMode === 1 ? 16 : input.deltaMode === 2 ? window.innerHeight : 1;
      pull(input.deltaY * scale, wheelThreshold, 1);
      if (!distance || highlighting) return;
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(reset, wheelQuietPeriod);
    }

    function touchStart(input: TouchEvent) {
      lastTouchY = input.touches.length === 1 ? input.touches[0].clientY : null;
      if (lastTouchY !== null) beginGesture();
    }

    function touchMove(input: TouchEvent) {
      if (lastTouchY === null || input.touches.length !== 1) return;
      const current = input.touches[0].clientY;
      if (current === lastTouchY) return;
      pull(lastTouchY - current, touchThreshold, 3);
      lastTouchY = current;
    }

    function touchEnd() {
      lastTouchY = null;
      if (!highlighting) reset();
    }

    function scroll() {
      if (armed && !atBottom()) reset();
    }

    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchmove', touchMove, { passive: true });
    window.addEventListener('touchend', touchEnd, { passive: true });
    window.addEventListener('touchcancel', touchEnd, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    reduced.addEventListener('change', reset);

    return () => {
      reset();
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
      window.removeEventListener('touchend', touchEnd);
      window.removeEventListener('touchcancel', touchEnd);
      window.removeEventListener('scroll', scroll);
      reduced.removeEventListener('change', reset);
    };
  }, []);

  return (
    <div ref={reveal} className="footer-reveal" aria-hidden="true">
      <span>{event.titleLines.join(' ')} <b>{event.edition}</b></span>
    </div>
  );
}
