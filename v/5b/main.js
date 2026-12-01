(() => {
  const TOTAL_FRAMES = 73;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopQuery = window.matchMedia('(min-width: 960px)');
  const hoverQuery = window.matchMedia('(hover: hover)');
  const root = document.documentElement;

  const navProgress = document.querySelector('.nav-progress');
  const showcase = document.querySelector('.showcase');
  const scrubTrack = document.querySelector('.scrub-track');
  const canvas = document.querySelector('.scrub-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  const posterImg = document.querySelector('.scrub-poster');
  const tapRipple = document.querySelector('.tap-ripple');

  const iphoneStage = document.querySelector('[data-tilt-stage]');
  const iphoneRig = document.querySelector('.iphone-rig');

  const mobileBeats = Array.from(document.querySelectorAll('[data-m-beat]'));
  const pillButtons = Array.from(document.querySelectorAll('.scrub-pill[data-beat-btn]'));
  const desktopBeatButtons = Array.from(document.querySelectorAll('.d-beat[data-beat-btn]'));
  const allBeatButtons = Array.from(document.querySelectorAll('[data-beat-btn]'));

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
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

  // Beat windows in normalized scroll progress [0..1]
  const BEATS = [
    { start: 0.0, end: 0.15, jumpTo: 0.02, frameStart: 0, frameEnd: 5 },
    { start: 0.15, end: 0.44, jumpTo: 0.36, frameStart: 6, frameEnd: 24 },
    { start: 0.44, end: 0.74, jumpTo: 0.58, frameStart: 24, frameEnd: 54 },
    { start: 0.74, end: 1.0, jumpTo: 0.9, frameStart: 55, frameEnd: 72 }
  ];

  // --- Progressive 3-Tier Frame Loader ---
  const frames = new Array(TOTAL_FRAMES).fill(null);
  const loadedFlags = new Array(TOTAL_FRAMES).fill(false);
  let lastDrawnFrame = -1;

  function frameUrl(index) {
    return 'frames/f' + String(index).padStart(2, '0') + '.webp';
  }

  function findNearestLoaded(targetIdx) {
    if (loadedFlags[targetIdx]) return targetIdx;
    for (let dist = 1; dist < TOTAL_FRAMES; dist++) {
      const lo = targetIdx - dist;
      const hi = targetIdx + dist;
      if (lo >= 0 && loadedFlags[lo]) return lo;
      if (hi < TOTAL_FRAMES && loadedFlags[hi]) return hi;
    }
    return -1;
  }

  function drawFrame(targetIdx) {
    if (!ctx || !canvas) return;
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetIdx));
    const best = findNearestLoaded(clamped);
    if (best === -1 || best === lastDrawnFrame) return;
    const img = frames[best];
    if (!img) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    lastDrawnFrame = best;
  }

  function loadSingleFrame(idx) {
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
        if (lastDrawnFrame === -1 && idx === 0) {
          drawFrame(0);
        } else {
          // Redraw current smoothed position if a closer frame arrived
          const curFrameIdx = progressToFrameIndex(scrubState.curProgress);
          if (Math.abs(idx - curFrameIdx) <= 4) {
            lastDrawnFrame = -1;
            drawFrame(curFrameIdx);
          }
        }
        resolve();
      };
      img.onerror = () => resolve();
      img.src = frameUrl(idx);
    });
  }

  async function preloadFrameSequence() {
    if (posterImg && posterImg.complete && posterImg.naturalWidth > 0) {
      frames[0] = posterImg;
      loadedFlags[0] = true;
      drawFrame(0);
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

    await Promise.all(tier1.map(loadSingleFrame));

    const loadBatch = async (list, batchSize) => {
      for (let i = 0; i < list.length; i += batchSize) {
        if (motionQuery.matches) return;
        await Promise.all(list.slice(i, i + batchSize).map(loadSingleFrame));
      }
    };

    await loadBatch(tier2, 8);
    await loadBatch(tier3, 10);
  }

  // --- Piecewise Progress -> Frame Mapping ---
  function progressToFrameIndex(p) {
    const clamped = Math.max(0, Math.min(1, p));
    if (clamped >= 0.96) return 72;

    for (const beat of BEATS) {
      const effectiveEnd = beat.end === 1.0 ? 0.96 : beat.end;
      if (clamped <= effectiveEnd) {
        const local = (clamped - beat.start) / Math.max(0.001, effectiveEnd - beat.start);
        return Math.round(beat.frameStart + local * (beat.frameEnd - beat.frameStart));
      }
    }
    return 72;
  }

  // --- Compute Scrub Scroll Bounds (Mobile vs Desktop) ---
  function getScrubBounds() {
    const scrollY = window.scrollY || 0;
    const viewportH = window.innerHeight || 844;

    if (desktopQuery.matches && showcase) {
      const rect = showcase.getBoundingClientRect();
      const startY = scrollY + rect.top;
      const endY = startY + Math.max(1, rect.height - viewportH);
      return { startY, endY };
    }

    if (scrubTrack) {
      const rect = scrubTrack.getBoundingClientRect();
      const trackTop = scrollY + rect.top;
      const startY = Math.max(0, trackTop - viewportH * 0.34);
      const endY = trackTop + Math.max(1, rect.height - viewportH + 50);
      return { startY, endY };
    }

    return { startY: 0, endY: 1000 };
  }

  // --- Damped 60-120fps Scrub & Hardware Tilt Engine ---
  const scrubState = {
    targetProgress: 0,
    curProgress: 0,
    pointerRX: 0,
    pointerRY: 0,
    curRX: 0,
    curRY: 0,
    rafId: null
  };

  function updateBeatUI(p) {
    let activeIdx = 0;
    for (let i = 0; i < BEATS.length; i++) {
      if (p >= BEATS[i].start) activeIdx = i;
    }

    for (let i = 0; i < mobileBeats.length; i++) {
      mobileBeats[i].classList.toggle('is-active', i === activeIdx);
    }

    for (let i = 0; i < BEATS.length; i++) {
      const b = BEATS[i];
      let fill = 0;
      if (p >= b.end) fill = 1;
      else if (p > b.start) fill = (p - b.start) / Math.max(0.001, b.end - b.start);
      const val = fill.toFixed(3);

      if (pillButtons[i]) {
        pillButtons[i].classList.toggle('is-active', i === activeIdx);
        pillButtons[i].style.setProperty('--beat-p', val);
      }
      if (desktopBeatButtons[i]) {
        desktopBeatButtons[i].classList.toggle('is-active', i === activeIdx);
        desktopBeatButtons[i].style.setProperty('--beat-p', val);
      }
    }

    if (tapRipple) {
      const showTap = p >= 0.11 && p <= 0.21;
      tapRipple.classList.toggle('is-pulsing', showTap);
    }
  }

  function stepScrubLoop() {
    scrubState.rafId = null;

    if (motionQuery.matches) {
      if (iphoneRig) iphoneRig.style.transform = '';
      return;
    }

    const pDiff = scrubState.targetProgress - scrubState.curProgress;
    scrubState.curProgress += pDiff * 0.28;
    if (Math.abs(pDiff) < 0.0005) {
      scrubState.curProgress = scrubState.targetProgress;
    }

    const frameIdx = progressToFrameIndex(scrubState.curProgress);
    drawFrame(frameIdx);
    updateBeatUI(scrubState.curProgress);

    // Subtle 3D tilt on desktop pointer hover
    scrubState.curRX += (scrubState.pointerRX - scrubState.curRX) * 0.16;
    scrubState.curRY += (scrubState.pointerRY - scrubState.curRY) * 0.16;

    if (iphoneRig) {
      const rx = Math.round(scrubState.curRX * 100) / 100;
      const ry = Math.round(scrubState.curRY * 100) / 100;
      if (Math.abs(rx) < 0.03 && Math.abs(ry) < 0.03) {
        iphoneRig.style.transform = '';
      } else {
        iphoneRig.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      }
    }

    const stillMoving =
      Math.abs(scrubState.targetProgress - scrubState.curProgress) > 0.0005 ||
      Math.abs(scrubState.pointerRX - scrubState.curRX) > 0.03 ||
      Math.abs(scrubState.pointerRY - scrubState.curRY) > 0.03;

    if (stillMoving) {
      scrubState.rafId = window.requestAnimationFrame(stepScrubLoop);
    }
  }

  function wakeScrubLoop() {
    if (scrubState.rafId !== null || motionQuery.matches) return;
    scrubState.rafId = window.requestAnimationFrame(stepScrubLoop);
  }

  // Interactive Beat Pill Jump
  for (const btn of allBeatButtons) {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-beat-btn') || 0);
      const beat = BEATS[idx];
      if (!beat) return;
      const { startY, endY } = getScrubBounds();
      const targetScrollY = startY + beat.jumpTo * (endY - startY);
      window.scrollTo({
        top: Math.max(0, Math.round(targetScrollY)),
        behavior: motionQuery.matches ? 'auto' : 'smooth'
      });
    });
  }

  // Desktop 3D Studio Tilt on Starlight iPhone
  if (iphoneStage && iphoneRig) {
    iphoneStage.addEventListener(
      'pointermove',
      (e) => {
        if (motionQuery.matches || !hoverQuery.matches) return;
        const rect = iphoneStage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        scrubState.pointerRY = Math.max(-7, Math.min(7, nx * 6));
        scrubState.pointerRX = Math.max(-5, Math.min(5, -ny * 4.5));
        wakeScrubLoop();
      },
      { passive: true }
    );

    iphoneStage.addEventListener(
      'pointerleave',
      () => {
        scrubState.pointerRX = 0;
        scrubState.pointerRY = 0;
        wakeScrubLoop();
      },
      { passive: true }
    );
  }

  // --- Magnetic Store Buttons ---
  for (const btn of magneticButtons) {
    btn.addEventListener(
      'pointermove',
      (e) => {
        if (motionQuery.matches || !hoverQuery.matches) return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
        const cx = Math.round(Math.max(-4.5, Math.min(4.5, dx)) * 10) / 10;
        const cy = Math.round(Math.max(-3, Math.min(3, dy)) * 10) / 10;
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

  // --- Tactile Mac Keycap Chords & Clicks ---
  let keycapTimer = null;
  let keycapVisible = false;
  let keycapWaveDone = false;
  let chordCursor = 0;
  let manualPauseUntil = 0;

  const CHORDS = [
    [1, 4], // Command + Shift
    [2, 6], // Option + Arrows
    [1, 0], // Command + esc
    [3, 5]  // Control + F1..F12
  ];

  function releaseAllKeys() {
    for (const k of keycaps) k.classList.remove('is-pressed');
  }

  function stepChordSequence() {
    if (!keycapVisible || motionQuery.matches || keycaps.length === 0) return;
    if (Date.now() < manualPauseUntil) {
      keycapTimer = window.setTimeout(stepChordSequence, 1500);
      return;
    }
    releaseAllKeys();
    const pair = CHORDS[chordCursor % CHORDS.length];
    chordCursor += 1;
    for (const idx of pair) {
      if (keycaps[idx]) keycaps[idx].classList.add('is-pressed');
    }
    window.setTimeout(releaseAllKeys, 420);
    keycapTimer = window.setTimeout(stepChordSequence, 2800);
  }

  if (keycapDeck && keycaps.length > 0) {
    for (const key of keycaps) {
      key.addEventListener('click', () => {
        if (motionQuery.matches) return;
        manualPauseUntil = Date.now() + 3000;
        releaseAllKeys();
        key.classList.add('is-pressed');
        window.setTimeout(() => key.classList.remove('is-pressed'), 220);
      });
    }

    if ('IntersectionObserver' in window) {
      const kObs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            keycapVisible = entry.isIntersecting;
            if (keycapVisible && !motionQuery.matches) {
              if (!keycapWaveDone) {
                keycapWaveDone = true;
                keycaps.forEach((k, i) => {
                  window.setTimeout(() => {
                    if (motionQuery.matches) return;
                    k.classList.add('is-pressed');
                    window.setTimeout(() => k.classList.remove('is-pressed'), 170);
                  }, 140 + i * 60);
                });
                keycapTimer = window.setTimeout(stepChordSequence, 1400);
              } else if (keycapTimer === null) {
                keycapTimer = window.setTimeout(stepChordSequence, 1100);
              }
            } else if (!keycapVisible && keycapTimer !== null) {
              window.clearTimeout(keycapTimer);
              keycapTimer = null;
              releaseAllKeys();
            }
          }
        },
        { threshold: 0.2 }
      );
      kObs.observe(keycapDeck);
    }
  }

  // --- Transform-Only Scroll Reveals (Zero opacity-0 holes) ---
  let revealObserver = null;
  let initialLoadAnimated = false;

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
    const firstScreenItems = [];

    for (const item of revealItems) {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportH + 60 && rect.bottom > -40) {
        if (!initialLoadAnimated) {
          firstScreenItems.push(item);
        } else {
          item.classList.add('is-in');
        }
      } else {
        revealObserver.observe(item);
      }
    }

    if (!initialLoadAnimated) {
      initialLoadAnimated = true;
      if (firstScreenItems.length > 0) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            for (const item of firstScreenItems) item.classList.add('is-in');
          });
        });
      }
    }
  }

  // --- Scroll Progress, Nav Spy & Scrub Target Update ---
  let scrollTickPending = false;

  function updateOnScroll() {
    scrollTickPending = false;
    const scrollY = window.scrollY || 0;
    const viewportH = window.innerHeight || 844;
    const maxScroll = Math.max(1, root.scrollHeight - viewportH);

    if (navProgress) {
      const np = Math.max(0, Math.min(1, scrollY / maxScroll));
      navProgress.style.transform = 'scaleX(' + np.toFixed(4) + ')';
    }

    if (navTargets.length > 0) {
      const probe = 120;
      let active = null;
      for (const entry of navTargets) {
        const r = entry.section.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) {
          active = entry.link;
          break;
        }
      }
      for (const entry of navTargets) {
        entry.link.classList.toggle('is-active', entry.link === active);
      }
    }

    if (motionQuery.matches) return;

    for (const item of revealItems) {
      if (!item.classList.contains('is-in')) {
        const r = item.getBoundingClientRect();
        if (r.top < viewportH + 70) {
          item.classList.add('is-in');
          if (revealObserver) revealObserver.unobserve(item);
        }
      }
    }

    const { startY, endY } = getScrubBounds();
    const raw = (scrollY - startY) / Math.max(1, endY - startY);
    scrubState.targetProgress = Math.max(0, Math.min(1, raw));
    wakeScrubLoop();
  }

  function requestScrollTick() {
    if (scrollTickPending) return;
    scrollTickPending = true;
    window.requestAnimationFrame(updateOnScroll);
  }

  preloadFrameSequence();
  setupReveals();
  updateOnScroll();
  updateBeatUI(0);

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      preloadFrameSequence();
      setupReveals();
      updateOnScroll();
    });
  }
})();
