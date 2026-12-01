(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Dust tunnel: particles drift toward the viewer, like the dust behind Traversal's Home screen. */
  function dustTunnel(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const count = opts.count || 260;
    const speed = opts.speed || 0.0016;
    const color = opts.color || '207,224,247';
    let w = 0, h = 0, dpr = 1, boost = 0, parts = [];

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(p, fresh) {
      const a = Math.random() * Math.PI * 2;
      const rad = 0.15 + Math.random() * 1.1;
      p.x = Math.cos(a) * rad; p.y = Math.sin(a) * rad;
      p.z = fresh ? Math.random() : 1;
      p.s = 0.4 + Math.random() * 1.1;
      return p;
    }
    for (let i = 0; i < count; i++) parts.push(spawn({}, true));

    let last = performance.now(), running = true;
    function frame(t) {
      if (!running) return;
      const dt = Math.min(48, t - last); last = t;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h * (opts.cy || 0.45), f = Math.max(w, h) * 0.55;
      const v = speed * (1 + boost) * dt;
      boost *= 0.94;
      for (const p of parts) {
        p.z -= v;
        if (p.z <= 0.02) spawn(p, false);
        const sx = cx + (p.x / p.z) * f * 0.35;
        const sy = cy + (p.y / p.z) * f * 0.35;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) { spawn(p, false); continue; }
        const near = 1 - p.z;
        const r = p.s * (0.3 + near * 1.6);
        const alpha = Math.min(1, near * 1.3) * 0.75;
        ctx.fillStyle = `rgba(${color},${alpha})`;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    size();
    window.addEventListener('resize', size);
    if (reduce) { frame(performance.now()); running = false; }
    else requestAnimationFrame(frame);
    return { kick(n) { boost = Math.max(boost, n); } };
  }

  const hero = document.getElementById('dust');
  const heroDust = hero ? dustTunnel(hero, { count: 320, speed: 0.0011, cy: 0.42 }) : null;
  const pd = document.getElementById('portal-dust');
  if (pd) dustTunnel(pd, { count: 90, speed: 0.0009, cy: 0.5, color: '255,255,255' });
  document.querySelectorAll('.mini-dust').forEach(c => dustTunnel(c, { count: 50, speed: 0.0008, cy: 0.5 }));

  /* Scrolling flies a little faster through the dust. */
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const d = Math.abs(scrollY - lastY); lastY = scrollY;
    if (heroDust && scrollY < innerHeight) heroDust.kick(Math.min(6, d / 12));
  }, { passive: true });

  /* The portal card tilts toward the pointer. */
  const portal = document.getElementById('portal');
  const card = portal && portal.querySelector('.portal-card');
  if (card && !reduce) {
    portal.addEventListener('pointermove', e => {
      const r = portal.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 18).toFixed(2)}deg)`;
    });
    portal.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }

  /* Reveal sections as they enter. Content is visible without JS or with reduced motion. */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('in'));
})();
