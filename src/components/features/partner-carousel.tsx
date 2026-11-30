'use client';

import Image from 'next/image';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { ui } from '../../../data/interface';

type Partner = { name: string; mark: string; path?: string };
type Drag = { pointer: number; start: number; last: number; origin: number; velocity: number };

const cruiseSpeed = -1.2;
const easing = 0.05;
const hoverDelay = 400;
const labels = ui.partnerCarousel;

export function PartnerCarousel({ partners }: { partners: readonly Partner[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLUListElement>(null);
  const motion = useRef({ width: 0, offset: 0, speed: cruiseSpeed, hovered: false, lastMove: 0 });
  const drag = useRef<Drag | null>(null);
  const keyboardFocused = useRef(false);

  function paint() {
    const state = motion.current;
    const strip = track.current;
    if (!strip || !state.width) return;
    const cycle = -state.offset % state.width;
    const position = (cycle + state.width) % state.width;
    strip.style.transform = `translate3d(${-state.width - position}px, 0, 0)`;
  }

  useEffect(() => {
    const clip = viewport.current;
    const logos = firstSet.current;
    const strip = track.current;
    if (!clip || !logos || !strip) return;

    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const state = motion.current;
    let visible = false;
    let frame = 0;

    function update(now: number) {
      if (!drag.current) {
        const hoverAtRest = state.hovered && now - state.lastMove >= hoverDelay;
        const target = keyboardFocused.current || hoverAtRest ? 0 : cruiseSpeed;
        state.speed += (target - state.speed) * easing;
        if (Math.abs(state.speed) < 0.001) state.speed = 0;
        state.offset += state.speed;
      }
      paint();
      frame = requestAnimationFrame(update);
    }

    function syncAnimation() {
      if (preference.matches || !visible) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        frame = requestAnimationFrame(update);
      }
    }

    function measure() {
      if (!logos || preference.matches) return;
      const width = logos.getBoundingClientRect().width;
      if (!width || width === state.width) return;
      const scale = state.width ? width / state.width : 1;
      state.offset *= scale;
      if (drag.current) drag.current.origin = state.offset - (drag.current.last - drag.current.start);
      state.width = width;
      paint();
    }

    function syncPreference() {
      if (!clip || !strip) return;
      if (preference.matches) {
        delete clip.dataset.animated;
        delete clip.dataset.dragging;
        drag.current = null;
        strip.style.removeProperty('transform');
      } else {
        clip.scrollLeft = 0;
        clip.dataset.animated = 'true';
        measure();
        paint();
      }
      syncAnimation();
    }

    const resize = new ResizeObserver(measure);
    resize.observe(logos);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    }, { rootMargin: '80px' });
    observer.observe(clip);
    preference.addEventListener('change', syncPreference);
    syncPreference();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      preference.removeEventListener('change', syncPreference);
    };
  }, []);

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    const clip = event.currentTarget;
    if (!clip.dataset.animated || event.button !== 0 || !event.isPrimary) return;
    const state = motion.current;
    keyboardFocused.current = false;
    drag.current = { pointer: event.pointerId, start: event.clientX, last: event.clientX, origin: state.offset, velocity: 0 };
    clip.setPointerCapture(event.pointerId);
    clip.dataset.dragging = 'true';
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const state = motion.current;
    if (event.pointerType === 'mouse') state.lastMove = performance.now();
    const active = drag.current;
    if (!active || active.pointer !== event.pointerId) return;
    active.velocity = active.velocity * 0.7 + (event.clientX - active.last) * 0.3;
    active.last = event.clientX;
    state.speed = active.velocity;
    state.offset = active.origin + (event.clientX - active.start);
    paint();
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    const state = motion.current;
    state.speed = event.type === 'pointercancel' ? 0 : drag.current.velocity;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function browseWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    keyboardFocused.current = true;
    const clip = event.currentTarget;
    const step = clip.clientWidth * 0.65 * (event.key === 'ArrowRight' ? 1 : -1);
    if (!clip.dataset.animated) {
      clip.scrollBy({ left: step, behavior: 'instant' });
      return;
    }
    motion.current.speed = 0;
    motion.current.offset -= step;
    paint();
  }

  return (
    <div className="partner-carousel">
      <p id="partner-keyboard-guide" className="sr-only">{labels.keyboardGuide}</p>
      <div className="partner-viewport" ref={viewport} role="group" tabIndex={0} aria-label={labels.name}
        aria-describedby="partner-keyboard-guide" onKeyDown={browseWithKeyboard}
        onFocus={(event) => { keyboardFocused.current = event.currentTarget.matches(':focus-visible'); }}
        onBlur={() => { keyboardFocused.current = false; }} id="partner-track" data-lenis-prevent-horizontal data-lenis-prevent-touch
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') {
            motion.current.hovered = true;
            motion.current.lastMove = performance.now();
          }
        }}
        onPointerLeave={() => { motion.current.hovered = false; }}
        onPointerDown={beginDrag} onPointerMove={moveDrag}
        onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <div className="partner-track" ref={track}>
          {[0, 1, 2].map((copy) => (
            <ul className="partner-set" key={copy} ref={copy === 0 ? firstSet : undefined}
              data-clone={copy > 0 || undefined} aria-hidden={copy > 0 || undefined}>
              {partners.map(({ name, mark, path }) => (
                <li className="partner-logo" key={name}>
                  {path
                    ? <Image src={path} alt={copy ? '' : name} width={235} height={60} unoptimized draggable={false} />
                    : <span className="logo-placeholder" aria-label={copy ? undefined : name}>{mark}</span>}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
