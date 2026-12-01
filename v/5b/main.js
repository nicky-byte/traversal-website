(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverQuery = window.matchMedia('(hover: hover)');
  const root = document.documentElement;

  const scrollProgressEl = document.querySelector('.scroll-progress');
  const heroSection = document.querySelector('.hero');
  const heroBezel = document.querySelector('.hero-phone-bezel');
  const heroSticker = document.querySelector('.sticker-hero');
  const heroVideo = document.querySelector('.hero-phone-video');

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

  let scrollRafPending = false;
  let revealObserver = null;

  // --- Video motion sync ---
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

  // --- Choreographed reveals (zero opacity-0 holes; animated hero entrance on load) ---
  let initialEntranceDone = false;

  function setupReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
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

    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: '0px 0px 90px 0px',
        threshold: 0.01
      }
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
            for (const item of immediateItems) {
              item.classList.add('is-in');
            }
          });
        });
      }
    }
  }

  // --- Hero 3D hardware spring tilt + scroll scrub ---
  const heroTilt = {
    pointerRX: 0,
    pointerRY: 0,
    pointerSX: 0,
    pointerSY: 0,
    scrollYShift: 0,
    scrollRZ: 0,
    scrollRX: 0,
    curRX: 0,
    curRY: 0,
    curRZ: 0,
    curY: 0,
    curSX: 0,
    curSY: 0,
    rafId: null
  };

  function stepHeroSpring() {
    heroTilt.rafId = null;
    if (motionQuery.matches || !heroBezel) {
      if (heroBezel) heroBezel.style.transform = '';
      if (heroSticker) {
        heroSticker.style.setProperty('--sx', '0px');
        heroSticker.style.setProperty('--sy', '0px');
      }
      return;
    }

    const targetRX = heroTilt.pointerRX + heroTilt.scrollRX;
    const targetRY = heroTilt.pointerRY;
    const targetRZ = heroTilt.scrollRZ;
    const targetY = heroTilt.scrollYShift;
    const targetSX = heroTilt.pointerSX;
    const targetSY = heroTilt.pointerSY;

    const ease = 0.15;
    heroTilt.curRX += (targetRX - heroTilt.curRX) * ease;
    heroTilt.curRY += (targetRY - heroTilt.curRY) * ease;
    heroTilt.curRZ += (targetRZ - heroTilt.curRZ) * ease;
    heroTilt.curY += (targetY - heroTilt.curY) * ease;
    heroTilt.curSX += (targetSX - heroTilt.curSX) * ease;
    heroTilt.curSY += (targetSY - heroTilt.curSY) * ease;

    const rx = Math.round(heroTilt.curRX * 100) / 100;
    const ry = Math.round(heroTilt.curRY * 100) / 100;
    const rz = Math.round(heroTilt.curRZ * 100) / 100;
    const ty = Math.round(heroTilt.curY * 100) / 100;

    if (Math.abs(rx) < 0.02 && Math.abs(ry) < 0.02 && Math.abs(rz) < 0.02 && Math.abs(ty) < 0.05) {
      heroBezel.style.transform = '';
    } else {
      heroBezel.style.transform =
        'translate3d(0, ' + ty + 'px, 0) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) rotate(' + rz + 'deg)';
    }

    if (heroSticker) {
      heroSticker.style.setProperty('--sx', (Math.round(heroTilt.curSX * 10) / 10) + 'px');
      heroSticker.style.setProperty('--sy', (Math.round(heroTilt.curSY * 10) / 10) + 'px');
    }

    const unsettled =
      Math.abs(targetRX - heroTilt.curRX) > 0.02 ||
      Math.abs(targetRY - heroTilt.curRY) > 0.02 ||
      Math.abs(targetRZ - heroTilt.curRZ) > 0.02 ||
      Math.abs(targetY - heroTilt.curY) > 0.05 ||
      Math.abs(targetSX - heroTilt.curSX) > 0.05 ||
      Math.abs(targetSY - heroTilt.curSY) > 0.05;

    if (unsettled) {
      heroTilt.rafId = window.requestAnimationFrame(stepHeroSpring);
    }
  }

  function wakeHeroSpring() {
    if (heroTilt.rafId !== null || motionQuery.matches) return;
    heroTilt.rafId = window.requestAnimationFrame(stepHeroSpring);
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
        heroTilt.pointerRY = Math.max(-8.5, Math.min(8.5, nx * 7.5));
        heroTilt.pointerRX = Math.max(-6.5, Math.min(6.5, -ny * 5.5));
        heroTilt.pointerSX = Math.max(-6, Math.min(6, nx * -5));
        heroTilt.pointerSY = Math.max(-5, Math.min(5, ny * -4));
        wakeHeroSpring();
      },
      { passive: true }
    );

    heroSection.addEventListener(
      'pointerleave',
      () => {
        heroTilt.pointerRX = 0;
        heroTilt.pointerRY = 0;
        heroTilt.pointerSX = 0;
        heroTilt.pointerSY = 0;
        wakeHeroSpring();
      },
      { passive: true }
    );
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

  // --- Magnetic tactile CTA buttons (hover devices) ---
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
    [1, 4], // Command + Shift
    [2, 6], // Option + Arrows
    [1, 0], // Command + esc
    [3, 5]  // Control + F1..F12
  ];

  function clearKeycaps() {
    for (const k of keycaps) {
      k.classList.remove('is-pressed');
    }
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
      if (keycaps[idx]) {
        keycaps[idx].classList.add('is-pressed');
      }
    }

    window.setTimeout(() => {
      clearKeycaps();
    }, 420);

    keycapTimer = window.setTimeout(playKeycapChord, 2900);
  }

  function runInitialKeycapWave() {
    keycaps.forEach((key, idx) => {
      window.setTimeout(() => {
        if (motionQuery.matches) return;
        key.classList.add('is-pressed');
        window.setTimeout(() => {
          key.classList.remove('is-pressed');
        }, 180);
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
        window.setTimeout(() => {
          key.classList.remove('is-pressed');
        }, 220);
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
    for (const answer of answerLines) {
      answer.style.transform = '';
    }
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
      heroTilt.scrollYShift = 0;
      heroTilt.scrollRZ = 0;
      heroTilt.scrollRX = 0;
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
          if (revealObserver) {
            revealObserver.unobserve(item);
          }
        }
      }
    }

    if (heroSection && heroBezel) {
      const heroRect = heroSection.getBoundingClientRect();
      if (heroRect.bottom > -80 && heroRect.top < viewportH) {
        const scrolled = Math.max(0, -heroRect.top);
        const progress = Math.min(1, scrolled / Math.max(260, heroRect.height * 0.75));
        heroTilt.scrollYShift = progress * -16;
        heroTilt.scrollRZ = progress * -2.0;
        heroTilt.scrollRX = progress * 3.5;
        wakeHeroSpring();
      }
    }

    applyDeviceParallax(dockDevice, 10);
    applyDeviceParallax(typeDevice, 9);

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

  syncVideoMotion();
  syncMarqueeMode();
  setupReveals();
  updateScrollState();

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      syncVideoMotion();
      syncMarqueeMode();
      setupReveals();
      updateScrollState();
    });
  }
})();
