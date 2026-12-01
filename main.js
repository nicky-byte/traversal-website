(() => {
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = reduceQuery.matches;

  /* Topbar hairline on scroll */
  const topbar = document.getElementById('topbar');
  function syncTopbar() {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  syncTopbar();
  window.addEventListener('scroll', syncTopbar, { passive: true });

  /*
   * Direct port of Traversal's HomeDust (DustTube) from HomeDust.swift:
   * - Deterministic mulberry32 table (seed 5150607, 3600 entries)
   * - 34 rings, 24 segments, 4 concentric shells
   * - Pale-blue #CFE0F7 dashes at 0.78 * 0.50 wash brightness on #000000
   * - Three batched stroke alpha tiers per frame
   * - Pauses via IntersectionObserver when off-screen and via visibilitychange when hidden
   * - Renders a single static frame under prefers-reduced-motion
   */
  const dustCanvas = document.getElementById('dust-canvas');
  const dustState = {
    enterProgress: 0,
    targetEnter: 0,
    scrollPhase: 0,
    targetScrollPhase: 0
  };

  let requestDustTick = () => {};

  if (dustCanvas) {
    const ctx = dustCanvas.getContext('2d');
    const SEGMENTS = 24;
    const RINGS = 34;
    const SHELLS = 4;
    const LOOP = 12.0;
    const TAU = Math.PI * 2;
    const BRIGHTNESS = 0.78 * 0.52;

    const table = (() => {
      let a = 5150607 >>> 0;
      function next() {
        a = (a + 0x6d2b79f5) >>> 0;
        let x = Math.imul(a ^ (a >>> 15), 1 | a);
        x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296.0;
      }
      const out = new Float64Array(3600 * 3);
      for (let i = 0; i < 3600; i++) {
        const u = next();
        const v = next();
        next(); next(); next();
        const z = next();
        out[i * 3] = u;
        out[i * 3 + 1] = v;
        out[i * 3 + 2] = z;
      }
      return out;
    })();

    const baseCos = new Float64Array(SEGMENTS);
    const baseSin = new Float64Array(SEGMENTS);
    for (let k = 0; k < SEGMENTS; k++) {
      const ang = (k / SEGMENTS) * TAU;
      baseCos[k] = Math.cos(ang);
      baseSin[k] = Math.sin(ang);
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let inViewport = true;
    let rafId = 0;
    let clockSec = 0;
    let lastTs = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = dustCanvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dustCanvas.width = Math.round(width * dpr);
      dustCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawDust(clockSec);
    }

    function drawDust(t) {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const ep = Math.min(Math.max(dustState.enterProgress, 0), 1);
      const fadeT = Math.min(Math.max((ep - 0.6) / 0.4, 0), 1);
      const flyFade = 1 - fadeT * fadeT * (3 - 2 * fadeT);
      if (flyFade <= 0.004) return;

      const flying = ep > 0.001;
      const ax = width * 0.5;
      const ay = height * 0.6;
      const edgeMarginX = Math.max(24, width * 0.1);
      const edgeMarginY = Math.max(24, height * 0.08);
      const cx = width * 0.5;
      const radius = Math.min(width * 0.58, height * 0.34) * 1.85;

      let tt = t % LOOP;
      if (tt < 0) tt += LOOP;
      const ph = (TAU * tt) / LOOP + ep * 0.75;
      const squash = 0.57;
      const dvScale = 0.92;

      const low = new Path2D();
      const mid = new Path2D();
      const high = new Path2D();

      for (let j = 0; j < RINGS; j++) {
        const f = j / (RINGS - 1);
        const r = radius * (0.95 + 0.35 * Math.sin(f * 5.0 - ph));
        if (r <= 0.5) continue;
        const ry = height * -0.14 + f * height * 1.28;
        if (!flying && (ry < -radius - 40 || ry > height + radius + 40)) continue;

        const tw = f * 20.0 + ph;
        const amp = 0.35 + 0.85 * (0.5 + 0.5 * Math.sin(f * 9.0 - ph * 2.0));

        for (let sh = 0; sh < SHELLS; sh++) {
          const shf = 0.26 + 0.74 * (sh / (SHELLS - 1));
          const off = tw + sh * 0.7 + dustState.scrollPhase * (0.45 + 0.55 * shf);
          const co = Math.cos(off);
          const so = Math.sin(off);
          const rs = r * shf;

          for (let k = 0; k < SEGMENTS; k++) {
            const pi = ((j * SEGMENTS + k * 7 + j + sh * 613) % 3600) * 3;
            const px = table[pi];
            const py = table[pi + 1];
            const pz = table[pi + 2];

            const ca = baseCos[k] * co - baseSin[k] * so;
            const sa = baseSin[k] * co + baseCos[k] * so;
            const frontUnit = 0.5 + 0.5 * sa;
            const front = 0.4 + 0.6 * frontUnit;
            let al = (0.06 + 0.9 * pz) * front * amp * BRIGHTNESS;
            if (al < 0.035) continue;

            const rr = rs * (1 + (px - 0.5) * 0.05);
            const x0 = cx + ca * rr;
            const y0 = ry + sa * rr * squash + (py - 0.5) * 3.2;

            let x = x0;
            let y = y0;
            let len = 1.2 + 2.8 * py;

            if (flying) {
              const depth = shf * (0.52 + 0.48 * frontUnit) * (0.78 + 0.22 * pz);
              const depth2 = depth * depth;
              const perspPos = 1 + ep * (0.32 + 1.95 * depth2);
              const perspScale = 1 + ep * (0.15 + 1.35 * depth2);
              x = ax + (x0 - ax) * perspPos;
              y = ay + (y0 - ay) * perspPos;
              if (x < -40 || x > width + 40 || y < -40 || y > height + height * 0.1) continue;
              const ex = Math.min(x / edgeMarginX, (width - x) / edgeMarginX);
              const ey = Math.min(y / edgeMarginY, (height - y) / edgeMarginY);
              const edge = Math.min(Math.max(Math.min(ex, ey), 0), 1);
              al *= (1 - ep) + ep * edge;
              if (al < 0.035) continue;
              len *= perspScale;
            } else if (x < -30 || x > width + 30 || y < -30 || y > height + 30) {
              continue;
            }

            const x1 = x - sa * len;
            const y1 = y + ca * len * dvScale;
            if (al > 0.32) {
              high.moveTo(x, y);
              high.lineTo(x1, y1);
            } else if (al > 0.15) {
              mid.moveTo(x, y);
              mid.lineTo(x1, y1);
            } else {
              low.moveTo(x, y);
              low.lineTo(x1, y1);
            }
          }
        }
      }

      const wScale = 1 + 0.28 * ep;
      ctx.lineCap = 'round';

      ctx.strokeStyle = `rgba(207, 224, 247, ${(0.16 * flyFade).toFixed(3)})`;
      ctx.lineWidth = 0.7 * wScale;
      ctx.stroke(low);

      ctx.strokeStyle = `rgba(207, 224, 247, ${(0.42 * flyFade).toFixed(3)})`;
      ctx.lineWidth = 1.0 * wScale;
      ctx.stroke(mid);

      ctx.strokeStyle = `rgba(207, 224, 247, ${(0.88 * flyFade).toFixed(3)})`;
      ctx.lineWidth = 1.45 * wScale;
      ctx.stroke(high);
    }

    function shouldAnimate() {
      return inViewport && !document.hidden && !reduceMotion;
    }

    function tick(ts) {
      rafId = 0;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      if (!reduceMotion) {
        clockSec += dt;
        dustState.enterProgress += (dustState.targetEnter - dustState.enterProgress) * Math.min(1, dt * 8.5);
        dustState.scrollPhase += (dustState.targetScrollPhase - dustState.scrollPhase) * Math.min(1, dt * 8.0);
      } else {
        dustState.enterProgress = dustState.targetEnter;
        dustState.scrollPhase = dustState.targetScrollPhase;
      }

      drawDust(clockSec);

      const settling =
        Math.abs(dustState.targetEnter - dustState.enterProgress) > 0.002 ||
        Math.abs(dustState.targetScrollPhase - dustState.scrollPhase) > 0.002;

      if (shouldAnimate() || (!reduceMotion && settling)) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTs = 0;
      }
    }

    function syncPlayback() {
      if (shouldAnimate()) {
        if (!rafId) {
          lastTs = 0;
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastTs = 0;
        drawDust(clockSec);
      }
    }

    requestDustTick = () => {
      if (reduceMotion) {
        dustState.enterProgress = dustState.targetEnter;
        dustState.scrollPhase = dustState.targetScrollPhase;
        drawDust(clockSec);
      } else if (!rafId && inViewport && !document.hidden) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', syncPlayback);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            inViewport = entry.isIntersecting;
          });
          syncPlayback();
        },
        { threshold: 0.01 }
      );
      io.observe(dustCanvas);
    }

    reduceQuery.addEventListener('change', e => {
      reduceMotion = e.matches;
      syncPlayback();
    });

    syncPlayback();
  }

  /* Interactive Portal Stage: Home <-> Full Screen + Mac Pager */
  const stage = document.getElementById('portal-stage');
  const viewport = document.getElementById('portal-viewport');
  const modeToggle = document.getElementById('portal-mode-toggle');
  const exitBtn = document.getElementById('stage-exit-btn');
  const tbHomeBtn = document.getElementById('tb-home-btn');
  const macNameEl = document.getElementById('stage-mac-name');
  const macSubEl = document.getElementById('stage-mac-sub');
  const tbMacLabel = document.getElementById('tb-mac-label');
  const frontAppEl = document.getElementById('mac-front-app');

  const macInfo = {
    pro: { title: 'MacBook Pro', sub: 'Connected', app: 'Code', idx: 0 },
    studio: { title: 'Mac Studio', sub: 'Connected', app: 'AudioEngine', idx: 1 },
    desktop2: { title: 'MacBook Pro', sub: 'Desktop 2, Connected', app: 'Notes', idx: 2 }
  };

  let currentMacIdx = 0;

  function setPortalMode(mode) {
    if (!stage) return;
    stage.dataset.mode = mode;
    const isFs = mode === 'fullscreen';
    dustState.targetEnter = isFs ? 0.92 : 0;
    if (modeToggle) {
      modeToggle.textContent = isFs ? 'Back to Home' : 'Enter full screen';
    }
    requestDustTick();
  }

  function selectMacScene(key) {
    const info = macInfo[key];
    if (!stage || !info) return;
    stage.dataset.mac = key;

    const delta = info.idx - currentMacIdx;
    currentMacIdx = info.idx;
    dustState.targetScrollPhase += delta * 0.36;

    if (macNameEl) macNameEl.textContent = info.title;
    if (macSubEl) macSubEl.textContent = info.sub;
    if (tbMacLabel) tbMacLabel.textContent = info.title;
    if (frontAppEl) frontAppEl.textContent = info.app;

    stage.querySelectorAll('.mac-scene').forEach(el => {
      el.classList.toggle('is-active', el.dataset.scene === key);
    });
    stage.querySelectorAll('[data-mac-btn]').forEach(btn => {
      const active = btn.dataset.macBtn === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    stage.querySelectorAll('[data-fs-scene]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.fsScene === key);
    });

    requestDustTick();
  }

  if (viewport) {
    viewport.addEventListener('click', () => {
      const next = stage && stage.dataset.mode === 'fullscreen' ? 'home' : 'fullscreen';
      setPortalMode(next);
    });
    viewport.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const next = stage && stage.dataset.mode === 'fullscreen' ? 'home' : 'fullscreen';
        setPortalMode(next);
      }
    });
  }

  if (modeToggle) {
    modeToggle.addEventListener('click', () => {
      const next = stage && stage.dataset.mode === 'fullscreen' ? 'home' : 'fullscreen';
      setPortalMode(next);
    });
  }

  [exitBtn, tbHomeBtn].forEach(btn => {
    if (btn) btn.addEventListener('click', () => setPortalMode('home'));
  });

  document.querySelectorAll('[data-mac-btn]').forEach(btn => {
    btn.addEventListener('click', () => selectMacScene(btn.dataset.macBtn));
  });

  document.querySelectorAll('[data-fs-scene]').forEach(btn => {
    btn.addEventListener('click', () => selectMacScene(btn.dataset.fsScene));
  });

  /* Tap any Home Dock app -> launch straight into full screen */
  document.querySelectorAll('[data-launch-app]').forEach(btn => {
    btn.addEventListener('click', () => {
      const app = btn.dataset.launchApp;
      if (app === 'Notes') selectMacScene('desktop2');
      else selectMacScene('pro');
      if (frontAppEl && app) frontAppEl.textContent = app;
      setPortalMode('fullscreen');
    });
  });

  /* Subpixel Sharp Text 4:4:4 vs Standard 4:2:0 specimen */
  const chromaPanel = document.getElementById('chroma-panel');
  const chromaCaption = document.getElementById('chroma-caption');
  document.querySelectorAll('[data-sharp-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = btn.dataset.sharpBtn;
      if (chromaPanel) chromaPanel.dataset.sharp = state;
      document.querySelectorAll('[data-sharp-btn]').forEach(b => {
        b.classList.toggle('is-active', b === btn);
      });
      if (chromaCaption) {
        chromaCaption.textContent =
          state === 'on'
            ? '4:4:4 preserves independent colour samples at every pixel edge on devices that support it.'
            : '4:2:0 shares colour across 2x2 pixel blocks, softening coloured text on dark backgrounds.';
      }
    });
  });

  /* Interactive Mac Keys Row */
  const keyReadout = document.getElementById('key-readout');
  document.querySelectorAll('.keycap[data-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      if (btn.hasAttribute('aria-pressed')) {
        const next = !btn.classList.contains('is-latched');
        btn.classList.toggle('is-latched', next);
        btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      }
      const latched = Array.from(document.querySelectorAll('.keycap.is-latched')).map(el => el.dataset.key);
      if (keyReadout) {
        keyReadout.textContent = latched.length
          ? `${latched.join(' + ')} latched`
          : `${key} sent`;
      }
    });
  });

  /* Interactive Dock Window-Control Capsule + Extra Desktops */
  const stoplightCaption = document.getElementById('stoplight-caption');
  document.querySelectorAll('[data-hold-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-hold-slot]').forEach(b => b.classList.toggle('is-held', b === btn));
      if (stoplightCaption) {
        stoplightCaption.textContent = `Hold ${btn.dataset.appTitle}: Close, Minimise, Full Screen`;
      }
    });
  });

  document.querySelectorAll('[data-dp]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-dp]').forEach(b => b.classList.toggle('is-active', b === btn));
    });
  });
})();
