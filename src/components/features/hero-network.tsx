'use client';

import { useEffect, useRef } from 'react';

type Point = { x: number; y: number };
type Node = Point & { drawX: number; drawY: number; phase: number; offsetX: number; offsetY: number; intensity: number };

export function HeroNetwork() {
  const layer = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = layer.current;
    const hero = canvas?.closest<HTMLElement>('.hero');
    const context = canvas?.getContext('2d');
    if (!hero || !canvas || !context) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pointerMode = matchMedia('(hover: hover) and (pointer: fine)');
    const root = document.documentElement;
    const content = hero.querySelectorAll('.hero-copy > *, .hero-instrument');
    let nodes: Node[] = [];
    let links: [number, number][] = [];
    let pointer: Point | null = null;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let settling = false;
    let lastDraw = -Infinity;

    const draw = (time: number) => {
      frame = 0;
      const cursor = pointer;
      const animated = !motion.matches;
      if (animated && !cursor && !settling && time - lastDraw < 30) {
        schedule();
        return;
      }
      lastDraw = time;
      settling = false;
      const elapsed = time / 1000;
      for (const node of nodes) {
        const x = node.x + (animated ? Math.sin(elapsed * 0.8 + node.phase) * 12 : 0);
        const y = node.y + (animated ? Math.cos(elapsed * 0.65 + node.phase * 1.4) * 9 : 0);
        const dx = cursor ? cursor.x - x : 0;
        const dy = cursor ? cursor.y - y : 0;
        const distance = cursor ? Math.hypot(dx, dy) : 0;
        const strength = cursor ? Math.max(0, 1 - distance / 180) : 0;
        const attraction = Math.min(distance * 0.46, strength * 48) / Math.max(distance, 1);
        const stepX = dx * attraction - node.offsetX;
        const stepY = dy * attraction - node.offsetY;
        const stepIntensity = strength - node.intensity;
        const moving = stepX * stepX + stepY * stepY > 0.04 || Math.abs(stepIntensity) > 0.01;
        const response = moving && animated ? 0.22 : 1;
        node.offsetX += stepX * response;
        node.offsetY += stepY * response;
        node.intensity += stepIntensity * response;
        node.drawX = x + node.offsetX;
        node.drawY = y + node.offsetY;
        settling ||= moving && animated;
      }

      const interactive = Boolean(cursor) || settling;
      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;
      context.strokeStyle = '#0088ff';
      context.globalAlpha = 0.23;
      context.beginPath();
      for (const [from, to] of links) {
        const first = nodes[from];
        const second = nodes[to];
        if (interactive) {
          context.globalAlpha = 0.23 + 0.5 * Math.max(first.intensity, second.intensity);
          context.beginPath();
        }
        context.moveTo(first.drawX, first.drawY);
        context.lineTo(second.drawX, second.drawY);
        if (interactive) context.stroke();
      }
      if (!interactive) context.stroke();

      if (cursor) {
        context.strokeStyle = '#f4f6fc';
        for (const point of nodes) {
          if (point.intensity < 0.035) continue;
          context.globalAlpha = point.intensity * 0.92;
          context.beginPath();
          context.moveTo(point.drawX, point.drawY);
          context.lineTo(cursor.x, cursor.y);
          context.stroke();
        }
      }

      context.fillStyle = '#0088ff';
      context.globalAlpha = 0.68;
      context.beginPath();
      for (const { drawX, drawY, intensity } of nodes) {
        const radius = 2 + intensity * 1.55;
        if (interactive) {
          context.fillStyle = intensity > 0.3 ? '#f4f6fc' : '#0088ff';
          context.globalAlpha = 0.68 + 0.32 * intensity;
          context.beginPath();
        }
        context.moveTo(drawX + radius, drawY);
        context.arc(drawX, drawY, radius, 0, Math.PI * 2);
        if (interactive) context.fill();
      }
      if (!interactive) context.fill();
      context.globalAlpha = 1;
      if (animated) schedule();
    };

    const schedule = () => {
      const intro = root.dataset.signalLock;
      if (visible && (!intro || intro === 'revealing') && !frame) frame = requestAnimationFrame(draw);
    };

    const measure = () => {
      const bounds = canvas.getBoundingClientRect();
      lastDraw = -Infinity;
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const obstacles = [...content].map((element) => element.getBoundingClientRect());
      const clear = ({ x, y }: Point) => obstacles.every((box) =>
        x < box.left - bounds.left - 15 || x > box.right - bounds.left + 15 ||
        y < box.top - bounds.top - 15 || y > box.bottom - bounds.top + 15,
      );
      const spacing = Math.max(43, Math.min(82, width / 20));
      nodes = [];
      links = [];
      for (let row = 0; (row + 0.45) * spacing < height; row++) {
        for (let column = 0; (column + 0.45) * spacing < width; column++) {
          const x = (column + 0.5 + Math.sin(row * 3.7 + column * 5.2) * 0.24) * spacing;
          const y = (row + 0.5 + Math.cos(column * 3.2 - row * 4.7) * 0.24) * spacing;
          if (x < width - 8 && y > 60 && y < height - 8 && clear({ x, y })) {
            nodes.push({ x, y, drawX: x, drawY: y, phase: row * 2.3 + column * 1.7, offsetX: 0, offsetY: 0, intensity: 0 });
          }
        }
      }
      nodes.forEach((first, index) => {
        for (let next = index + 1; next < nodes.length; next++) {
          const second = nodes[next];
          if (Math.hypot(first.x - second.x, first.y - second.y) <= spacing * 1.43 &&
              clear({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 })) {
            links.push([index, next]);
          }
        }
      });
      schedule();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !pointerMode.matches || motion.matches) return;
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      schedule();
    };
    const leave = () => {
      if (!pointer) return;
      pointer = null;
      schedule();
    };
    const updateMotion = () => {
      leave();
      schedule();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        schedule();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    visibility.observe(hero);
    const intro = new MutationObserver(schedule);
    intro.observe(root, { attributes: true, attributeFilter: ['data-signal-lock'] });
    const sizes = new ResizeObserver(measure);
    sizes.observe(canvas);
    content.forEach((element) => sizes.observe(element));
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', leave, { passive: true });
    motion.addEventListener('change', updateMotion);
    pointerMode.addEventListener('change', leave);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      intro.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', leave);
      motion.removeEventListener('change', updateMotion);
      pointerMode.removeEventListener('change', leave);
    };
  }, []);

  return <canvas className="hero-network" ref={layer} aria-hidden="true" />;
}
