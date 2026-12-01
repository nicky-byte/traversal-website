(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const navEl = document.querySelector('.top-nav');
  const trackEl = document.querySelector('.experience-track');
  const stageEl = document.querySelector('.experience-stage');

  const bgPaper = document.querySelector('.bg-paper');
  const bgInk = document.querySelector('.bg-ink');
  const bgBeat3Slab = document.querySelector('.bg-beat3-slab');

  const beatPanels = [
    document.querySelector('.beat-0'),
    document.querySelector('.beat-1'),
    document.querySelector('.beat-2'),
    document.querySelector('.beat-3')
  ];
  const beatPills = Array.from(document.querySelectorAll('[data-beat-jump]'));

  const popB1a = document.querySelector('[data-pop="b1a"]');
  const popB1b = document.querySelector('[data-pop="b1b"]');
  const popB2a = document.querySelector('[data-pop="b2a"]');
  const popB2b = document.querySelector('[data-pop="b2b"]');
  const popB3a = document.querySelector('[data-pop="b3a"]');

  const phoneRig = document.querySelector('.pinned-phone-rig');
  const closeupLoupe = document.querySelector('.closeup-loupe');
  const screenVideo = document.querySelector('.screen-video');
  const screenHome = document.querySelector('.screen-home');
  const screenFull = document.querySelector('.screen-full');
  const touchRing = document.querySelector('.touch-ring');
  const screenDock = document.querySelector('.screen-dock');
  const screenType = document.querySelector('.screen-type');
  const screenMenu = document.querySelector('.screen-menu');

  const phonePops = [
    document.querySelector('.phone-pop-0'),
    document.querySelector('.phone-pop-1'),
    document.querySelector('.phone-pop-2'),
    document.querySelector('.phone-pop-3')
  ];

  const vermilionTitle = document.querySelector('.vermilion-title');
  const stampGone = document.querySelector('.stamp-gone');
  const kineticRowEls = Array.from(document.querySelectorAll('.kinetic-row'));
  const moveRowEls = Array.from(document.querySelectorAll('.move-row'));

  const metrics = {
    vw: 390,
    vh: 844,
    isMobile: true,
    isNarrow: false,
    pinStart: 0,
    pinDistance: 2162,
    vermilionHeadY: 0,
    kineticItems: [],
    moveItems: []
  };

  let latestScrollY = window.scrollY || 0;
  let rafId = 0;
  let activeBeat = 0;
  let trackInView = true;
  let videoPlayingWanted = false;

  function clamp01(v) {
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  }

  function range(v, a, b) {
    if (v <= a) return 0;
    if (v >= b) return 1;
    return (v - a) / (b - a);
  }

  function easeOutCubic(t) {
    const inv = 1 - t;
    return 1 - inv * inv * inv;
  }

  function easeInCubic(t) {
    return t * t * t;
  }

  function easeOutBack(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const u = t - 1;
    return 1 + c3 * u * u * u + c1 * u * u;
  }

  function round3(n) {
    return Math.round(n * 1000) / 1000;
  }

  // Offset helper called ONLY inside measure(), never during scroll or rAF
  function pageTop(el) {
    let y = 0;
    let node = el;
    while (node) {
      y += node.offsetTop || 0;
      node = node.offsetParent;
    }
    return y;
  }

  function syncVideoPlayback(shouldPlay) {
    if (!screenVideo) return;
    const nextWanted = Boolean(shouldPlay && !motionQuery.matches && trackInView);
    if (nextWanted === videoPlayingWanted) return;
    videoPlayingWanted = nextWanted;

    if (nextWanted) {
      const p = screenVideo.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } else {
      screenVideo.pause();
    }
  }

  function setActiveBeat(nextBeat) {
    if (nextBeat === activeBeat) return;
    activeBeat = nextBeat;
    for (let i = 0; i < beatPanels.length; i++) {
      if (beatPanels[i]) {
        beatPanels[i].classList.toggle('is-active', i === nextBeat);
      }
    }
    for (let i = 0; i < beatPills.length; i++) {
      beatPills[i].classList.toggle('is-active', i === nextBeat);
    }
  }

  function applyStickerPop(el, p, start, end, deg) {
    if (!el) return;
    const raw = range(p, start, end);
    const s = easeOutBack(raw);
    const op = clamp01(raw * 2.2);
    const scale = round3(0.48 + 0.52 * s);
    el.style.opacity = String(round3(op));
    el.style.transform = 'scale(' + scale + ') rotate(' + deg + 'deg)';
  }

  function applyPhoneBadge(el, op, scale, deg) {
    if (!el) return;
    el.style.opacity = String(round3(op));
    el.style.transform = 'scale(' + round3(scale) + ') rotate(' + deg + 'deg)';
  }

  function clearInlineStylesForReducedMotion() {
    const clearEls = [
      bgPaper,
      bgInk,
      bgBeat3Slab,
      phoneRig,
      closeupLoupe,
      screenVideo,
      screenHome,
      screenFull,
      touchRing,
      screenDock,
      screenType,
      screenMenu,
      popB1a,
      popB1b,
      popB2a,
      popB2b,
      popB3a,
      vermilionTitle,
      stampGone,
      ...beatPanels,
      ...phonePops
    ];

    for (const el of clearEls) {
      if (!el) continue;
      el.style.transform = '';
      el.style.opacity = '';
    }

    for (const item of metrics.kineticItems) {
      if (item.qEl) {
        item.qEl.style.transform = '';
        item.qEl.style.opacity = '';
      }
      if (item.aEl) {
        item.aEl.style.transform = '';
        item.aEl.style.opacity = '';
      }
    }

    for (const item of metrics.moveItems) {
      item.el.style.transform = '';
      item.el.style.opacity = '';
    }
  }

  function measure() {
    metrics.vw = window.innerWidth || 390;
    metrics.vh = window.innerHeight || 844;
    metrics.isMobile = metrics.vw < 960;
    metrics.isNarrow = metrics.vw < 380;

    if (motionQuery.matches) {
      syncVideoPlayback(false);
      clearInlineStylesForReducedMotion();
      return;
    }

    const navH = navEl ? navEl.offsetHeight : 52;

    if (trackEl && stageEl) {
      const trackTop = pageTop(trackEl);
      const trackHeight = trackEl.offsetHeight;
      const stageHeight = stageEl.offsetHeight;
      metrics.pinStart = Math.max(0, trackTop - navH);
      metrics.pinDistance = Math.max(1, trackHeight - stageHeight);
    }

    if (vermilionTitle) {
      metrics.vermilionHeadY = pageTop(vermilionTitle) + vermilionTitle.offsetHeight * 0.5;
    }

    metrics.kineticItems = kineticRowEls.map((row) => ({
      qEl: row.querySelector('.k-question'),
      aEl: row.querySelector('.k-answer'),
      centerY: pageTop(row) + row.offsetHeight * 0.5,
      tilt: Number(row.getAttribute('data-tilt')) || -1.2
    }));

    metrics.moveItems = moveRowEls.map((row) => ({
      el: row,
      centerY: pageTop(row) + row.offsetHeight * 0.5
    }));

    latestScrollY = window.scrollY || 0;
    requestRender();
  }

  function renderFrame() {
    rafId = 0;

    if (motionQuery.matches) {
      return;
    }

    const y = latestScrollY;
    const vh = metrics.vh;

    // -------------------------------------------------------
    // ACT 1: Pinned phone + colour-block wipes + sliding copy
    // -------------------------------------------------------
    const p = clamp01((y - metrics.pinStart) / metrics.pinDistance);

    const nextBeat = p < 0.25 ? 0 : p < 0.50 ? 1 : p < 0.76 ? 2 : 3;
    setActiveBeat(nextBeat);

    // 1. Solid colour-block wipes (GPU translate3d only)
    if (bgPaper) {
      const wPaper = easeOutCubic(range(p, 0.21, 0.27));
      const xPaper = round3((wPaper - 1) * 102);
      bgPaper.style.transform = 'translate3d(' + xPaper + '%, 0, 0)';
    }

    if (bgInk) {
      const wInk = easeOutCubic(range(p, 0.47, 0.53));
      const xInk = round3((1 - wInk) * 102);
      bgInk.style.transform = 'translate3d(' + xInk + '%, 0, 0)';
    }

    if (bgBeat3Slab) {
      const wSlab = easeOutCubic(range(p, 0.73, 0.79));
      const offsetPct = round3((1 - wSlab) * 103);
      if (metrics.isMobile) {
        bgBeat3Slab.style.transform = 'translate3d(0, ' + offsetPct + '%, 0)';
      } else {
        bgBeat3Slab.style.transform = 'translate3d(' + offsetPct + '%, 0, 0)';
      }
    }

    // 2. Story Beat Panels + Popping Stickers
    if (beatPanels[0]) {
      const out0 = easeInCubic(range(p, 0.19, 0.24));
      beatPanels[0].style.opacity = String(round3(1 - out0));
      beatPanels[0].style.transform = 'translate3d(0, ' + round3(-28 * out0) + 'px, 0)';
    }

    if (beatPanels[1]) {
      const in1 = easeOutCubic(range(p, 0.25, 0.30));
      const out1 = easeInCubic(range(p, 0.45, 0.50));
      const op1 = in1 * (1 - out1);
      const x1 = (1 - in1) * -36 - out1 * 26;
      beatPanels[1].style.opacity = String(round3(op1));
      beatPanels[1].style.transform = 'translate3d(' + round3(x1) + 'px, 0, 0)';
      applyStickerPop(popB1a, p, 0.25, 0.30, -2);
      applyStickerPop(popB1b, p, 0.26, 0.31, 2);
    }

    if (beatPanels[2]) {
      const in2 = easeOutCubic(range(p, 0.50, 0.55));
      const out2 = easeInCubic(range(p, 0.71, 0.76));
      const op2 = in2 * (1 - out2);
      const x2 = (1 - in2) * 36;
      const y2 = -24 * out2;
      beatPanels[2].style.opacity = String(round3(op2));
      beatPanels[2].style.transform = 'translate3d(' + round3(x2) + 'px, ' + round3(y2) + 'px, 0)';
      applyStickerPop(popB2a, p, 0.51, 0.56, 2);
      applyStickerPop(popB2b, p, 0.52, 0.57, -1.6);
    }

    if (beatPanels[3]) {
      const in3 = easeOutCubic(range(p, 0.76, 0.81));
      const x3 = (1 - in3) * -34;
      beatPanels[3].style.opacity = String(round3(in3));
      beatPanels[3].style.transform = 'translate3d(' + round3(x3) + 'px, 0, 0)';
      applyStickerPop(popB3a, p, 0.77, 0.82, -2);
    }

    // 3. Pinned Phone Rig posture & upward mobile glide
    if (phoneRig) {
      if (metrics.isMobile) {
        const glide = easeOutCubic(range(p, 0.20, 0.29));
        const liftPx = (metrics.isNarrow ? -14 : -20) * glide;
        const sc = 1 + 0.055 * glide;
        phoneRig.style.transform = 'translate3d(0, ' + round3(liftPx) + 'px, 0) scale(' + round3(sc) + ')';
      } else {
        const t1 = easeOutCubic(range(p, 0.21, 0.28));
        const t2 = easeOutCubic(range(p, 0.47, 0.54));
        const t3 = easeOutCubic(range(p, 0.73, 0.80));
        const sc = 1 + 0.035 * t1 + 0.01 * t2 - 0.025 * t3;
        const rot = -0.9 * t1 + 1.7 * t2 - 0.8 * t3;
        const liftY = -6 * t1 + 6 * t3;
        phoneRig.style.transform =
          'translate3d(0, ' + round3(liftY) + 'px, 0) scale(' + round3(sc) + ') rotate(' + round3(rot) + 'deg)';
      }
    }

    // 4. Pinned Phone Screen capture transitions
    const vidFade = easeOutCubic(range(p, 0.22, 0.27));
    if (screenVideo) {
      screenVideo.style.opacity = String(round3(1 - vidFade));
    }
    syncVideoPlayback(p < 0.29);

    if (screenHome) {
      const homeIn = easeOutCubic(range(p, 0.22, 0.27));
      const tapZoom = easeOutCubic(range(p, 0.36, 0.43));
      const homeOp = homeIn * (1 - tapZoom);
      const homeScale = 1 + 0.14 * tapZoom;
      screenHome.style.opacity = String(round3(homeOp));
      screenHome.style.transform = 'scale(' + round3(homeScale) + ')';
    }

    if (touchRing) {
      const tTap = range(p, 0.29, 0.38);
      if (tTap > 0 && tTap < 1) {
        const ringOp = Math.sin(tTap * Math.PI);
        const ringScale = 0.45 + 1.15 * easeOutCubic(tTap);
        touchRing.style.opacity = String(round3(ringOp));
        touchRing.style.transform = 'scale(' + round3(ringScale) + ')';
      } else {
        touchRing.style.opacity = '0';
      }
    }

    if (screenFull) {
      const fullIn = easeOutCubic(range(p, 0.36, 0.43));
      const dimBehindLoupe = easeOutCubic(range(p, 0.50, 0.55));
      const fullOp = fullIn * (1 - 0.45 * dimBehindLoupe);
      const fullScale = 1.12 - 0.12 * fullIn;
      screenFull.style.opacity = String(round3(clamp01(fullOp)));
      screenFull.style.transform = 'scale(' + round3(fullScale) + ')';
    }

    // Pop-out Close-Up Loupe Card over the pinned phone (Beats 2 & 3)
    if (closeupLoupe) {
      const loupeRaw = range(p, 0.50, 0.56);
      const loupeSpring = easeOutBack(loupeRaw);
      const loupeOp = clamp01(loupeRaw * 2.2);
      const loupeScale = 0.84 + 0.16 * loupeSpring;
      const loupeY = (1 - loupeSpring) * 18;
      closeupLoupe.style.opacity = String(round3(loupeOp));
      closeupLoupe.style.transform =
        'translate3d(-50%, ' + round3(loupeY) + 'px, 0) scale(' + round3(loupeScale) + ')';
    }

    if (screenDock) {
      const dockIn = easeOutCubic(range(p, 0.50, 0.54));
      const dockOut = easeInCubic(range(p, 0.62, 0.66));
      screenDock.style.opacity = String(round3(dockIn * (1 - dockOut)));
      screenDock.style.transform = 'scale(' + round3(1.04 - 0.04 * dockIn) + ')';
    }

    if (screenType) {
      const typeIn = easeOutCubic(range(p, 0.62, 0.67));
      const typeOut = easeInCubic(range(p, 0.74, 0.78));
      screenType.style.opacity = String(round3(typeIn * (1 - typeOut)));
      screenType.style.transform = 'scale(' + round3(1.05 - 0.05 * typeIn) + ')';
    }

    if (screenMenu) {
      const menuIn = easeOutCubic(range(p, 0.75, 0.80));
      screenMenu.style.opacity = String(round3(menuIn));
      screenMenu.style.transform = 'scale(' + round3(1.05 - 0.05 * menuIn) + ')';
    }

    // 5. Phone Bottom Popping Stickers
    const p0Out = easeInCubic(range(p, 0.19, 0.24));
    applyPhoneBadge(phonePops[0], 1 - p0Out, 1 - 0.3 * p0Out, -2);

    const p1In = easeOutBack(range(p, 0.26, 0.33));
    const p1Out = easeInCubic(range(p, 0.45, 0.50));
    applyPhoneBadge(phonePops[1], clamp01(range(p, 0.26, 0.30)) * (1 - p1Out), 0.5 + 0.5 * p1In - 0.25 * p1Out, 2);

    const p2In = easeOutBack(range(p, 0.52, 0.59));
    const p2Out = easeInCubic(range(p, 0.71, 0.76));
    applyPhoneBadge(phonePops[2], clamp01(range(p, 0.52, 0.56)) * (1 - p2Out), 0.5 + 0.5 * p2In - 0.25 * p2Out, -2);

    const p3In = easeOutBack(range(p, 0.78, 0.85));
    applyPhoneBadge(phonePops[3], clamp01(range(p, 0.78, 0.82)), 0.5 + 0.5 * p3In, 1.8);

    // -------------------------------------------------------
    // ACT 2: Solar Vermilion Kinetic Heading + Call/Response
    // -------------------------------------------------------
    const enterStart = y + vh * 0.98;
    const enterEnd = y + vh * 0.72;
    const slideDist = metrics.isMobile ? 16 : 36;

    if (vermilionTitle && metrics.vermilionHeadY > 0) {
      const rawH = range(enterStart - metrics.vermilionHeadY, 0, enterStart - enterEnd);
      const tH = easeOutCubic(rawH);
      vermilionTitle.style.opacity = String(round3(0.35 + 0.65 * tH));
      vermilionTitle.style.transform = 'translate3d(' + round3((1 - tH) * -slideDist) + 'px, 0, 0)';

      if (stampGone) {
        const backG = easeOutBack(rawH);
        const scG = 0.72 + 0.28 * backG;
        const rotG = 4 - 6.2 * backG;
        stampGone.style.transform = 'scale(' + round3(scG) + ') rotate(' + round3(rotG) + 'deg)';
      }
    }

    const span = Math.max(1, enterStart - enterEnd);
    for (let i = 0; i < metrics.kineticItems.length; i++) {
      const item = metrics.kineticItems[i];
      const raw = range(enterStart - item.centerY, 0, span);
      const t = easeOutCubic(raw);
      const back = easeOutBack(raw);

      if (item.qEl) {
        item.qEl.style.opacity = String(round3(0.35 + 0.65 * t));
        item.qEl.style.transform = 'translate3d(' + round3((1 - t) * -slideDist) + 'px, 0, 0)';
      }
      if (item.aEl) {
        const sc = 0.88 + 0.12 * back;
        const rot = item.tilt * back;
        item.aEl.style.opacity = String(round3(0.3 + 0.7 * t));
        item.aEl.style.transform =
          'translate3d(' + round3((1 - t) * slideDist) + 'px, 0, 0) scale(' + round3(sc) + ') rotate(' + round3(rot) + 'deg)';
      }
    }

    // -------------------------------------------------------
    // ACT 3: Three Quick Moves entrance settle
    // -------------------------------------------------------
    for (let i = 0; i < metrics.moveItems.length; i++) {
      const item = metrics.moveItems[i];
      const raw = range(enterStart - item.centerY, 0, span);
      const t = easeOutCubic(raw);
      item.el.style.opacity = String(round3(0.25 + 0.75 * t));
      item.el.style.transform = 'translate3d(0, ' + round3((1 - t) * 18) + 'px, 0)';
    }
  }

  function requestRender() {
    if (motionQuery.matches || rafId) return;
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function onScroll() {
    latestScrollY = window.scrollY || 0;
    requestRender();
  }

  // Beat rail interactive jump buttons
  const beatTargetStops = [0, 0.34, 0.61, 0.87];
  for (const pill of beatPills) {
    pill.addEventListener('click', () => {
      if (motionQuery.matches) return;
      const idx = Number(pill.getAttribute('data-beat-jump')) || 0;
      const stop = beatTargetStops[idx] !== undefined ? beatTargetStops[idx] : 0;
      const targetY = Math.round(metrics.pinStart + stop * metrics.pinDistance);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  }

  // Keep Beat 0 links visible if focused via keyboard while scrolled past Beat 0
  if (beatPanels[0]) {
    beatPanels[0].addEventListener('focusin', () => {
      if (!motionQuery.matches && latestScrollY > metrics.pinStart + metrics.pinDistance * 0.22) {
        window.scrollTo({ top: metrics.pinStart });
      }
    });
  }

  // Pause hero video whenever Act 1 scrolls completely out of view
  if ('IntersectionObserver' in window && trackEl) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          trackInView = entry.isIntersecting;
        }
        const p = clamp01((latestScrollY - metrics.pinStart) / metrics.pinDistance);
        syncVideoPlayback(p < 0.29);
      },
      { threshold: 0 }
    );
    observer.observe(trackEl);
  }

  measure();
  renderFrame();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure, { once: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', measure);
  }
})();
