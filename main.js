(() => {
  const doc = document.documentElement;
  const motion = doc.classList.contains('motion');
  const $ = id => document.getElementById(id);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ramp = (v, a, b) => clamp((v - a) / (b - a));
  const outCubic = t => 1 - Math.pow(1 - t, 3);
  const hasIO = 'IntersectionObserver' in window;

  /* The top bar turns to glass once the page has moved. */
  const bar = $('bar'), hero = $('top');
  if (bar && hero && hasIO) {
    const sentinel = document.createElement('i');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none';
    hero.prepend(sentinel);
    new IntersectionObserver(([e]) => bar.classList.toggle('is-stuck', !e.isIntersecting)).observe(sentinel);
  }

  /* Split a line into words so each can move or light on its own. Screen readers keep the whole sentence. */
  function splitWords(el) {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const walk = (node, out) => {
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { out.append(' '); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = part; s.setAttribute('aria-hidden', 'true');
            out.append(s);
          });
        } else if (n.nodeType === 1) { const c = n.cloneNode(false); walk(n, c); out.append(c); }
      });
    };
    const frag = document.createDocumentFragment();
    walk(el, frag);
    el.setAttribute('aria-label', label);
    el.textContent = '';
    el.append(frag);
    el.querySelectorAll('.w').forEach((w, i) => w.style.setProperty('--i', i));
    el.classList.add('is-split');
  }
  if (motion) {
    const h = $('headline'); if (h) splitWords(h);
    if (window.CSS && CSS.supports('animation-timeline: view()')) document.querySelectorAll('.lit').forEach(splitWords);
  }

  /* The same dust that drifts behind the app's Home screen. */
  const dustCanvas = $('dust');
  if (dustCanvas && window.TraversalDust) {
    try { window.TraversalDust.mount(dustCanvas, { density: 0.6, speed: 0.6, focusX: 0.5, focusY: 0.5 }); } catch (_) {}
  }

  /* Clips play only while they are on screen. */
  if (hasIO) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
    }), { threshold: 0.25 });
    document.querySelectorAll('video.clip').forEach(v => io.observe(v));
  }

  /* The idea: one pinned phone. Scrolling plays the real opening animation, frame by frame. */
  const idea = $('idea'), stage = $('stage'), canvas = $('frames');
  if (!motion || !idea || !stage || !canvas || !hasIO) return;

  const beats = [...document.querySelectorAll('#beats li')];
  const device = $('idea-device');
  const ctx = canvas.getContext('2d');
  const N = 30, frames = new Array(N);
  let loaded = 0, started = false, shown = -1;
  function load() {
    if (started) return; started = true;
    for (let i = 0; i < N; i++) {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { loaded++; if (i === 0 || shown === i) { shown = -1; draw(last < 0 ? 0 : last); } };
      im.src = 'assets/media/open/f' + String(i).padStart(2, '0') + '.webp';
      frames[i] = im;
    }
  }

  const OPEN_A = 0.85, OPEN_B = 1.75, LEN = 2.75;
  idea.style.setProperty('--len', (LEN + 1).toFixed(2));
  let sh = 1, last = -1;

  function draw(v) {
    let i = Math.round(ramp(v, OPEN_A, OPEN_B) * (N - 1));
    while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;
    const im = frames[i];
    if (!im || !im.complete || !im.naturalWidth || i === shown) return;
    ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
    shown = i;
  }
  function render(v) {
    draw(v);
    const grow = ramp(v, OPEN_A, OPEN_B);
    device.style.transform = 'scale(' + (1 + 0.06 * outCubic(grow)).toFixed(4) + ')';
    const windows = [[-1, OPEN_A - 0.12], [OPEN_A - 0.02, OPEN_A + 0.42], [OPEN_B - 0.2, 99]];
    beats.forEach((b, i) => {
      const [a, z] = windows[i];
      const inn = i === 0 ? 1 : ramp(v, a, a + 0.14);
      const out = ramp(v, z, z + 0.12);
      const o = inn * (1 - out);
      b.style.opacity = o.toFixed(3);
      b.style.translate = '0 ' + (26 * (1 - outCubic(inn)) - 26 * out).toFixed(1) + 'px';
      b.style.visibility = o <= 0 ? 'hidden' : 'visible';
    });
  }

  let raf = 0, visible = false;
  function tick() {
    raf = 0;
    if (!visible) return;
    const v = clamp(-idea.getBoundingClientRect().top / sh, -1, LEN);
    if (Math.abs(v - last) > 0.0004) { last = v; render(v); }
    raf = requestAnimationFrame(tick);
  }
  function refresh() { sh = stage.clientHeight || 1; last = -1; shown = -1; if (!raf) raf = requestAnimationFrame(tick); }

  new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(idea);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(idea);
  addEventListener('resize', refresh);
  addEventListener('load', refresh);
  refresh(); render(0);
})();
