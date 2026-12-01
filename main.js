(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* The top bar turns to glass once the page has moved. */
  const bar = document.getElementById('bar');
  const hero = document.getElementById('top');
  if (bar && hero && 'IntersectionObserver' in window) {
    const sentinel = document.createElement('i');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none';
    hero.prepend(sentinel);
    new IntersectionObserver(([e]) => bar.classList.toggle('is-stuck', !e.isIntersecting)).observe(sentinel);
  }

  /* The creed lights up word by word as you reach it. Without this it is simply white text. */
  const creed = document.getElementById('creed');
  if (creed && !reduce && window.CSS && CSS.supports('animation-timeline: view()')) {
    const words = creed.textContent.trim().split(/\s+/);
    creed.setAttribute('aria-label', creed.textContent.trim());
    creed.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.textContent = w;
      s.setAttribute('aria-hidden', 'true');
      creed.append(s, i < words.length - 1 ? ' ' : '');
    });
    creed.classList.add('is-split');
  }

  /* Dust drifting in the light of the screen. */
  const dust = document.getElementById('dust');
  if (dust && window.TraversalDust) {
    try { window.TraversalDust.mount(dust, { density: 0.55, speed: 0.6, focusX: 0.5, focusY: 0.72 }); } catch (_) {}
  }
})();
