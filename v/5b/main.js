(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const heroSection = document.querySelector('.hero');
  const heroBezel = document.querySelector('.hero-phone-bezel');
  const heroVideo = document.querySelector('.hero-phone-video');
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const momentCells = Array.from(document.querySelectorAll('.moments-cell'));

  let rafPending = false;
  let observer = null;

  function syncVideoMotion() {
    if (!heroVideo) return;
    if (motionQuery.matches) {
      heroVideo.pause();
    } else {
      const playAttempt = heroVideo.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {});
      }
    }
  }

  function setupReveals() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    if (motionQuery.matches) {
      root.classList.remove('js-ready');
      for (const item of revealItems) {
        item.classList.add('is-in');
      }
      return;
    }

    root.classList.add('js-ready');

    if (!('IntersectionObserver' in window)) {
      for (const item of revealItems) {
        item.classList.add('is-in');
      }
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: '0px 0px -6% 0px',
        threshold: 0.06
      }
    );

    const viewportH = window.innerHeight || 844;
    for (const item of revealItems) {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportH * 0.96 && rect.bottom > 0) {
        window.requestAnimationFrame(() => {
          item.classList.add('is-in');
        });
      } else {
        observer.observe(item);
      }
    }
  }

  function clearMomentsTransforms() {
    for (const cell of momentCells) {
      const q = cell.querySelector('[data-slide-q]');
      const a = cell.querySelector('[data-slide-a]');
      if (q) {
        q.style.transform = '';
        q.style.opacity = '';
      }
      if (a) {
        a.style.transform = '';
        a.style.opacity = '';
      }
    }
  }

  function updateScrollScrub() {
    rafPending = false;

    if (motionQuery.matches) {
      if (heroBezel) {
        heroBezel.style.transform = '';
      }
      clearMomentsTransforms();
      return;
    }

    const viewportH = window.innerHeight || 844;
    const isWide = window.innerWidth >= 768;

    if (heroSection && heroBezel) {
      const heroRect = heroSection.getBoundingClientRect();
      if (heroRect.bottom > -80 && heroRect.top < viewportH) {
        const scrolled = Math.max(0, -heroRect.top);
        const progress = Math.min(1, scrolled / Math.max(260, heroRect.height * 0.75));
        const yShift = Math.round(progress * -12 * 10) / 10;
        const tilt = Math.round(progress * -1.5 * 100) / 100;
        heroBezel.style.transform =
          progress > 0.005
            ? 'translate3d(0, ' + yShift + 'px, 0) rotate(' + tilt + 'deg)'
            : '';
      }
    }

    const maxShift = isWide ? 18 : 12;
    for (const cell of momentCells) {
      const rect = cell.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > viewportH + 120) continue;

      const entryProgress = (viewportH * 0.94 - rect.top) / (viewportH * 0.4);
      const clamped = Math.max(0, Math.min(1, entryProgress));
      const offset = Math.round((1 - clamped) * maxShift * 10) / 10;
      const alpha = Math.round((0.7 + clamped * 0.3) * 100) / 100;

      const q = cell.querySelector('[data-slide-q]');
      const a = cell.querySelector('[data-slide-a]');
      if (q) {
        q.style.transform = offset > 0.2 ? 'translate3d(' + (-offset) + 'px, 0, 0)' : '';
        q.style.opacity = clamped < 0.99 ? String(alpha) : '';
      }
      if (a) {
        a.style.transform = offset > 0.2 ? 'translate3d(' + offset + 'px, 0, 0)' : '';
        a.style.opacity = clamped < 0.99 ? String(alpha) : '';
      }
    }
  }

  function requestScrub() {
    if (motionQuery.matches || rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateScrollScrub);
  }

  syncVideoMotion();
  setupReveals();
  updateScrollScrub();

  window.addEventListener('scroll', requestScrub, { passive: true });
  window.addEventListener('resize', requestScrub, { passive: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      syncVideoMotion();
      setupReveals();
      updateScrollScrub();
    });
  }
})();
