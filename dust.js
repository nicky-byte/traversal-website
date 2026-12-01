(() => {
  'use strict';

  function makeMoteSprite(size, stops) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;
    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    for (const [offset, color] of stops) grad.addColorStop(offset, color);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  let sharpMote = null;
  let softMote = null;

  function ensureSprites() {
    if (sharpMote) return;
    sharpMote = makeMoteSprite(32, [
      [0.0, 'rgba(242, 248, 255, 1)'],
      [0.24, 'rgba(224, 237, 253, 0.78)'],
      [0.56, 'rgba(207, 224, 247, 0.22)'],
      [1.0, 'rgba(207, 224, 247, 0)']
    ]);
    softMote = makeMoteSprite(48, [
      [0.0, 'rgba(236, 245, 255, 0.62)'],
      [0.28, 'rgba(216, 232, 251, 0.36)'],
      [0.64, 'rgba(207, 224, 247, 0.1)'],
      [1.0, 'rgba(207, 224, 247, 0)']
    ]);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function smoothstep(edge0, edge1, x) {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function mount(canvas, opts = {}) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      return { setSpeed() {}, destroy() {} };
    }

    ensureSprites();
    const ctx = canvas.getContext('2d', { alpha: true });
    const rand = mulberry32(5150607);
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const densityOpt = opts.density === undefined ? 1 : Math.max(0, Number(opts.density));
    let targetSpeed = opts.speed === undefined ? 1 : Math.max(0, Number(opts.speed));
    let currentSpeed = targetSpeed;
    const focusX = opts.focusX === undefined ? 0.5 : Number(opts.focusX);
    const focusY = opts.focusY === undefined ? 0.5 : Number(opts.focusY);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let inView = true;
    let reduceMotion = reduceQuery.matches;
    let destroyed = false;
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 14.0;

    const rect0 = canvas.getBoundingClientRect();
    const area = (rect0.width > 8 ? rect0.width : window.innerWidth) *
      (rect0.height > 8 ? rect0.height : window.innerHeight);
    const baseCount = Math.min(190, Math.max(85, Math.round(area / 7800)));
    const count = densityOpt > 8
      ? Math.min(360, Math.round(densityOpt))
      : Math.min(340, Math.round(baseCount * densityOpt));

    function spawn(mote, initial) {
      const angle = rand() * Math.PI * 2;
      const ring = 0.08 + Math.pow(rand(), 0.78) * 0.98;
      mote.angle = angle;
      mote.radius = ring;
      mote.z = initial ? 0.1 + rand() * 0.9 : 0.94 + rand() * 0.06;
      mote.size = 0.65 + Math.pow(rand(), 1.5) * 1.45;
      mote.luma = 0.35 + rand() * 0.65;
      mote.spin = (rand() - 0.5) * 0.036;
      mote.swayPhase = rand() * Math.PI * 2;
      mote.swayAmp = 0.004 + rand() * 0.012;
      return mote;
    }

    const motes = Array.from({ length: count }, () => spawn({}, true));

    function draw() {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const cx = focusX <= 1.5 ? width * focusX : focusX;
      const cy = focusY <= 1.5 ? height * focusY : focusY;
      const span = Math.max(width, height) * 0.62;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const depth = Math.max(0.11, m.z);
        const near = 1 - (depth - 0.11) / 0.89;

        const swayX = Math.cos(elapsed * 0.28 + m.swayPhase) * m.swayAmp;
        const swayY = Math.sin(elapsed * 0.22 + m.swayPhase) * m.swayAmp;
        const px = Math.cos(m.angle) * m.radius + swayX;
        const py = Math.sin(m.angle) * m.radius * 0.76 + swayY;

        const persp = 1 / (0.24 + depth * 0.92);
        const sx = cx + px * span * persp;
        const sy = cy + py * span * persp;
        if (sx < -32 || sx > width + 32 || sy < -32 || sy > height + 32) continue;

        const farFade = smoothstep(1.0, 0.78, depth);
        const nearFade = smoothstep(0.11, 0.26, depth);
        const alpha = m.luma * farFade * nearFade * (0.16 + near * 0.66);
        if (alpha < 0.012) continue;

        const isNear = near > 0.66;
        const sprite = isNear ? softMote : sharpMote;
        const drawRadius = m.size * (1.15 + near * near * 4.6) * (isNear ? 1.45 : 1);
        ctx.globalAlpha = Math.min(0.88, alpha);
        ctx.drawImage(sprite, sx - drawRadius, sy - drawRadius, drawRadius * 2, drawRadius * 2);
      }
      ctx.globalAlpha = 1;
    }

    function step(now) {
      rafId = 0;
      if (destroyed || !canRun()) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      currentSpeed += (targetSpeed - currentSpeed) * Math.min(1, dt * 4.5);
      const v = currentSpeed;
      elapsed += dt * (0.4 + 0.6 * Math.min(v, 2.5));

      const zStep = 0.036 * v * dt;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.z -= zStep * (0.75 + m.size * 0.22);
        m.angle += m.spin * dt * (0.5 + 0.5 * Math.min(v, 2));
        if (m.z <= 0.11) spawn(m, false);
      }

      draw();
      rafId = window.requestAnimationFrame(step);
    }

    function canRun() {
      return !destroyed && inView && !document.hidden && !reduceMotion;
    }

    function sync() {
      if (canRun()) {
        if (!rafId) {
          lastTime = 0;
          rafId = window.requestAnimationFrame(step);
        }
      } else {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastTime = 0;
        draw();
      }
    }

    function resize() {
      if (destroyed) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      width = Math.max(1, r.width);
      height = Math.max(1, r.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    const onReduceChange = e => { reduceMotion = e.matches; sync(); };
    reduceQuery.addEventListener('change', onReduceChange);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('resize', resize);

    const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);

    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
          for (const en of entries) inView = en.isIntersecting;
          sync();
        }, { threshold: 0.01 })
      : null;
    if (io) io.observe(canvas);

    resize();
    sync();

    return {
      setSpeed(n) {
        targetSpeed = Math.max(0, Number(n) || 0);
        if (canRun() && !rafId) sync();
      },
      destroy() {
        destroyed = true;
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = 0;
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        reduceQuery.removeEventListener('change', onReduceChange);
        document.removeEventListener('visibilitychange', sync);
        window.removeEventListener('resize', resize);
      }
    };
  }

  window.TraversalDust = { mount };
})();
