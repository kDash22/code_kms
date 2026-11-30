'use client';

import { useEffect, useRef, useState } from 'react';
import { HeroNetwork } from './hero-network';
import { SignalSculpture } from './signal-sculpture';
import { event } from '../../../data/event';
import { ui } from '../../../data/interface';
import { decodeBinary } from '../../lib/binary';

const codeLines = ['01010010', '01010100', '01001100'];
const signal = codeLines.join(' ');
const signalText = decodeBinary(signal).output ?? event.shortName;
const scrambleGlyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%+@?<>[]';
const titleLines = [...event.titleLines, event.edition].map((text) => Array.from(text.toUpperCase()));

function renderTitleLine(line: string[]) {
  return line.map((letter, index) => letter === ' ' ? letter : (
    <span className="hero-title-key" key={index}>
      <span className="hero-title-letter">{letter}</span>
      <span className="hero-title-scramble" aria-hidden="true" />
    </span>
  ));
}

function useTitleScramble() {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = title.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!heading || motion.matches) return;

    const root = document.documentElement;
    const keys = [...heading.querySelectorAll<HTMLElement>('.hero-title-key')].map((key, index) => ({
      key,
      letter: key.querySelector('.hero-title-letter')?.textContent,
      overlay: key.querySelector<HTMLElement>('.hero-title-scramble'),
      lockAt: 285 + index * 43,
    }));
    let frame = 0;
    let startedAt: number | undefined;
    let lastTick = -1;

    const observer = new MutationObserver(start);
    function finish() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const { key, overlay } of keys) {
        delete key.dataset.scrambling;
        if (overlay) overlay.textContent = '';
      }
    }

    function draw(now: number) {
      startedAt ??= now;
      const elapsed = now - startedAt;
      const tick = Math.floor(elapsed / 44);
      for (const [index, { key, letter, overlay, lockAt }] of keys.entries()) {
        if (elapsed >= lockAt) {
          if (key.hasAttribute('data-scrambling')) {
            delete key.dataset.scrambling;
            if (overlay) overlay.textContent = '';
          }
        } else if (overlay && tick !== lastTick) {
          const glyphIndex = (index * 17 + tick * 13 + (index + tick) ** 2 * 7) % scrambleGlyphs.length;
          const glyph = scrambleGlyphs[glyphIndex];
          overlay.textContent = glyph === letter ? scrambleGlyphs[(glyphIndex + 1) % scrambleGlyphs.length] : glyph;
          key.dataset.scrambling = '';
        }
      }
      lastTick = tick;
      if (elapsed < (keys.at(-1)?.lockAt ?? 0)) frame = requestAnimationFrame(draw);
      else finish();
    }

    function start() {
      const intro = root.dataset.signalLock;
      if (intro && intro !== 'revealing') return;
      observer.disconnect();
      draw(performance.now());
    }

    motion.addEventListener('change', finish);
    observer.observe(root, { attributes: true, attributeFilter: ['data-signal-lock'] });
    start();
    return () => {
      motion.removeEventListener('change', finish);
      finish();
    };
  }, []);

  return title;
}

export function Hero() {
  const title = useTitleScramble();
  const decodeTimer = useRef(0);
  const [signalState, setSignalState] = useState<'binary' | 'decoding' | 'decoded'>('binary');
  useEffect(() => () => window.clearTimeout(decodeTimer.current), []);

  function changeSignal() {
    if (signalState === 'decoding') return;
    if (signalState === 'decoded') {
      setSignalState('binary');
      return;
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSignalState('decoded');
      return;
    }
    setSignalState('decoding');
    decodeTimer.current = window.setTimeout(() => setSignalState('decoded'), 650);
  }

  return (
    <section id="home" tabIndex={-1} className="hero" aria-labelledby="event-title">
      <HeroNetwork />
      <div className="wrap hero-main">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">{event.category}</p>
          <h1 ref={title} id="event-title" aria-label={event.name}>
            {event.titleLines.map((line, index) => (
              <span key={line} className="hero-title-line" aria-hidden="true">
                {renderTitleLine(titleLines[index])}
                {index === event.titleLines.length - 1 && <> <em>{renderTitleLine(titleLines[event.titleLines.length])}</em></>}
              </span>
            ))}
          </h1>
          <p className="hero-tagline">{event.tagline}</p>
          <p className="hero-description">{event.introduction}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#timeline">{event.primaryAction}</a>
            <a className="button button-ghost" href="#translator">{event.secondaryAction}</a>
          </div>
        </div>
        <div className="hero-instrument">
          <div className="hero-scene" data-signal={signalState}>
            <div className="scene-dot scene-dot-top" aria-hidden="true" />
            <div className="scene-dot scene-dot-bottom" aria-hidden="true" />
            <SignalSculpture signal={signalState} introBytes={codeLines} introText={signalText} />
          </div>
          <div className="hero-signal">
            <button className="signal-control" type="button" aria-disabled={signalState === 'decoding' || undefined}
              onClick={changeSignal}>
              <span aria-hidden="true" className="signal-glyph"><i /><i /><i /><i /></span>
              {signalState === 'decoded' ? ui.resetSignal : signalState === 'decoding' ? ui.decodingSignal : ui.decodeSignal}
            </button>
            <output className="signal-code" aria-label={ui.signal} aria-live="polite" data-decoded={signalState === 'decoded'}>
              {signalState === 'decoded' ? signalText : signal}
            </output>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExperienceEffects() {
  const cursor = useRef<HTMLDivElement>(null);
  const [rain, setRain] = useState(false);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    let rainTimer = 0;
    let sequence = '';
    let konamiIndex = 0;
    const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

    const onKey = (event: KeyboardEvent) => {
      if (motion.matches || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
          (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]'))) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      sequence = (sequence + key).slice(-6);
      konamiIndex = key === konami[konamiIndex] ? konamiIndex + 1 : Number(key === konami[0]);
      if (sequence !== 'binary' && konamiIndex !== konami.length) return;
      sequence = '';
      konamiIndex = 0;
      setRain(true);
      clearTimeout(rainTimer);
      rainTimer = window.setTimeout(() => setRain(false), 1900);
    };

    const move = (event: MouseEvent) => {
      if (motion.matches || !finePointer.matches || !cursor.current) return;
      cursor.current.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
      cursor.current.dataset.visible = '';
    };
    const hide = () => cursor.current?.removeAttribute('data-visible');
    const reveals = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveals.unobserve(entry.target);
        if (!motion.matches) entry.target.animate(
          [{ opacity: 0.65, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 340, easing: 'ease-out' },
        );
      }
    }, { threshold: 0.15 });
    document.querySelectorAll('.section h2').forEach((heading) => reveals.observe(heading));
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousemove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    return () => {
      reveals.disconnect();
      clearTimeout(rainTimer);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousemove', move);
      document.documentElement.removeEventListener('mouseleave', hide);
    };
  }, []);

  return (
    <>
      <div ref={cursor} className="cursor-halo" aria-hidden="true" />
      {rain && <div className="binary-rain" aria-hidden="true">{codeLines.concat(codeLines, codeLines, codeLines).map((line, index) => (
        <span key={index} style={{ top: `${index % 4 * -7}vh`, animationDelay: `${index * 0.035}s` }}>{line.repeat(5)}</span>
      ))}</div>}
    </>
  );
}
