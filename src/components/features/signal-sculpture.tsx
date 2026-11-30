'use client';

import { useEffect, useRef } from 'react';
import { signalIntroKey } from '../../lib/signal-intro';

type SignalState = 'binary' | 'decoding' | 'decoded';

const points = Array.from({ length: 170 }, (_, ring) => {
  const angle = ring / 170 * Math.PI * 2;
  const loop = 2 * angle;
  const swell = 1 + 0.39 * Math.cos(3 * angle);
  return Array.from({ length: 13 }, (_, row) => {
    const tube = row / 13 * Math.PI * 2 + 3 * angle;
    const radius = swell + 0.27 * Math.cos(tube);
    return [radius * Math.cos(loop), radius * Math.sin(loop), .53 * Math.sin(3 * angle) + .29 * Math.sin(tube)] as const;
  });
}).flat();

const amber = [
  { color: '#192e50', alpha: 0.72 },
  { color: '#fc6444', alpha: 0.45 },
  { color: '#fc6444', alpha: 0.92 },
  { color: '#f4f6fc', alpha: 1 },
] as const;
const blue = [
  { color: '#192e50', alpha: 0.72 },
  { color: '#0088ff', alpha: 0.45 },
  { color: '#0088ff', alpha: 0.92 },
  { color: '#f4f6fc', alpha: 1 },
] as const;

const decodeAt = 240;
const byteStagger = 80;
const byteDecodeDuration = 210;
const disperseAt = 750;
const revealAt = disperseAt + 380;
const completeAt = disperseAt + 610;
const signatureDuration = 1850;
const signatureTurn = .44;
const signatureGlyphs = [
  ['11111', '10001', '10001', '11111', '10110', '10011', '10001'],
  ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
];
const signatureGrid = 4;
const signaturePoints: [number, number][] = [];

signatureGlyphs.forEach((rows, letter) => {
  rows.forEach((row, y) => {
    Array.from(row).forEach((cell, x) => {
      if (cell !== '1') return;
      for (let dy = 0; dy < signatureGrid; dy++) {
        for (let dx = 0; dx < signatureGrid; dx++) {
          signaturePoints.push([
            letter * 6 + x + (dx + .5) / signatureGrid - 8.5,
            y + (dy + .5) / signatureGrid - 3.5,
          ]);
        }
      }
    });
  });
});


function progressBetween(time: number, start: number, end: number) {
  const progress = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
}

type SignalSculptureProps = { signal: SignalState; introBytes: readonly string[]; introText: string };

function textOrigins(width: number, height: number, text: string, font: string) {
  const buffer = document.createElement('canvas');
  buffer.width = Math.ceil(width);
  buffer.height = Math.ceil(height);
  const context = buffer.getContext('2d');
  if (!context || !buffer.width || !buffer.height) return [];
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, width / 2, height / 2);
  const pixels = context.getImageData(0, 0, buffer.width, buffer.height).data;
  const origins: [number, number][] = [];
  const step = Math.max(2, Math.floor(width / 180));
  for (let y = 1; y < buffer.height; y += step) {
    for (let x = 1; x < buffer.width; x += step) {
      if (pixels[(y * buffer.width + x) * 4 + 3] > 128) origins.push([x, y]);
    }
  }
  return origins;
}

export function SignalSculpture({ signal, introBytes, introText }: SignalSculptureProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const signatureNotice = useRef<HTMLSpanElement>(null);
  const redraw = useRef<(state: SignalState) => void>(() => {});

  useEffect(() => {
    const surface = canvas.current;
    const sculptureContext = surface?.getContext('2d');
    const area = surface?.parentElement;
    if (!surface || !sculptureContext || !area) return;

    const root = document.documentElement;
    const overlay = document.getElementById('signal-lock');
    const introSurface = overlay?.querySelector('canvas');
    const introContext = introSurface?.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let drag: { id: number; x: number; y: number } | null = null;
    let state: SignalState = 'binary';
    let visible = false;
    let frame = 0;
    let lastFrame = 0;
    let yaw = .36;
    let pitch = .55;
    let intro = Boolean(introContext && root.dataset.signalLock === 'pending' && !reduced.matches);
    let introStart: number | null = null;
    let introFont = '';
    let introWidth = 0;
    let introHeight = 0;
    let targetX = 0;
    let targetY = 0;
    let origins: [number, number][] = [];
    let signatureStartedAt: number | null = null;
    let signatureFound = false;
    let manualTurn = 0;
    let signatureTimer = 0;

    const stopSignature = () => {
      signatureStartedAt = null;
      window.clearTimeout(signatureTimer);
      if (signatureNotice.current) signatureNotice.current.textContent = '';
      draw(performance.now());
    };

    const trySignature = (now: number) => {
      if (state !== 'decoded' || signatureFound || !width || !height) return;
      if (Math.abs(manualTurn) < signatureTurn) return;

      signatureFound = true;
      surface.dataset.signatureFound = '';
      signatureStartedAt = now;
      if (signatureNotice.current) signatureNotice.current.textContent = `Sculpture signature found. ${introText}.`;
      signatureTimer = window.setTimeout(stopSignature, signatureDuration);
    };

    const rememberIntro = () => {
      try {
        sessionStorage.setItem(signalIntroKey, 'seen');
      } catch {
        // The site still works if session storage becomes unavailable.
      }
    };

    const finishIntro = () => {
      if (!intro) return;
      intro = false;
      delete root.dataset.signalLock;
    };

    function draw(now: number) {
      if (!sculptureContext || !width || !height) return;
      const elapsed = intro ? Math.max(0, now - (introStart ?? now)) : completeAt;
      if (intro && (elapsed >= completeAt || !root.dataset.signalLock)) finishIntro();
      const context = intro && introContext ? introContext : sculptureContext;
      const drawWidth = intro ? introWidth : width;
      const drawHeight = intro ? introHeight : height;
      if (intro && elapsed >= revealAt && root.dataset.signalLock === 'playing') {
        root.dataset.signalLock = 'revealing';
      }
      context.clearRect(0, 0, drawWidth, drawHeight);
      if (intro && elapsed < disperseAt + 115) {
        const decodeEnd = decodeAt + (introBytes.length - 1) * byteStagger + byteDecodeDuration;
        const centerX = drawWidth / 2;
        const centerY = drawHeight / 2;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.font = introFont;
        context.fillStyle = '#fc6444';
        if (elapsed >= decodeEnd) {
          context.globalAlpha = 1 - progressBetween(elapsed, disperseAt, disperseAt + 115);
          context.fillText(introText, centerX, centerY);
        } else {
          const letterWidth = context.measureText(introText).width / introText.length;
          const fontSize = Math.min(22, drawWidth / 21, drawHeight / 7);
          const centerByte = (introBytes.length - 1) / 2;
          introBytes.forEach((byte, index) => {
            const age = elapsed - decodeAt - index * byteStagger;
            const transform = progressBetween(age, 65, byteDecodeDuration);
            const byteX = centerX + (index - centerByte) * fontSize * 5.4;
            const letterX = centerX + (index - centerByte) * letterWidth;
            if (transform < 1) {
              const tick = Math.floor(age / 32);
              const digits = age < 0 ? byte : [...byte].map((bit, position) =>
                (position + index * 2 + tick * 2) % 5 < 2 ? (bit === '1' ? '0' : '1') : bit,
              ).join('');
              context.font = `700 ${fontSize}px monospace`;
              context.fillStyle = index === 1 ? '#f4f6fc' : '#fc6444';
              context.globalAlpha = (1 - transform) * progressBetween(elapsed, index * 57 - 14, index * 57 + 76);
              context.fillText(digits, byteX, centerY - transform * 7);
            }
            if (transform > 0) {
              context.save();
              context.translate(byteX + (letterX - byteX) * transform, centerY);
              const scale = .44 + .56 * transform;
              context.scale(scale, scale);
              context.font = introFont;
              context.fillStyle = '#fc6444';
              context.globalAlpha = transform;
              context.fillText(introText[index], 0, 0);
              context.restore();
            }
          });
        }
        context.globalAlpha = 1;
        if (elapsed < disperseAt) return;
      }
      const blend = intro ? progressBetween(elapsed, disperseAt, completeAt) : 1;
      const scatter = Math.sin(blend * Math.PI) * Math.min(width, height) * .085;
      const roll = -.36;
      const [cp, sp, cy, sy, cr, sr] = [Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw), Math.cos(roll), Math.sin(roll)];
      const palette = state === 'decoded' ? blue : amber;
      const paint = palette.map(() => new Path2D());
      const size = Math.min(width, height * 1.46) * .30;
      const density = width < 460 ? 1.2 : 1.7;
      const pulse = (now % 640) / 640;
      const signatureTime = signatureStartedAt === null ? 0 : now - signatureStartedAt;
      const signatureBlend = signatureStartedAt === null ? 0 : reduced.matches ? 1 :
        progressBetween(signatureTime, 0, 280) *
        (1 - progressBetween(signatureTime, signatureDuration - 320, signatureDuration));
      const signatureScale = Math.min(width / 23, height / 12);
      const signatureDot = signatureScale / signatureGrid * .72;

      for (const [index, point] of points.entries()) {
        const [x, y, z] = point;
        const a = x * cy - z * sy;
        const b = x * sy + z * cy;
        const c = y * cp - b * sp;
        const depth = y * sp + b * cp;
        const perspective = 3.75 / (3.75 - depth);
        let shade = state === 'decoding' && Math.abs(index / points.length - pulse) < .09
          ? 3 : Math.min(3, Math.max(0, Math.floor((depth + 1.55) * 1.3)));
        let px = width / 2 + (a * cr - c * sr) * size * perspective;
        let py = height / 2 + (a * sr + c * cr) * size * perspective;
        if (intro) {
          px += targetX;
          py += targetY;
        }
        const origin = intro && origins[(index * 37) % origins.length];
        if (origin) {
          px = origin[0] + (px - origin[0]) * blend + scatter * Math.cos(index * 2.4);
          py = origin[1] + (py - origin[1]) * blend + scatter * Math.sin(index * 2.4);
        }
        const particleSize = density * perspective;
        const dot = particleSize + (signatureDot - particleSize) * signatureBlend;
        if (signatureBlend > 0) {
          const [markX, markY] = signaturePoints[(index * 37) % signaturePoints.length];
          px += (width / 2 + markX * signatureScale - dot / 2 - px) * signatureBlend;
          py += (height / 2 + markY * signatureScale - dot / 2 - py) * signatureBlend;
          if (signatureBlend > .6) shade = 3;
        }
        paint[shade].rect(px, py, dot, dot);
      }

      const baseAlpha = intro ? progressBetween(elapsed, disperseAt, disperseAt + 95) : 1;
      palette.forEach(({ color, alpha }, level) => {
        context.globalAlpha = baseAlpha * alpha;
        context.fillStyle = color;
        context.fill(paint[level]);
      });
      context.globalAlpha = 1;
    }

    function measure() {
      if (!surface || !sculptureContext || !area) return;
      const bounds = area.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(devicePixelRatio || 1, 1.75);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      sculptureContext.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (intro && introSurface && introContext) {
        const cover = introSurface.getBoundingClientRect();
        introWidth = cover.width;
        introHeight = cover.height;
        targetX = bounds.left - cover.left;
        targetY = bounds.top - cover.top;
        introSurface.width = Math.round(introWidth * ratio);
        introSurface.height = Math.round(introHeight * ratio);
        introContext.setTransform(ratio, 0, 0, ratio, 0, 0);
        introFont = `800 ${Math.min(introHeight * .4, introWidth * .25, 128)}px monospace`;
        origins = textOrigins(introWidth, introHeight, introText, introFont);
      }
      draw(performance.now());
    }

    function animate(time: number) {
      if (intro && introStart === null) {
        if (root.dataset.signalLock) {
          introStart = time;
          root.dataset.signalLock = 'playing';
          rememberIntro();
        } else {
          finishIntro();
        }
      }
      if (intro || time - lastFrame >= 32) {
        if (!drag || signatureStartedAt !== null) {
          if (!intro && !drag && signatureStartedAt === null) yaw += (lastFrame ? Math.min(time - lastFrame, 64) : 0) * .00015;
          draw(time);
        }
        lastFrame = time;
      }
      frame = requestAnimationFrame(animate);
    }

    function sync() {
      if (visible && !reduced.matches && !frame) frame = requestAnimationFrame(animate);
      if (!visible || reduced.matches) {
        finishIntro();
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        draw(performance.now());
      }
    }

    const rotate = (horizontal: number, vertical: number) => {
      if (intro) finishIntro();
      yaw += horizontal;
      if (state === 'decoded') manualTurn += horizontal;
      pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch + vertical));
      const now = performance.now();
      trySignature(now);
      draw(now);
    };

    const startDrag = (event: PointerEvent) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      if (intro) finishIntro();
      surface.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      surface.dataset.dragging = '';
    };

    const moveDrag = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      rotate((event.clientX - drag.x) * .009, (event.clientY - drag.y) * .009);
      drag.x = event.clientX;
      drag.y = event.clientY;
    };

    const stopDrag = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      delete surface.dataset.dragging;
      if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId);
    };

    const keyboard = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
        [event.key as 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'];
      if (!direction) return;
      event.preventDefault();
      rotate(direction[0] * .16, direction[1] * .16);
    };

    redraw.current = (next) => {
      if (next === 'decoded' && state !== 'decoded') {
        manualTurn = 0;
        signatureFound = false;
        delete surface.dataset.signatureFound;
      }
      state = next;
      if (next !== 'binary') finishIntro();
      if (next !== 'decoded' && signatureStartedAt !== null) stopSignature();
      else draw(performance.now());
    };
    const resize = new ResizeObserver(measure);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    resize.observe(area);
    observer.observe(area);
    reduced.addEventListener('change', sync);
    surface.addEventListener('pointerdown', startDrag);
    surface.addEventListener('pointermove', moveDrag);
    surface.addEventListener('pointerup', stopDrag);
    surface.addEventListener('pointercancel', stopDrag);
    surface.addEventListener('lostpointercapture', stopDrag);
    surface.addEventListener('keydown', keyboard);
    if (introSurface) resize.observe(introSurface);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(signatureTimer);
      redraw.current = () => {};
      resize.disconnect();
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      surface.removeEventListener('pointerdown', startDrag);
      surface.removeEventListener('pointermove', moveDrag);
      surface.removeEventListener('pointerup', stopDrag);
      surface.removeEventListener('pointercancel', stopDrag);
      surface.removeEventListener('lostpointercapture', stopDrag);
      surface.removeEventListener('keydown', keyboard);
      if (introStart !== null) finishIntro();
      delete surface.dataset.dragging;
      delete surface.dataset.signatureFound;
    };
  }, [introBytes, introText]);

  useEffect(() => { redraw.current(signal); }, [signal]);

  return (
    <>
      <canvas ref={canvas} className="signal-sculpture" tabIndex={0} role="img" aria-label="Signal sculpture. Drag or use the arrow keys to rotate."
        aria-describedby={signal === 'decoded' ? 'sculpture-hint' : undefined} />
      {signal === 'decoded' && <p className="sculpture-hint" id="sculpture-hint">Turn the sculpture sideways to find a hidden signal.</p>}
      <span ref={signatureNotice} className="sr-only" role="status" />
    </>
  );
}
