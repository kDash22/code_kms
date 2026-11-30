'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';

export function SmoothScroll() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | undefined;

    function updatePreference() {
      if (motion.matches) {
        lenis?.destroy();
        lenis = undefined;
      } else {
        lenis ??= new Lenis({
          autoRaf: true,
          lerp: 0.16,
          stopInertiaOnNavigate: true,
          prevent: (node) => node instanceof HTMLTextAreaElement && node.scrollHeight > node.clientHeight,
        });
      }
    }

    function followAnchor(click: MouseEvent) {
      if (!lenis || click.defaultPrevented || click.button !== 0 ||
          click.altKey || click.ctrlKey || click.metaKey || click.shiftKey) return;

      const link = click.target instanceof Element ? click.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!link?.hash || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;

      const destination = document.getElementById(link.hash.slice(1));
      if (!destination) return;
      click.preventDefault();

      if (location.hash !== link.hash) {
        const oldURL = location.href;
        history.pushState(null, '', link.hash);
        window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }));
      }

      const focusTarget = destination.matches('[tabindex]') ? destination : destination.querySelector('summary');
      focusTarget?.focus({ preventScroll: true });
      lenis.resize();
      lenis.scrollTo(destination, { immediate: destination.id === 'main' });
    }

    updatePreference();
    document.addEventListener('click', followAnchor);
    motion.addEventListener('change', updatePreference);
    return () => {
      document.removeEventListener('click', followAnchor);
      motion.removeEventListener('change', updatePreference);
      lenis?.destroy();
    };
  }, []);

  return null;
}
