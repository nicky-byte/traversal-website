(() => {
  const TOTAL_FRAMES = 73;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const twoColHeroQuery = window.matchMedia('(min-width: 640px) and (min-height: 500px)');
  const root = document.documentElement;

  const heroSection = document.querySelector('.hero');
  const heroScrubTrack = document.querySelector('.hero-scrub-track');
  const heroCanvas = document.querySelector('.hero-scrub-canvas');
  const heroCtx = heroCanvas ? heroCanvas.getContext('2d', { alpha: false }) : null;
  const heroPoster = document.querySelector('.hero-scrub-poster');

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const navTargets = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      return { link, section: document.getElementById(id) };
    })
    .filter((entry) => Boolean(entry.section));
  const ctaSection = document.getElementById('cta');

  const HERO_BEATS = [
    { start: 0.0, end: 0.14, fStart: 0, fEnd: 5 },
    { start: 0.14, end: 0.42, fStart: 6, fEnd: 24 },
    { start: 0.42, end: 0.68, fStart: 24, fEnd: 54 },
    { start: 0.68, end: 0.86, fStart: 55, fEnd: 72 }
  ];

  const frames = new Array(TOTAL_FRAMES).fill(null);
  const loadedFlags = new Array(TOTAL_FRAMES).fill(false);
  let lastDrawnFrame = -1;

  function frameUrl(idx) {
    return 'frames/f' + String(idx).padStart(2, '0') + '.webp?v=10';
  }

  function findNearestLoaded(targetIdx) {
    if (loadedFlags[targetIdx]) return targetIdx;
    for (let d = 1; d < TOTAL_FRAMES; d++) {
      const lo = targetIdx - d;
      const hi = targetIdx + d;
      if (lo >= 0 && loadedFlags[lo]) return lo;
      if (hi < TOTAL_FRAMES && loadedFlags[hi]) return hi;
    }
    return -1;
  }

  function drawHeroFrame(targetIdx) {
    if (!heroCtx || !heroCanvas) return;
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetIdx));
    const best = findNearestLoaded(clamped);
    if (best === -1) return;
    if (best !== lastDrawnFrame) {
      const img = frames[best];
      if (!img) return;
      heroCtx.drawImage(img, 0, 0, heroCanvas.width, heroCanvas.height);
      lastDrawnFrame = best;
    }
    heroCanvas.classList.add('is-ready');
  }

  function progressToFrame(p) {
    const c = Math.max(0, Math.min(1, p));
    if (c >= 0.86) return 72;
    for (const b of HERO_BEATS) {
      if (c <= b.end) {
        const local = (c - b.start) / Math.max(0.001, b.end - b.start);
        return Math.round(b.fStart + local * (b.fEnd - b.fStart));
      }
    }
    return 72;
  }

  const scrub = {
    target: 0,
    current: 0,
    rafId: null
  };

  function loadFrame(idx) {
    return new Promise((resolve) => {
      if (loadedFlags[idx]) {
        resolve();
        return;
      }
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frames[idx] = img;
        loadedFlags[idx] = true;
        const curTarget = progressToFrame(scrub.current);
        if (lastDrawnFrame === -1 || Math.abs(idx - curTarget) <= 4) {
          lastDrawnFrame = -1;
          drawHeroFrame(curTarget);
        }
        resolve();
      };
      img.onerror = () => resolve();
      img.src = frameUrl(idx);
    });
  }

  async function preloadFrames() {
    if (heroPoster) {
      if (heroPoster.complete && heroPoster.naturalWidth > 0) {
        frames[0] = heroPoster;
        loadedFlags[0] = true;
        drawHeroFrame(0);
      } else {
        heroPoster.addEventListener(
          'load',
          () => {
            if (heroPoster.naturalWidth > 0) {
              frames[0] = heroPoster;
              loadedFlags[0] = true;
              drawHeroFrame(progressToFrame(scrub.current));
            }
          },
          { once: true }
        );
      }
    }

    if (motionQuery.matches) return;

    const tier1 = [6, 12, 18, 24, 34, 46, 56, 64, 72];
    const tier2 = [];
    const tier3 = [];
    const seen = new Set([0, ...tier1]);

    for (let i = 0; i < TOTAL_FRAMES; i += 2) {
      if (!seen.has(i)) {
        tier2.push(i);
        seen.add(i);
      }
    }
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      if (!seen.has(i)) {
        tier3.push(i);
      }
    }

    await Promise.all(tier1.map(loadFrame));

    const runBatches = async (arr, size) => {
      for (let i = 0; i < arr.length; i += size) {
        if (motionQuery.matches) return;
        await Promise.all(arr.slice(i, i + size).map(loadFrame));
      }
    };

    await runBatches(tier2, 8);
    await runBatches(tier3, 10);
  }

  function getScrubBounds() {
    const scrollY = window.scrollY || 0;
    const viewportH = window.innerHeight || 844;

    if (twoColHeroQuery.matches && heroSection) {
      const rect = heroSection.getBoundingClientRect();
      const startY = scrollY + rect.top;
      const endY = startY + Math.max(1, rect.height - viewportH);
      return { startY, endY };
    }

    if (heroScrubTrack) {
      const rect = heroScrubTrack.getBoundingClientRect();
      const trackTop = scrollY + rect.top;
      const startY = Math.max(0, trackTop - viewportH * 0.42);
      const endY = trackTop + Math.max(1, rect.height - viewportH);
      return { startY, endY };
    }

    return { startY: 0, endY: 1200 };
  }

  function stepScrub() {
    scrub.rafId = null;
    if (motionQuery.matches) return;

    const delta = scrub.target - scrub.current;
    scrub.current += delta * 0.3;
    if (Math.abs(delta) < 0.0005) {
      scrub.current = scrub.target;
    }

    drawHeroFrame(progressToFrame(scrub.current));

    if (Math.abs(scrub.target - scrub.current) > 0.0005) {
      scrub.rafId = window.requestAnimationFrame(stepScrub);
    }
  }

  function wakeScrub() {
    if (scrub.rafId !== null || motionQuery.matches) return;
    scrub.rafId = window.requestAnimationFrame(stepScrub);
  }

  function updateNavSpy() {
    if (navTargets.length === 0) return;
    const scrollY = window.scrollY || 0;
    const viewportH = window.innerHeight || 844;
    const probeY = 120;
    let activeLink = null;
    const inFinale =
      (ctaSection && ctaSection.getBoundingClientRect().top <= viewportH * 0.58) ||
      viewportH + scrollY >= root.scrollHeight - 24;

    if (!inFinale) {
      for (const entry of navTargets) {
        const rect = entry.section.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          activeLink = entry.link;
          break;
        }
      }
    }
    for (const entry of navTargets) {
      entry.link.classList.toggle('is-active', entry.link === activeLink);
    }
  }

  let revealObserver = null;

  function setupReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    if (motionQuery.matches) {
      root.classList.remove('js-ready');
      for (const item of revealItems) item.classList.add('is-in');
      return;
    }

    root.classList.add('js-ready');

    if (!('IntersectionObserver' in window)) {
      for (const item of revealItems) item.classList.add('is-in');
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px 80px 0px', threshold: 0.01 }
    );

    const viewportH = window.innerHeight || 844;
    for (const item of revealItems) {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportH + 60 && rect.bottom > -40) {
        item.classList.add('is-in');
      } else {
        revealObserver.observe(item);
      }
    }
  }

  let scrollPending = false;

  function updateScroll() {
    scrollPending = false;
    updateNavSpy();

    if (motionQuery.matches) return;

    const viewportH = window.innerHeight || 844;
    for (const item of revealItems) {
      if (!item.classList.contains('is-in')) {
        const rect = item.getBoundingClientRect();
        if (rect.top < viewportH + 70) {
          item.classList.add('is-in');
          if (revealObserver) revealObserver.unobserve(item);
        }
      }
    }

    const { startY, endY } = getScrubBounds();
    const raw = ((window.scrollY || 0) - startY) / Math.max(1, endY - startY);
    scrub.target = Math.max(0, Math.min(1, raw));
    wakeScrub();
  }

  function requestScroll() {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(updateScroll);
  }

  preloadFrames();
  setupReveals();
  updateScroll();

  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll, { passive: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      preloadFrames();
      setupReveals();
      updateScroll();
    });
  }
})();
