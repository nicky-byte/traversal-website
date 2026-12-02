(() => {
  const docEl = document.documentElement;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Re-evaluate adaptive device mode on resize unless forced by ?device=
  function isDuoBox(w, h) {
    const lo = Math.min(w, h);
    const hi = Math.max(w, h);
    if (hi <= 0) return false;
    if ((lo === 466 && hi === 678) || (lo === 344 && hi === 678) || (lo === 669 && hi === 951)) return true;
    const r = lo / hi;
    if (lo <= 414 && hi <= 736 && Math.abs(r - 0.5625) < 0.014) return false;
    return r >= 0.62 || (r >= 0.495 && r <= 0.545);
  }

  function refreshDeviceMode() {
    if (docEl.getAttribute('data-device-forced') === '1') {
      return docEl.getAttribute('data-device-mode') || 'all';
    }
    const ua = navigator.userAgent || '';
    const mtp = navigator.maxTouchPoints || 0;
    const dpr = window.devicePixelRatio || 1;
    const sw = (window.screen && window.screen.width) || 0;
    const sh = (window.screen && window.screen.height) || 0;
    const sHi = Math.max(sw, sh);
    const vw = window.innerWidth || sw || 1280;
    const vh = window.innerHeight || sh || 800;

    if (/\biPad\b/i.test(ua)) {
      docEl.setAttribute('data-device-mode', 'ipad');
      return 'ipad';
    }
    if (/\bMacintosh\b/i.test(ua) && mtp > 1) {
      const nextPad = sHi > 0 && sHi <= 980 && (dpr >= 2.8 || isDuoBox(sw, sh)) ? 'duo' : 'ipad';
      docEl.setAttribute('data-device-mode', nextPad);
      return nextPad;
    }
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const isPhone = /\b(iPhone|iPod)\b/i.test(ua) || (coarse && mtp > 1 && Math.min(vw, vh) < 740);
    if (isPhone) {
      const duo = sHi > 0 && sHi <= 1000 ? isDuoBox(sw, sh) : isDuoBox(vw, vh);
      const next = duo ? 'duo' : 'iphone';
      docEl.setAttribute('data-device-mode', next);
      return next;
    }
    const mode = vw < 760 ? 'iphone' : 'all';
    docEl.setAttribute('data-device-mode', mode);
    return mode;
  }

  const navEl = document.querySelector('.top-nav');
  const trackEl = document.querySelector('.experience-track');
  const stageEl = document.querySelector('.experience-stage');
  const stageLeftEl = document.querySelector('.stage-left');

  const bgInkDock = document.querySelector('.bg-ink-dock');
  const bgPaper = document.querySelector('.bg-paper');
  const bgInkSpaces = document.querySelector('.bg-ink-spaces');
  const bgBeat3Slab = document.querySelector('.bg-beat3-slab');
  const bgCobaltEnd = document.querySelector('.bg-cobalt-end');

  const railFill = document.querySelector('.rail-progress-fill');
  const beatPanels = [
    document.querySelector('.beat-0'),
    document.querySelector('.beat-1'),
    document.querySelector('.beat-2'),
    document.querySelector('.beat-3'),
    document.querySelector('.beat-4')
  ];
  const beatPills = Array.from(document.querySelectorAll('[data-beat-jump]'));

  const pops = {
    b1a: document.querySelector('[data-pop="b1a"]'),
    b1b: document.querySelector('[data-pop="b1b"]'),
    b2a: document.querySelector('[data-pop="b2a"]'),
    b2b: document.querySelector('[data-pop="b2b"]'),
    b3a: document.querySelector('[data-pop="b3a"]'),
    b3b: document.querySelector('[data-pop="b3b"]'),
    b4a: document.querySelector('[data-pop="b4a"]'),
    b4b: document.querySelector('[data-pop="b4b"]')
  };

  const trioRig = document.querySelector('.device-trio-rig');
  const heroWrap = document.querySelector('.hero-device-wrap');
  const heroShell = document.querySelector('.hero-device-shell');
  const heroScreen = document.querySelector('.hero-device-screen');
  const companionIpad = document.querySelector('.companion-ipad');
  const companionDuo = document.querySelector('.companion-duo');
  const cornerTag = document.querySelector('.phone-corner-tag');

  const screenVideo = document.querySelector('.screen-video');
  const screenCanvas = document.querySelector('.screen-canvas');
  const screenHome = document.querySelector('.screen-home');
  const screenFull = document.querySelector('.screen-full');
  const screenDock = document.querySelector('.screen-dock');
  const screenType = document.querySelector('.screen-type');
  const screenMenu = document.querySelector('.screen-menu');
  const touchRing = document.querySelector('.touch-ring');

  const spotlightSvg = document.querySelector('.spotlight-svg');
  const spotlightMatte = document.querySelector('.spotlight-matte');
  const spotlightRingA = document.querySelector('.spotlight-ring-a');
  const spotlightRingB = document.querySelector('.spotlight-ring-b');

  const stagePathSvg = document.querySelector('.stage-path-svg');
  const stagePathGuide = document.querySelector('.stage-path-guide');
  const stagePathRim = document.querySelector('.stage-path-rim');
  const stagePathCasing = document.querySelector('.stage-path-casing');
  const stagePathCore = document.querySelector('.stage-path-core');
  const stagePathPuck = document.querySelector('.stage-path-puck');

  const tailWrap = document.querySelector('.journey-tail-wrap');
  const tailPathGuide = document.querySelector('.tail-path-guide');
  const tailPathRim = document.querySelector('.tail-path-rim');
  const tailPathCasing = document.querySelector('.tail-path-casing');
  const tailPathCore = document.querySelector('.tail-path-core');

  const phonePops = [
    document.querySelector('.phone-pop-0'),
    document.querySelector('.phone-pop-1'),
    document.querySelector('.phone-pop-2'),
    document.querySelector('.phone-pop-3'),
    document.querySelector('.phone-pop-4')
  ];

  const vermilionTitle = document.querySelector('.vermilion-title');
  const stampGone = document.querySelector('.stamp-gone');
  const kineticRowEls = Array.from(document.querySelectorAll('.kinetic-row'));
  const moveRowEls = Array.from(document.querySelectorAll('.move-row'));
  const closingBanner = document.querySelector('.closing-banner');
  const closingSticker = document.querySelector('.closing-sticker');

  // Exact Spotlight Stops in 720x1566 coordinate space
  // a: [x, y, w, h, rx], b: [x, y, w, h, rx] (collapsed to center of 'a' when single-cutout for smooth morph)
  // focus: [fx, fy] in 0..1 of 720x1566; view: [vx, vy] in 0..1 of .hero-device-screen; scale: [mobile, desktop]
  const STOPS = [
    // Stop 0: Hero Live Portal (unmasked live video + all 3 Apple devices on desktop)
    {
      a: [58, 218, 604, 1070, 38],
      b: [562, 1288, 10, 10, 5],
      bOp: 0,
      dim: 0,
      ringOp: 0,
      focus: [0.50, 0.90],
      view: [0.50, 0.88],
      scale: [1.0, 1.0],
      anchorY: 0.52
    },
    // Stop 1: THE DOCK SPOTLIGHT (100% uncropped edge-to-edge Liquid Glass Home Dock + Search circle!)
    {
      a: [21, 1373, 544, 148, 74],
      b: [560, 1372, 146, 142, 71],
      bOp: 1,
      dim: 0.93,
      ringOp: 1,
      focus: [0.50, 0.922],
      view: [0.50, 0.90],
      scale: [1.0, 1.0],
      anchorY: 0.90
    },
    // Stop 2: Quick Type Bar + macOS Dock Spotlight (100% uncropped edge-to-edge ••• | Type to Mac | Send | ⌘)
    {
      a: [8, 1410, 704, 95, 47],
      b: [132, 1347, 456, 59, 16],
      bOp: 1,
      dim: 0.91,
      ringOp: 1,
      focus: [0.50, 0.915],
      view: [0.50, 0.90],
      scale: [1.0, 1.0],
      anchorY: 0.89
    },
    // Stop 3: Liquid Glass Popover Menu (Extra Desktops & Controls)
    {
      a: [11, 761, 447, 723, 46],
      b: [10, 1413, 86, 86, 43],
      bOp: 0.85,
      dim: 0.91,
      ringOp: 1,
      focus: [0.32, 0.73],
      view: [0.34, 0.68],
      scale: [1.14, 1.12],
      anchorY: 0.70
    },
    // Stop 4: Custom 120 fps + 4:4:4 Sharp Text Menu Bar & Real Cursor Glide
    {
      a: [10, 104, 700, 68, 14],
      b: [570, 136, 22, 26, 8],
      bOp: 0,
      dim: 0.89,
      ringOp: 1,
      focus: [0.44, 0.088],
      view: [0.50, 0.22],
      scale: [1.32, 1.28],
      anchorY: 0.14
    }
  ];

  const CORNER_LABELS = [
    'LIVE \u00B7 120 FPS HEVC',
    'SPOTLIGHT \u00B7 MAC DOCK',
    'QUICK TYPE \u00B7 MAC KEYS',
    'LIQUID GLASS \u00B7 SPACES',
    '4:4:4 SHARP TEXT'
  ];

  const metrics = {
    vw: 390,
    vh: 844,
    mode: 'all',
    isMobile: true,
    isNarrow: false,
    pinStart: 0,
    pinDistance: 2600,
    screenW: 220,
    screenH: 470,
    canvasW: 220,
    canvasH: 478,
    stageW: 390,
    stageH: 844,
    copyRightX: 180,
    copyCenterY: 220,
    heroLeftX: 200,
    heroTopY: 320,
    heroH: 360,
    spineX: 40,
    tailStartDocY: 3000,
    tailEndDocY: 4400,
    tailTotalLen: 1000,
    vermilionHeadY: 0,
    kineticItems: [],
    moveItems: []
  };

  let latestScrollY = window.scrollY || 0;
  let rafId = 0;
  let activeBeat = -1;
  let trackInView = true;
  let videoPlayingWanted = false;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function clamp01(v) {
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  }

  function range(v, a, b) {
    if (v <= a) return 0;
    if (v >= b) return 1;
    return (v - a) / (b - a);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    const inv = 1 - t;
    return 1 - inv * inv * inv;
  }

  function easeInCubic(t) {
    return t * t * t;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const u = t - 1;
    return 1 + c3 * u * u * u + c1 * u * u;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function round3(n) {
    return Math.round(n * 1000) / 1000;
  }

  function pageTop(el) {
    let y = 0;
    let node = el;
    while (node) {
      y += node.offsetTop || 0;
      node = node.offsetParent;
    }
    return y;
  }

  function pageLeft(el) {
    let x = 0;
    let node = el;
    while (node) {
      x += node.offsetLeft || 0;
      node = node.offsetParent;
    }
    return x;
  }

  // Rounded-rect SVG path string for evenodd spotlight cutout
  function rrSubpath(x, y, w, h, r) {
    const rx = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    const x0 = round2(x);
    const y0 = round2(y);
    const x1 = round2(x + w);
    const y1 = round2(y + h);
    const rr = round2(rx);
    return (
      'M' + round2(x0 + rr) + ',' + y0 +
      'H' + round2(x1 - rr) +
      'A' + rr + ',' + rr + ' 0 0 1 ' + x1 + ',' + round2(y0 + rr) +
      'V' + round2(y1 - rr) +
      'A' + rr + ',' + rr + ' 0 0 1 ' + round2(x1 - rr) + ',' + y1 +
      'H' + round2(x0 + rr) +
      'A' + rr + ',' + rr + ' 0 0 1 ' + x0 + ',' + round2(y1 - rr) +
      'V' + round2(y0 + rr) +
      'A' + rr + ',' + rr + ' 0 0 1 ' + round2(x0 + rr) + ',' + y0 +
      'Z'
    );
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
    if (cornerTag && CORNER_LABELS[nextBeat]) {
      cornerTag.textContent = CORNER_LABELS[nextBeat];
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

  function buildTailPath() {
    if (!tailWrap || !tailPathCore) return;
    const wrapW = tailWrap.offsetWidth || metrics.vw;
    const wrapH = tailWrap.offsetHeight || 1200;
    const wrapDocTop = pageTop(tailWrap);

    if (tailPathCore.parentElement) {
      tailPathCore.parentElement.setAttribute('viewBox', '0 0 ' + wrapW + ' ' + wrapH);
    }

    const stamps = moveRowEls
      .map((row) => row.querySelector('.move-stamp'))
      .filter(Boolean);

    let d = '';
    if (stamps.length === 3) {
      const pts = stamps.map((st) => ({
        x: round2(pageLeft(st) + st.offsetWidth * 0.5),
        y: round2(pageTop(st) - wrapDocTop + st.offsetHeight * 0.5)
      }));

      metrics.spineX = pts[0].x;

      const bannerY = closingBanner
        ? round2(pageTop(closingBanner) - wrapDocTop + Math.min(64, closingBanner.offsetHeight * 0.42))
        : round2(wrapH - 120);
      const bannerX = closingBanner
        ? round2(pageLeft(closingBanner) + 58)
        : pts[0].x;

      if (metrics.vw >= 900) {
        // Orthogonal rounded path: top-left spine -> Move 1 -> horizontal across Move 2 & Move 3 -> drop into TRAVERSAL banner
        const r = 22;
        const turnDownY = round2(pts[2].y + 84);
        d =
          'M' + pts[0].x + ',0' +
          ' L' + pts[0].x + ',' + round2(pts[0].y - r) +
          ' Q' + pts[0].x + ',' + pts[0].y + ' ' + round2(pts[0].x + r) + ',' + pts[0].y +
          ' L' + round2(pts[2].x - r) + ',' + pts[2].y +
          ' Q' + pts[2].x + ',' + pts[2].y + ' ' + pts[2].x + ',' + round2(pts[2].y + r) +
          ' L' + pts[2].x + ',' + round2(turnDownY - r) +
          ' Q' + pts[2].x + ',' + turnDownY + ' ' + round2(pts[2].x - r) + ',' + turnDownY +
          ' L' + round2(bannerX + r) + ',' + turnDownY +
          ' Q' + bannerX + ',' + turnDownY + ' ' + bannerX + ',' + round2(turnDownY + r) +
          ' L' + bannerX + ',' + bannerY;
      } else {
        // Clean vertical spine directly through Stamps 1, 2, 3 into Closing Banner
        d =
          'M' + pts[0].x + ',0' +
          ' L' + pts[0].x + ',' + bannerY;
      }

      metrics.tailStartDocY = wrapDocTop;
      metrics.tailEndDocY = wrapDocTop + bannerY;
    } else {
      d = 'M36,0 L36,' + round2(wrapH * 0.85);
      metrics.spineX = 36;
      metrics.tailStartDocY = wrapDocTop;
      metrics.tailEndDocY = wrapDocTop + wrapH * 0.85;
    }

    for (const pEl of [tailPathGuide, tailPathRim, tailPathCasing, tailPathCore]) {
      if (pEl) pEl.setAttribute('d', d);
    }

    let totalLen = 1200;
    try {
      totalLen = Math.max(1, tailPathCore.getTotalLength());
    } catch (e) {
      totalLen = 1200;
    }
    metrics.tailTotalLen = totalLen;

    for (const pEl of [tailPathRim, tailPathCasing, tailPathCore]) {
      if (!pEl) continue;
      pEl.style.strokeDasharray = String(round2(totalLen));
      pEl.style.strokeDashoffset = String(round2(totalLen));
    }
  }

  function clearInlineStylesForReducedMotion() {
    const clearEls = [
      bgInkDock,
      bgPaper,
      bgInkSpaces,
      bgBeat3Slab,
      bgCobaltEnd,
      trioRig,
      heroWrap,
      companionIpad,
      companionDuo,
      screenVideo,
      screenCanvas,
      screenHome,
      screenFull,
      screenDock,
      screenType,
      screenMenu,
      spotlightSvg,
      touchRing,
      stagePathPuck,
      vermilionTitle,
      stampGone,
      closingSticker,
      ...Object.values(pops),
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
    metrics.mode = refreshDeviceMode();
    metrics.vw = window.innerWidth || 390;
    metrics.vh = window.innerHeight || 844;
    metrics.isMobile = metrics.vw < 960;
    metrics.isNarrow = metrics.vw < 380;

    if (motionQuery.matches) {
      syncVideoPlayback(false);
      clearInlineStylesForReducedMotion();
      return;
    }

    const navH = navEl ? navEl.offsetHeight : 66;

    if (trackEl && stageEl) {
      const trackTop = pageTop(trackEl);
      const trackHeight = trackEl.offsetHeight;
      const stageHeight = stageEl.offsetHeight;
      metrics.pinStart = Math.max(0, trackTop - navH);
      metrics.pinDistance = Math.max(1, trackHeight - stageHeight);
      metrics.stageW = stageEl.offsetWidth || metrics.vw;
      metrics.stageH = stageHeight || metrics.vh;
      if (stagePathSvg) {
        stagePathSvg.setAttribute('viewBox', '0 0 ' + metrics.stageW + ' ' + metrics.stageH);
      }
    }

    if (heroScreen && screenCanvas) {
      metrics.screenW = heroScreen.clientWidth || 220;
      metrics.screenH = heroScreen.clientHeight || 470;
      metrics.canvasW = screenCanvas.offsetWidth || metrics.screenW;
      metrics.canvasH = screenCanvas.offsetHeight || Math.round(metrics.screenW * (1566 / 720));
    }

    if (stageEl && heroShell && stageLeftEl) {
      const stageRect = stageEl.getBoundingClientRect();
      //Temporarily clear transform on heroWrap/trioRig to read resting geometry cleanly
      const prevRig = trioRig ? trioRig.style.transform : '';
      const prevHero = heroWrap ? heroWrap.style.transform : '';
      if (trioRig) trioRig.style.transform = '';
      if (heroWrap) heroWrap.style.transform = '';

      const shellRect = heroShell.getBoundingClientRect();
      const leftRect = stageLeftEl.getBoundingClientRect();

      metrics.heroLeftX = shellRect.left - stageRect.left;
      metrics.heroTopY = shellRect.top - stageRect.top;
      metrics.heroH = shellRect.height;
      metrics.copyRightX = leftRect.right - stageRect.left;
      metrics.copyCenterY = leftRect.top - stageRect.top + Math.min(leftRect.height * 0.56, 230);

      if (trioRig) trioRig.style.transform = prevRig;
      if (heroWrap) heroWrap.style.transform = prevHero;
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

    buildTailPath();

    latestScrollY = window.scrollY || 0;
    requestRender();
  }

  function interpolateSpotlight(p) {
    // Keyframe centers along p in [0..1]:
    // Stop 0: 0.00..0.15 | trans 0.15..0.22 -> Stop 1 (Dock): 0.22..0.37 | trans 0.37..0.44 -> Stop 2 (Keys): 0.44..0.58 | trans 0.58..0.65 -> Stop 3 (Spaces): 0.65..0.79 | trans 0.79..0.86 -> Stop 4 (120fps): 0.86..1.00
    let i0 = 0;
    let i1 = 0;
    let t = 0;

    if (p < 0.15) {
      i0 = 0; i1 = 0; t = 0;
    } else if (p < 0.22) {
      i0 = 0; i1 = 1; t = easeInOutCubic(range(p, 0.15, 0.22));
    } else if (p < 0.37) {
      i0 = 1; i1 = 1; t = 0;
    } else if (p < 0.44) {
      i0 = 1; i1 = 2; t = easeInOutCubic(range(p, 0.37, 0.44));
    } else if (p < 0.58) {
      i0 = 2; i1 = 2; t = 0;
    } else if (p < 0.65) {
      i0 = 2; i1 = 3; t = easeInOutCubic(range(p, 0.58, 0.65));
    } else if (p < 0.79) {
      i0 = 3; i1 = 3; t = 0;
    } else if (p < 0.86) {
      i0 = 3; i1 = 4; t = easeInOutCubic(range(p, 0.79, 0.86));
    } else {
      i0 = 4; i1 = 4; t = 0;
    }

    const s0 = STOPS[i0];
    const s1 = STOPS[i1];

    const a = [
      lerp(s0.a[0], s1.a[0], t),
      lerp(s0.a[1], s1.a[1], t),
      lerp(s0.a[2], s1.a[2], t),
      lerp(s0.a[3], s1.a[3], t),
      lerp(s0.a[4], s1.a[4], t)
    ];
    const b = [
      lerp(s0.b[0], s1.b[0], t),
      lerp(s0.b[1], s1.b[1], t),
      lerp(s0.b[2], s1.b[2], t),
      lerp(s0.b[3], s1.b[3], t),
      lerp(s0.b[4], s1.b[4], t)
    ];

    const scaleIdx = metrics.isMobile ? 0 : 1;
    // Add inertial horizontal cursor glide pan inside Stop 4 (p = 0.87..0.97)
    const glideT = easeOutCubic(range(p, 0.87, 0.97));
    const focusX = lerp(s0.focus[0], s1.focus[0], t) + (i0 === 4 || i1 === 4 ? 0.16 * glideT : 0);
    const focusY = lerp(s0.focus[1], s1.focus[1], t);
    const viewX = lerp(s0.view[0], s1.view[0], t);
    const viewY = lerp(s0.view[1], s1.view[1], t);
    const scale = lerp(s0.scale[scaleIdx], s1.scale[scaleIdx], t);

    return {
      a,
      b,
      bOp: lerp(s0.bOp, s1.bOp, t),
      dim: lerp(s0.dim, s1.dim, t),
      ringOp: lerp(s0.ringOp, s1.ringOp, t),
      focusX,
      focusY,
      viewX,
      viewY,
      scale,
      anchorY: lerp(s0.anchorY, s1.anchorY, t)
    };
  }

  function updateStagePath(p, anchorY) {
    if (!stagePathCore || !stagePathSvg) return;

    const endY = round2(metrics.heroTopY + metrics.heroH * anchorY);
    const endX = round2(metrics.heroLeftX - 4);
    const exitT = easeInOutCubic(range(p, 0.88, 1.0));

    let d = '';
    let puckX = endX;
    let puckY = endY;

    if (!metrics.isMobile) {
      const startX = round2(Math.min(metrics.copyRightX - 18, endX - 64));
      const startY = round2(metrics.copyCenterY);
      const midX = round2(lerp(startX, endX, 0.52));

      if (exitT <= 0.01) {
        d =
          'M' + startX + ',' + startY +
          ' C' + midX + ',' + startY + ' ' + midX + ',' + endY + ' ' + endX + ',' + endY;
        puckX = endX;
        puckY = endY;
      } else {
        const dropX = round2(metrics.spineX);
        const dropY = round2(lerp(endY, metrics.stageH + 4, exitT));
        d =
          'M' + endX + ',' + endY +
          ' C' + round2(lerp(endX, dropX, 0.45)) + ',' + endY +
          ' ' + dropX + ',' + round2(lerp(endY, metrics.stageH, 0.35)) +
          ' ' + dropX + ',' + dropY;
        puckX = dropX;
        puckY = dropY;
      }
    } else {
      // Compact left-margin path rail on mobile connecting copy -> active spotlight height -> Act 2 spine
      const railX = 9;
      const topY = round2(Math.max(76, metrics.heroTopY - 16));
      if (exitT <= 0.01) {
        const tickX = round2(Math.max(railX + 12, metrics.heroLeftX - 4));
        d =
          'M' + railX + ',' + topY +
          ' L' + railX + ',' + round2(endY - 10) +
          ' Q' + railX + ',' + endY + ' ' + round2(railX + 10) + ',' + endY +
          ' L' + tickX + ',' + endY;
        puckX = tickX;
        puckY = endY;
      } else {
        const dropX = round2(metrics.spineX);
        const dropY = round2(lerp(endY, metrics.stageH + 4, exitT));
        d =
          'M' + railX + ',' + endY +
          ' Q' + dropX + ',' + endY + ' ' + dropX + ',' + round2(endY + 18) +
          ' L' + dropX + ',' + dropY;
        puckX = dropX;
        puckY = dropY;
      }
    }

    const visOp = clamp01(range(p, 0.13, 0.19));
    stagePathSvg.style.opacity = String(round3(visOp));
    for (const pEl of [stagePathGuide, stagePathRim, stagePathCasing, stagePathCore]) {
      if (pEl) pEl.setAttribute('d', d);
    }
    if (stagePathPuck) {
      stagePathPuck.style.opacity = String(round3(visOp * (1 - range(p, 0.96, 1.0))));
      stagePathPuck.style.transform = 'translate3d(' + round2(puckX) + 'px, ' + round2(puckY) + 'px, 0)';
    }
  }

  function renderFrame() {
    rafId = 0;
    if (motionQuery.matches) return;

    const y = latestScrollY;
    const vh = metrics.vh;

    // -------------------------------------------------------
    // ACT 1: 5-Stop Guided Path + Wiping Colour Blocks + Spotlight
    // -------------------------------------------------------
    const p = clamp01((y - metrics.pinStart) / metrics.pinDistance);

    const nextBeat = p < 0.185 ? 0 : p < 0.405 ? 1 : p < 0.615 ? 2 : p < 0.825 ? 3 : 4;
    setActiveBeat(nextBeat);

    if (railFill) {
      railFill.style.transform = 'scaleX(' + round3(0.10 + 0.90 * p) + ')';
    }

    // 1. Colour-block wipes
    // Stop 1 (0.16..0.22): Theater Ink wipe from right so ONLY the Dock glows
    if (bgInkDock) {
      const w1 = easeOutCubic(range(p, 0.15, 0.21));
      bgInkDock.style.transform = 'translate3d(' + round3((1 - w1) * 102) + '%, 0, 0)';
    }
    // Stop 2 (0.37..0.43): Warm Paper wipe from left
    if (bgPaper) {
      const w2 = easeOutCubic(range(p, 0.37, 0.43));
      bgPaper.style.transform = 'translate3d(' + round3((w2 - 1) * 102) + '%, 0, 0)';
    }
    // Stop 3 (0.58..0.64): Deep Ink + Cobalt Slab wipe
    if (bgInkSpaces) {
      const w3 = easeOutCubic(range(p, 0.58, 0.64));
      bgInkSpaces.style.transform = 'translate3d(' + round3((1 - w3) * 102) + '%, 0, 0)';
    }
    if (bgBeat3Slab) {
      const w3s = easeOutCubic(range(p, 0.60, 0.66));
      const off = round3((1 - w3s) * 103);
      bgBeat3Slab.style.transform = metrics.isMobile
        ? 'translate3d(0, ' + off + '%, 0)'
        : 'translate3d(' + off + '%, 0, 0)';
    }
    // Stop 4 (0.79..0.85): Electric Cobalt Finale wipe from bottom
    if (bgCobaltEnd) {
      const w4 = easeOutCubic(range(p, 0.79, 0.85));
      bgCobaltEnd.style.transform = 'translate3d(0, ' + round3((1 - w4) * 103) + '%, 0)';
    }

    // 2. Story Beat Panels + Stickers
    if (beatPanels[0]) {
      const out0 = easeInCubic(range(p, 0.14, 0.19));
      beatPanels[0].style.opacity = String(round3(1 - out0));
      beatPanels[0].style.transform = 'translate3d(0, ' + round3(-26 * out0) + 'px, 0)';
    }

    if (beatPanels[1]) {
      const in1 = easeOutCubic(range(p, 0.19, 0.24));
      const out1 = easeInCubic(range(p, 0.36, 0.41));
      const op1 = in1 * (1 - out1);
      beatPanels[1].style.opacity = String(round3(op1));
      beatPanels[1].style.transform = 'translate3d(' + round3((1 - in1) * 34 - out1 * 26) + 'px, 0, 0)';
      applyStickerPop(pops.b1a, p, 0.20, 0.25, -2);
      applyStickerPop(pops.b1b, p, 0.21, 0.26, 1.8);
    }

    if (beatPanels[2]) {
      const in2 = easeOutCubic(range(p, 0.41, 0.46));
      const out2 = easeInCubic(range(p, 0.57, 0.62));
      const op2 = in2 * (1 - out2);
      beatPanels[2].style.opacity = String(round3(op2));
      beatPanels[2].style.transform = 'translate3d(' + round3((1 - in2) * -34 - out2 * 24) + 'px, 0, 0)';
      applyStickerPop(pops.b2a, p, 0.42, 0.47, 2);
      applyStickerPop(pops.b2b, p, 0.43, 0.48, -1.8);
    }

    if (beatPanels[3]) {
      const in3 = easeOutCubic(range(p, 0.62, 0.67));
      const out3 = easeInCubic(range(p, 0.78, 0.83));
      const op3 = in3 * (1 - out3);
      beatPanels[3].style.opacity = String(round3(op3));
      beatPanels[3].style.transform = 'translate3d(' + round3((1 - in3) * 34) + 'px, ' + round3(-22 * out3) + 'px, 0)';
      applyStickerPop(pops.b3a, p, 0.63, 0.68, -1.6);
      applyStickerPop(pops.b3b, p, 0.64, 0.69, 2);
    }

    if (beatPanels[4]) {
      const in4 = easeOutCubic(range(p, 0.83, 0.88));
      beatPanels[4].style.opacity = String(round3(in4));
      beatPanels[4].style.transform = 'translate3d(0, ' + round3((1 - in4) * 26) + 'px, 0)';
      applyStickerPop(pops.b4a, p, 0.84, 0.89, -1.8);
      applyStickerPop(pops.b4b, p, 0.85, 0.90, 1.8);
    }

    // 3. Trio Flankers & Hero Posture
    const focusT = easeOutCubic(range(p, 0.14, 0.22));
    if (metrics.mode === 'all') {
      if (companionIpad) {
        const xIp = lerp(-92, -64, focusT);
        const scIp = lerp(1.0, 0.88, focusT);
        const opIp = lerp(1.0, 0.15, focusT);
        companionIpad.style.opacity = String(round3(opIp));
        companionIpad.style.transform =
          'translate3d(' + round2(xIp) + '%, -49%, 0) scale(' + round3(scIp) + ') rotate(-5.5deg)';
      }
      if (companionDuo) {
        const xDu = lerp(-4, -28, focusT);
        const scDu = lerp(1.0, 0.88, focusT);
        const opDu = lerp(1.0, 0.15, focusT);
        companionDuo.style.opacity = String(round3(opDu));
        companionDuo.style.transform =
          'translate3d(' + round2(xDu) + '%, -45%, 0) scale(' + round3(scDu) + ') rotate(5.5deg)';
      }
    }

    if (heroWrap) {
      if (metrics.isMobile) {
        const lift = (metrics.isNarrow ? -10 : -14) * focusT;
        const scH = 1 + 0.045 * focusT;
        heroWrap.style.transform = 'translate3d(0, ' + round2(lift) + 'px, 0) scale(' + round3(scH) + ')';
      } else {
        const scH = 1 + 0.06 * focusT;
        heroWrap.style.transform = 'scale(' + round3(scH) + ')';
      }
    }

    // 4. Screen Media Layers + Clamped Camera Projection + Spotlight Matte
    const vidOut = easeOutCubic(range(p, 0.15, 0.20));
    if (screenVideo) {
      screenVideo.style.opacity = String(round3(1 - vidOut));
    }
    syncVideoPlayback(p < 0.21);

    // Home screen + Retina Dock sublayer (Stop 1)
    const homeOp = clamp01(range(p, 0.14, 0.19)) * (1 - easeOutCubic(range(p, 0.38, 0.43)));
    if (screenHome) screenHome.style.opacity = String(round3(homeOp));
    if (screenDock) screenDock.style.opacity = String(round3(homeOp));

    // Full desktop (Stops 2, 3, 4)
    const fullOp = easeOutCubic(range(p, 0.38, 0.43));
    if (screenFull) screenFull.style.opacity = String(round3(fullOp));

    // Retina Quick Type sublayer (Stop 2)
    const typeOp = easeOutCubic(range(p, 0.39, 0.44)) * (1 - easeOutCubic(range(p, 0.60, 0.64)));
    if (screenType) screenType.style.opacity = String(round3(typeOp));

    // Retina Liquid Glass Popover Menu sublayer (Stop 3)
    const menuOp = easeOutCubic(range(p, 0.60, 0.65)) * (1 - easeOutCubic(range(p, 0.79, 0.84)));
    if (screenMenu) screenMenu.style.opacity = String(round3(menuOp));

    // Spotlight interpolation & zero-bar clamped camera projection
    const sp = interpolateSpotlight(p);
    if (screenCanvas) {
      const cw = metrics.canvasW * sp.scale;
      const ch = metrics.canvasH * sp.scale;
      const minX = Math.min(0, metrics.screenW - cw);
      const minY = Math.min(0, metrics.screenH - ch);
      const tx = clamp(sp.viewX * metrics.screenW - sp.focusX * cw, minX, 0);
      const ty = clamp(sp.viewY * metrics.screenH - sp.focusY * ch, minY, 0);
      screenCanvas.style.transform =
        'translate3d(' + round2(tx) + 'px, ' + round2(ty) + 'px, 0) scale(' + round3(sp.scale) + ')';
    }

    if (spotlightSvg && spotlightMatte) {
      if (sp.dim <= 0.01) {
        spotlightSvg.style.opacity = '0';
      } else {
        spotlightSvg.style.opacity = '1';
        spotlightMatte.setAttribute('fill', 'rgba(4, 6, 10, ' + round3(sp.dim) + ')');
        let matteD = 'M0,0H720V1566H0Z ' + rrSubpath(sp.a[0], sp.a[1], sp.a[2], sp.a[3], sp.a[4]);
        if (sp.bOp > 0.05) {
          matteD += ' ' + rrSubpath(sp.b[0], sp.b[1], sp.b[2], sp.b[3], sp.b[4]);
        }
        spotlightMatte.setAttribute('d', matteD);

        if (spotlightRingA) {
          spotlightRingA.style.opacity = String(round3(sp.ringOp));
          spotlightRingA.setAttribute('x', String(round2(sp.a[0])));
          spotlightRingA.setAttribute('y', String(round2(sp.a[1])));
          spotlightRingA.setAttribute('width', String(round2(sp.a[2])));
          spotlightRingA.setAttribute('height', String(round2(sp.a[3])));
          spotlightRingA.setAttribute('rx', String(round2(sp.a[4])));
          spotlightRingA.setAttribute('ry', String(round2(sp.a[4])));
        }
        if (spotlightRingB) {
          spotlightRingB.style.opacity = String(round3(sp.ringOp * sp.bOp));
          spotlightRingB.setAttribute('x', String(round2(sp.b[0])));
          spotlightRingB.setAttribute('y', String(round2(sp.b[1])));
          spotlightRingB.setAttribute('width', String(round2(sp.b[2])));
          spotlightRingB.setAttribute('height', String(round2(sp.b[3])));
          spotlightRingB.setAttribute('rx', String(round2(sp.b[4])));
          spotlightRingB.setAttribute('ry', String(round2(sp.b[4])));
        }
      }
    }

    // Touch pulse on transitions + Trackpad glide gesture on Stop 4
    if (touchRing) {
      const tap1 = range(p, 0.37, 0.43);
      const tap2 = range(p, 0.59, 0.64);
      const glide4 = range(p, 0.86, 0.96);
      if (tap1 > 0 && tap1 < 1) {
        touchRing.style.left = '50%';
        touchRing.style.top = '52%';
        touchRing.style.opacity = String(round3(Math.sin(tap1 * Math.PI)));
        touchRing.style.transform = 'scale(' + round3(0.48 + 1.05 * easeOutCubic(tap1)) + ')';
      } else if (tap2 > 0 && tap2 < 1) {
        touchRing.style.left = '14%';
        touchRing.style.top = '82%';
        touchRing.style.opacity = String(round3(Math.sin(tap2 * Math.PI)));
        touchRing.style.transform = 'scale(' + round3(0.48 + 0.95 * easeOutCubic(tap2)) + ')';
      } else if (glide4 > 0 && glide4 < 1) {
        const gx = lerp(38, 66, easeOutCubic(glide4));
        const gy = lerp(64, 50, easeOutCubic(glide4));
        touchRing.style.left = round2(gx) + '%';
        touchRing.style.top = round2(gy) + '%';
        touchRing.style.opacity = String(round3(Math.sin(glide4 * Math.PI) * 0.9));
        touchRing.style.transform = 'scale(0.86)';
      } else {
        touchRing.style.opacity = '0';
      }
    }

    // Stage Path Connector
    updateStagePath(p, sp.anchorY);

    // 5. Bottom Hardware Callout Captions
    const b0Out = easeInCubic(range(p, 0.14, 0.19));
    applyPhoneBadge(phonePops[0], 1 - b0Out, 1 - 0.25 * b0Out, -2);

    const b1In = easeOutBack(range(p, 0.20, 0.26));
    const b1Out = easeInCubic(range(p, 0.36, 0.41));
    applyPhoneBadge(phonePops[1], clamp01(range(p, 0.20, 0.24)) * (1 - b1Out), 0.5 + 0.5 * b1In - 0.2 * b1Out, 2);

    const b2In = easeOutBack(range(p, 0.42, 0.48));
    const b2Out = easeInCubic(range(p, 0.57, 0.62));
    applyPhoneBadge(phonePops[2], clamp01(range(p, 0.42, 0.46)) * (1 - b2Out), 0.5 + 0.5 * b2In - 0.2 * b2Out, -2);

    const b3In = easeOutBack(range(p, 0.63, 0.69));
    const b3Out = easeInCubic(range(p, 0.78, 0.83));
    applyPhoneBadge(phonePops[3], clamp01(range(p, 0.63, 0.67)) * (1 - b3Out), 0.5 + 0.5 * b3In - 0.2 * b3Out, 1.8);

    const b4In = easeOutBack(range(p, 0.84, 0.90));
    applyPhoneBadge(phonePops[4], clamp01(range(p, 0.84, 0.88)), 0.5 + 0.5 * b4In, -1.8);

    // -------------------------------------------------------
    // ACT 2 & ACT 3: Continuous Path Tail + Kinetic Rows + Arrival
    // -------------------------------------------------------
    const scrollHeadY = y + vh * 0.72;
    const tailProgress = clamp01(
      (scrollHeadY - metrics.tailStartDocY) / Math.max(1, metrics.tailEndDocY - metrics.tailStartDocY)
    );
    const dashOff = String(round2(metrics.tailTotalLen * (1 - tailProgress)));
    if (tailPathRim) tailPathRim.style.strokeDashoffset = dashOff;
    if (tailPathCasing) tailPathCasing.style.strokeDashoffset = dashOff;
    if (tailPathCore) tailPathCore.style.strokeDashoffset = dashOff;

    if (closingSticker) {
      const arrive = easeOutBack(range(tailProgress, 0.92, 1.0));
      const scArr = 1 + 0.08 * arrive;
      closingSticker.style.transform = 'scale(' + round3(scArr) + ') rotate(-2.2deg)';
    }

    const enterStart = y + vh * 0.98;
    const enterEnd = y + vh * 0.72;
    const slideDist = metrics.isMobile ? 16 : 36;
    const span = Math.max(1, enterStart - enterEnd);

    if (vermilionTitle && metrics.vermilionHeadY > 0) {
      const rawH = range(enterStart - metrics.vermilionHeadY, 0, span);
      const tH = easeOutCubic(rawH);
      vermilionTitle.style.opacity = String(round3(0.35 + 0.65 * tH));
      vermilionTitle.style.transform = 'translate3d(' + round3((1 - tH) * -slideDist) + 'px, 0, 0)';

      if (stampGone) {
        const backG = easeOutBack(rawH);
        stampGone.style.transform =
          'scale(' + round3(0.72 + 0.28 * backG) + ') rotate(' + round3(4 - 6.2 * backG) + 'deg)';
      }
    }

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
        item.aEl.style.opacity = String(round3(0.3 + 0.7 * t));
        item.aEl.style.transform =
          'translate3d(' +
          round3((1 - t) * slideDist) +
          'px, 0, 0) scale(' +
          round3(0.88 + 0.12 * back) +
          ') rotate(' +
          round3(item.tilt * back) +
          'deg)';
      }
    }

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

  // Beat rail interactive jump buttons across the 5 stops
  const beatTargetStops = [0, 0.28, 0.50, 0.71, 0.92];
  for (const pill of beatPills) {
    pill.addEventListener('click', () => {
      if (motionQuery.matches) return;
      const idx = Number(pill.getAttribute('data-beat-jump')) || 0;
      const stop = beatTargetStops[idx] !== undefined ? beatTargetStops[idx] : 0;
      const targetY = Math.round(metrics.pinStart + stop * metrics.pinDistance);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  }

  if (beatPanels[0]) {
    beatPanels[0].addEventListener('focusin', () => {
      if (!motionQuery.matches && latestScrollY > metrics.pinStart + metrics.pinDistance * 0.16) {
        window.scrollTo({ top: metrics.pinStart });
      }
    });
  }

  if ('IntersectionObserver' in window && trackEl) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          trackInView = entry.isIntersecting;
        }
        const p = clamp01((latestScrollY - metrics.pinStart) / metrics.pinDistance);
        syncVideoPlayback(p < 0.21);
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
