(() => {
  'use strict';

  const topbar = document.getElementById('topbar');
  const sentinel = document.getElementById('top');
  const video = document.getElementById('hero-video');
  const dustCanvas = document.getElementById('spill-dust');
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Top bar quiet border transition on scroll */
  if (topbar && sentinel && 'IntersectionObserver' in window) {
    const barObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          topbar.classList.toggle('is-scrolled', !entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );
    barObserver.observe(sentinel);
  }

  /* Subtle dust motes masked tightly inside the phone's screen-spill glow */
  let dustHandle = null;
  function syncDust() {
    if (!dustCanvas || !window.TraversalDust) return;
    if (reduceQuery.matches) {
      if (dustHandle) {
        dustHandle.destroy();
        dustHandle = null;
      }
      return;
    }
    if (!dustHandle) {
      dustHandle = window.TraversalDust.mount(dustCanvas, {
        density: 0.58,
        speed: 0.38,
        focusX: 0.5,
        focusY: 0.48
      });
    }
  }

  /* Respect prefers-reduced-motion on the hero video */
  function syncVideoMotion() {
    if (!video) return;
    if (reduceQuery.matches) {
      video.pause();
    } else {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  reduceQuery.addEventListener('change', () => {
    document.documentElement.classList.toggle('has-motion', !reduceQuery.matches);
    syncDust();
    syncVideoMotion();
  });

  syncDust();
  syncVideoMotion();

  /* Gentle reveal for sections below the fold */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (!reduceQuery.matches && reveals.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    for (const el of reveals) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    }
  } else {
    for (const el of reveals) el.classList.add('is-visible');
  }
})();
