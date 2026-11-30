export const signalIntroKey = 'rtl-fullscreen-intro';

export const signalIntroBootstrap = `(() => {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
        (location.hash && location.hash !== '#home') ||
        sessionStorage.getItem(${JSON.stringify(signalIntroKey)})) return;
    const root = document.documentElement;
    root.dataset.signalLock = 'pending';
    setTimeout(() => { delete root.dataset.signalLock; }, 2800);
  } catch {}
})();`;
