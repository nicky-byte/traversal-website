(() => {
  const TOTAL_FRAMES = 73;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverQuery = window.matchMedia('(hover: hover)');
  const desktopHeroQuery = window.matchMedia('(min-width: 900px) and (min-height: 640px)');
  const root = document.documentElement;

  const scrollProgressEl = document.querySelector('.scroll-progress');
  const heroSection = document.querySelector('.hero');
  const heroScrubTrack = document.querySelector('.hero-scrub-track');
  const heroBezel = document.querySelector('.hero-phone-bezel');
  const heroSticker = document.querySelector('.sticker-hero');
  const heroStickerText = document.querySelector('.sticker-hero-text');
  const heroCanvas = document.querySelector('.hero-scrub-canvas');
  const heroCtx = heroCanvas ? heroCanvas.getContext('2d', { alpha: false }) : null;
  const heroPoster = document.querySelector('.hero-scrub-poster');
  const heroTapRing = document.querySelector('.hero-tap-ring');
  const beatJumpButtons = Array.from(document.querySelectorAll('[data-beat-jump]'));

  const marqueeBand = document.querySelector('.marquee-band');
  const marqueeTrack = document.querySelector('.marquee-track');
  const marqueeFirstGroup = marqueeTrack ? marqueeTrack.querySelector('.marquee-group') : null;

  const dockDevice = document.querySelector('[data-parallax-device="dock"]');
  const typeDevice = document.querySelector('[data-parallax-device="type"]');
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const answerLines = Array.from(document.querySelectorAll('[data-slide-a]'));
  const magneticButtons = Array.from(document.querySelectorAll('[data-magnetic]'));
  const keycapDeck = document.querySelector('[data-keycap-deck]');
  const keycaps = keycapDeck ? Array.from(keycapDeck.querySelectorAll('[data-keycap]')) : [];

  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const navTargets = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      return { link, section: document.getElementById(id) };
    })
    .filter((entry) => Boolean(entry.section));
  const ctaSection = document.getElementById('cta');

  const HERO_BEATS = [
    { start: 0.0, end: 0.16, jumpTo: 0.02, fStart: 0, fEnd: 5, label: 'Live on Home' },
    { start: 0.16, end: 0.42, jumpTo: 0.34, fStart: 6, fEnd: 24, label: 'One tap full screen' },
    { start: 0.42, end: 0.68, jumpTo: 0.55, fStart: 24, fEnd: 54, label: '120 fps + Mac sound' },
    { start: 0.68, end: 1.0, jumpTo: 0.86, fStart: 55, fEnd: 72, label: 'Built-in Mac controls' }
  ];

  // --- Progressive 3-Tier Retina Frame Loader ---
  const frames = new Array(TOTAL_FRAMES).fill(null);
  const loadedFlags = new Array(TOTAL_FRAMES).fill(false);
  let lastDrawnFrame = -1;

  function frameUrl(idx) {
    return 'frames/f' + String(idx).padStart(2, '0') + '.webp?v=6';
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
    if (best === -1 || best === lastDrawnFrame) return;
    const img = frames[best];
    if (!img) return;
    heroCtx.drawImage(img, 0, 0, heroCanvas.width, heroCanvas.height);
    lastDrawnFrame = best;
  }

  function progressToFrame(p) {
    const c = Math.max(0, Math.min(1, p));
    if (c >= 0.86) return 72;
    for (const b of HERO_BEATS) {
      const effEnd = b.end === 1.0 ? 0.86 : b.end;
      if (c <= effEnd) {
        const local = (c - b.start) / Math.max(0.001, effEnd - b.start);
        return Math.round(b.fStart + local * (b.fEnd - b.fStart));
      }
    }
    return 72;
  }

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
        const curTarget = progressToFrame(heroState.curProgress);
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
    if (heroPoster && heroPoster.complete && heroPoster.naturalWidth > 0) {
      frames[0] = heroPoster;
      loadedFlags[0] = true;
      drawHeroFrame(0);
    }

    if (motionQuery.matches) return;

    const tier1 = [0, 6, 12, 18, 24, 34, 46, 56, 64, 72];
    const tier2 = [];
    const tier3 = [];
    const seen = new Set(tier1);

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

  function getHeroScrubBounds() {
    const scrollY = window.scrollY || 0;
    const viewportH = window.innerHeight || 844;

    if (desktopHeroQuery.matches && heroSection) {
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

  // --- Hero Scrub + 3D Hardware Spring Tilt ---
  const heroState = {
    targetProgress: 0,
    curProgress: 0,
    pointerRX: 0,
    pointerRY: 0,
    pointerSX: 0,
    pointerSY: 0,
    curRX: 0,
    curRY: 0,
    curSX: 0,
    curSY: 0,
    activeBeatIdx: -1,
    rafId: null
  };

  function syncHeroBeatUI(p) {
    let idx = 0;
    for (let i = 0; i < HERO_BEATS.length; i++) {
      if (p >= HERO_BEATS[i].start) idx = i;
    }

    if (idx !== heroState.activeBeatIdx) {
      heroState.activeBeatIdx = idx;
      if (heroStickerText) {
        heroStickerText.textContent = HERO_BEATS[idx].label;
      }
      for (let i = 0; i < beatJumpButtons.length; i++) {
        beatJumpButtons[i].classList.toggle('is-active', i === idx);
      }
    }

    if (heroTapRing) {
      heroTapRing.classList.toggle('is-pulsing', p >= 0.12 && p <= 0.22);
    }
  }

  function stepHeroLoop() {
    heroState.rafId = null;

    if (motionQuery.matches) {
      if (heroBezel) heroBezel.style.transform = '';
      if (heroSticker) {
        heroSticker.style.setProperty('--sx', '0px');
        heroSticker.style.setProperty('--sy', '0px');
      }
      return;
    }

    const pDelta = heroState.targetProgress - heroState.curProgress;
    heroState.curProgress += pDelta * 0.28;
    if (Math.abs(pDelta) < 0.0005) {
      heroState.curProgress = heroState.targetProgress;
    }

    drawHeroFrame(progressToFrame(heroState.curProgress));
    syncHeroBeatUI(heroState.curProgress);

    const ease = 0.15;
    heroState.curRX += (heroState.pointerRX - heroState.curRX) * ease;
    heroState.curRY += (heroState.pointerRY - heroState.curRY) * ease;
    heroState.curSX += (heroState.pointerSX - heroState.curSX) * ease;
    heroState.curSY += (heroState.pointerSY - heroState.curSY) * ease;

    if (heroBezel) {
      const rx = Math.round(heroState.curRX * 100) / 100;
      const ry = Math.round(heroState.curRY * 100) / 100;
      if (Math.abs(rx) < 0.03 && Math.abs(ry) < 0.03) {
        heroBezel.style.transform = '';
      } else {
        heroBezel.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      }
    }

    if (heroSticker) {
      heroSticker.style.setProperty('--sx', (Math.round(heroState.curSX * 10) / 10) + 'px');
      heroSticker.style.setProperty('--sy', (Math.round(heroState.curSY * 10) / 10) + 'px');
    }

    const unsettled =
      Math.abs(heroState.targetProgress - heroState.curProgress) > 0.0005 ||
      Math.abs(heroState.pointerRX - heroState.curRX) > 0.03 ||
      Math.abs(heroState.pointerRY - heroState.curRY) > 0.03 ||
      Math.abs(heroState.pointerSX - heroState.curSX) > 0.05 ||
      Math.abs(heroState.pointerSY - heroState.curSY) > 0.05;

    if (unsettled) {
      heroState.rafId = window.requestAnimationFrame(stepHeroLoop);
    }
  }

  function wakeHeroLoop() {
    if (heroState.rafId !== null || motionQuery.matches) return;
    heroState.rafId = window.requestAnimationFrame(stepHeroLoop);
  }

  for (const btn of beatJumpButtons) {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-beat-jump') || 0);
      const beat = HERO_BEATS[idx];
      if (!beat) return;
      const { startY, endY } = getHeroScrubBounds();
      const destY = startY + beat.jumpTo * (endY - startY);
      window.scrollTo({
        top: Math.max(0, Math.round(destY)),
        behavior: motionQuery.matches ? 'auto' : 'smooth'
      });
    });
  }

  if (heroSection && heroBezel) {
    heroSection.addEventListener(
      'pointermove',
      (e) => {
        if (motionQuery.matches || !hoverQuery.matches) return;
        const rect = heroSection.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        heroState.pointerRY = Math.max(-8, Math.min(8, nx * 7));
        heroState.pointerRX = Math.max(-6, Math.min(6, -ny * 5));
        heroState.pointerSX = Math.max(-5, Math.min(5, nx * -4.5));
        heroState.pointerSY = Math.max(-4, Math.min(4, ny * -3.5));
        wakeHeroLoop();
      },
      { passive: true }
    );

    heroSection.addEventListener(
      'pointerleave',
      () => {
        heroState.pointerRX = 0;
        heroState.pointerRY = 0;
        heroState.pointerSX = 0;
        heroState.pointerSY = 0;
        wakeHeroLoop();
      },
      { passive: true }
    );
  }

  // --- Active section nav spy + top scroll progress ---
  function updateNavAndProgress() {
    const scrollY = window.scrollY || 0;
    const viewportH = window.innerHeight || 844;
    const maxScroll = Math.max(1, root.scrollHeight - viewportH);

    if (scrollProgressEl) {
      const p = Math.max(0, Math.min(1, scrollY / maxScroll));
      scrollProgressEl.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }

    if (navTargets.length === 0) return;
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

  // --- Choreographed reveals (zero opacity-0 holes) ---
  let revealObserver = null;
  let initialEntranceDone = false;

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
      { rootMargin: '0px 0px 90px 0px', threshold: 0.01 }
    );

    const viewportH = window.innerHeight || 844;
    const immediateItems = [];

    for (const item of revealItems) {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportH + 70 && rect.bottom > -40) {
        if (!initialEntranceDone) {
          immediateItems.push(item);
        } else {
          item.classList.add('is-in');
        }
      } else {
        revealObserver.observe(item);
      }
    }

    if (!initialEntranceDone) {
      initialEntranceDone = true;
      if (immediateItems.length > 0) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            for (const item of immediateItems) item.classList.add('is-in');
          });
        });
      }
    }
  }

  // --- Scroll-velocity-reactive Neo-Swiss marquee ---
  let marqueeVisible = false;
  let marqueeRafId = null;
  let marqueeOffset = 0;
  let marqueeLastTs = 0;
  let marqueeBoost = 0;
  let lastScrollY = window.scrollY || 0;

  function stepMarquee(ts) {
    marqueeRafId = null;
    if (!marqueeVisible || motionQuery.matches || !marqueeTrack || !marqueeFirstGroup) return;

    const dt = marqueeLastTs ? Math.min(0.05, (ts - marqueeLastTs) / 1000) : 0.016;
    marqueeLastTs = ts;

    const groupWidth = marqueeFirstGroup.offsetWidth;
    if (groupWidth > 0) {
      const baseSpeed = 46;
      marqueeOffset += (baseSpeed + marqueeBoost) * dt;
      if (marqueeOffset >= groupWidth) {
        marqueeOffset %= groupWidth;
      }
      marqueeTrack.style.transform = 'translate3d(' + (-Math.round(marqueeOffset * 10) / 10) + 'px, 0, 0)';
    }

    marqueeBoost *= 0.91;
    if (marqueeBoost < 0.2) marqueeBoost = 0;

    marqueeRafId = window.requestAnimationFrame(stepMarquee);
  }

  function syncMarqueeMode() {
    if (!marqueeBand || !marqueeTrack) return;
    if (motionQuery.matches) {
      root.classList.remove('js-marquee');
      marqueeTrack.style.transform = '';
      if (marqueeRafId !== null) {
        window.cancelAnimationFrame(marqueeRafId);
        marqueeRafId = null;
      }
      return;
    }
    root.classList.add('js-marquee');
    if (marqueeVisible && marqueeRafId === null) {
      marqueeLastTs = 0;
      marqueeRafId = window.requestAnimationFrame(stepMarquee);
    }
  }

  if (marqueeBand && 'IntersectionObserver' in window) {
    const mqObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          marqueeVisible = entry.isIntersecting;
          if (marqueeVisible && !motionQuery.matches && marqueeRafId === null) {
            marqueeLastTs = 0;
            marqueeRafId = window.requestAnimationFrame(stepMarquee);
          }
        }
      },
      { rootMargin: '120px 0px 120px 0px', threshold: 0 }
    );
    mqObs.observe(marqueeBand);
  }

  // --- Magnetic tactile CTA buttons ---
  for (const btn of magneticButtons) {
    btn.addEventListener(
      'pointermove',
      (e) => {
        if (motionQuery.matches || !hoverQuery.matches) return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        const cx = Math.round(Math.max(-5, Math.min(5, dx)) * 10) / 10;
        const cy = Math.round(Math.max(-3.5, Math.min(3.5, dy)) * 10) / 10;
        btn.style.transform = 'translate3d(' + cx + 'px, ' + cy + 'px, 0)';
      },
      { passive: true }
    );

    btn.addEventListener(
      'pointerleave',
      () => {
        btn.style.transform = '';
      },
      { passive: true }
    );
  }

  // --- Chapter 4 Mechanical Mac Keycap Chord Sequence + Interactive Press ---
  let keycapTimer = null;
  let keycapVisible = false;
  let keycapWavePlayed = false;
  let chordIndex = 0;
  let userHoldUntil = 0;

  const chords = [
    [1, 4],
    [2, 6],
    [1, 0],
    [3, 5]
  ];

  function clearKeycaps() {
    for (const k of keycaps) k.classList.remove('is-pressed');
  }

  function playKeycapChord() {
    if (!keycapVisible || motionQuery.matches || keycaps.length === 0) return;
    if (Date.now() < userHoldUntil) {
      keycapTimer = window.setTimeout(playKeycapChord, 1600);
      return;
    }

    clearKeycaps();
    const pair = chords[chordIndex % chords.length];
    chordIndex += 1;

    for (const idx of pair) {
      if (keycaps[idx]) keycaps[idx].classList.add('is-pressed');
    }

    window.setTimeout(clearKeycaps, 420);
    keycapTimer = window.setTimeout(playKeycapChord, 2900);
  }

  function runInitialKeycapWave() {
    keycaps.forEach((key, idx) => {
      window.setTimeout(() => {
        if (motionQuery.matches) return;
        key.classList.add('is-pressed');
        window.setTimeout(() => key.classList.remove('is-pressed'), 180);
      }, 160 + idx * 65);
    });
  }

  if (keycapDeck && keycaps.length > 0) {
    for (const key of keycaps) {
      key.addEventListener('click', () => {
        if (motionQuery.matches) return;
        userHoldUntil = Date.now() + 3200;
        clearKeycaps();
        key.classList.add('is-pressed');
        window.setTimeout(() => key.classList.remove('is-pressed'), 220);
      });
    }

    if ('IntersectionObserver' in window) {
      const kbdObs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            keycapVisible = entry.isIntersecting;
            if (keycapVisible && !motionQuery.matches) {
              if (!keycapWavePlayed) {
                keycapWavePlayed = true;
                runInitialKeycapWave();
                if (keycapTimer !== null) window.clearTimeout(keycapTimer);
                keycapTimer = window.setTimeout(playKeycapChord, 1500);
              } else if (keycapTimer === null) {
                keycapTimer = window.setTimeout(playKeycapChord, 1200);
              }
            } else if (!keycapVisible && keycapTimer !== null) {
              window.clearTimeout(keycapTimer);
              keycapTimer = null;
              clearKeycaps();
            }
          }
        },
        { threshold: 0.2 }
      );
      kbdObs.observe(keycapDeck);
    }
  }

  // --- Scroll-driven hardware parallax & call-and-response scrub ---
  function clearScrollTransforms() {
    for (const answer of answerLines) answer.style.transform = '';
    if (dockDevice) dockDevice.style.transform = '';
    if (typeDevice) typeDevice.style.transform = '';
  }

  function applyDeviceParallax(el, maxShift) {
    if (!el) return;
    const viewportH = window.innerHeight || 844;
    const rect = el.getBoundingClientRect();
    if (rect.bottom < -100 || rect.top > viewportH + 100) return;
    const centerNorm = (rect.top + rect.height * 0.5 - viewportH * 0.5) / (viewportH * 0.65);
    const clamped = Math.max(-1, Math.min(1, centerNorm));
    const shiftY = Math.round(clamped * maxShift * 10) / 10;
    el.style.transform = Math.abs(shiftY) > 0.25 ? 'translate3d(0, ' + shiftY + 'px, 0)' : '';
  }

  let scrollRafPending = false;

  function updateScrollState() {
    scrollRafPending = false;
    updateNavAndProgress();

    const currentScrollY = window.scrollY || 0;
    const deltaScroll = Math.abs(currentScrollY - lastScrollY);
    lastScrollY = currentScrollY;

    if (!motionQuery.matches && deltaScroll > 0) {
      marqueeBoost = Math.min(220, marqueeBoost + deltaScroll * 2.4);
    }

    if (motionQuery.matches) {
      if (heroBezel) heroBezel.style.transform = '';
      clearScrollTransforms();
      return;
    }

    const viewportH = window.innerHeight || 844;

    for (const item of revealItems) {
      if (!item.classList.contains('is-in')) {
        const rect = item.getBoundingClientRect();
        if (rect.top < viewportH + 80) {
          item.classList.add('is-in');
          if (revealObserver) revealObserver.unobserve(item);
        }
      }
    }

    const { startY, endY } = getHeroScrubBounds();
    const rawP = (currentScrollY - startY) / Math.max(1, endY - startY);
    heroState.targetProgress = Math.max(0, Math.min(1, rawP));
    wakeHeroLoop();

    applyDeviceParallax(dockDevice, 7);
    applyDeviceParallax(typeDevice, 6);

    for (const answer of answerLines) {
      const rect = answer.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > viewportH + 120) continue;

      if (rect.top <= viewportH * 0.8) {
        answer.style.transform = '';
      } else {
        const progress = Math.max(0, Math.min(1, (viewportH * 1.04 - rect.top) / (viewportH * 0.24)));
        const offsetY = Math.round((1 - progress) * 16 * 10) / 10;
        answer.style.transform = offsetY > 0.25 ? 'translate3d(0, ' + offsetY + 'px, 0)' : '';
      }
    }
  }

  function requestScrollUpdate() {
    if (scrollRafPending) return;
    scrollRafPending = true;
    window.requestAnimationFrame(updateScrollState);
  }

  preloadFrames();
  syncMarqueeMode();
  setupReveals();
  syncHeroBeatUI(0);
  updateScrollState();

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      preloadFrames();
      syncMarqueeMode();
      setupReveals();
      updateScrollState();
    });
  }
})();
