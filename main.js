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

  const film = $('top'), stage = $('stage'), clip = $('clip');
  const play = v => { if (v && v.paused) { if (v.preload === 'none') v.preload = 'metadata'; const p = v.play(); if (p && p.catch) p.catch(() => {}); } };

  /* Still page: the recording simply plays while it is on screen. */
  if (!motion || !film || !stage || !hasIO) {
    if (clip && hasIO) new IntersectionObserver(([e]) => { if (e.isIntersecting) play(clip); else clip.pause(); }, { threshold: 0.25 }).observe(clip);
    return;
  }

  /* The film: one pinned phone. The headline leaves, the phone rises, and scrolling takes it from Home into the Mac. */
  const copy = $('film-copy'), device = $('device'), home = $('still-home'), full = $('still-full'), tap = $('tap');
  const beats = [...document.querySelectorAll('#beats li')];
  const wide = matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1)');
  const smooth = t => t * t * (3 - 2 * t);
  const LEN = 2.75;
  film.style.setProperty('--len', (LEN + 1).toFixed(2));

  let sh = 1, shift = 0, last = -9;
  function measure() {
    sh = stage.clientHeight || 1;
    /* On a phone the headline needs the room at first, so the phone waits lower down and only its top shows. */
    shift = wide.matches ? 0 : Math.max(0, copy.offsetHeight + 28 - device.offsetTop);
  }

  const WIN = [[0.42, 0.56, 1.16, 1.28], [1.32, 1.44, 1.72, 1.82], [1.98, 2.12, 99, 100]];
  function render(v) {
    const t = ramp(v, 0.04, 0.4);
    copy.style.opacity = (1 - t).toFixed(3);
    copy.style.translate = '0 ' + (-48 * t).toFixed(1) + 'px';
    copy.style.visibility = t >= 1 ? 'hidden' : 'visible';

    device.style.transform = 'translateY(' + (shift * (1 - smooth(ramp(v, 0.04, 0.55)))).toFixed(1) + 'px)';

    /* The recording plays under the headline, then hands over to the stills that scrolling controls. */
    const live = 1 - ramp(v, 0.3, 0.5);
    clip.style.opacity = live.toFixed(3);
    clip.style.visibility = live <= 0 ? 'hidden' : 'visible';
    if (live <= 0) { if (!clip.paused) clip.pause(); } else if (visible) play(clip);

    beats.forEach((b, i) => {
      const [a, a2, z, z2] = WIN[i];
      const inn = ramp(v, a, a2), out = ramp(v, z, z2), o = inn * (1 - out);
      b.style.opacity = o.toFixed(3);
      b.style.translate = '0 ' + (26 * (1 - outCubic(inn)) - 26 * out).toFixed(1) + 'px';
      b.style.visibility = o <= 0 ? 'hidden' : 'visible';
    });

    /* "Tap it": a touch lands on the Mac's picture, then the Mac opens. */
    const p = ramp(v, 1.46, 1.8);
    tap.style.opacity = (Math.sin(Math.PI * p) * 0.9).toFixed(3);
    tap.style.transform = 'scale(' + (0.55 + 1.1 * p).toFixed(3) + ')';
    const e = smooth(ramp(v, 1.8, 1.98));
    home.style.transform = 'scale(' + (1 + 0.18 * e).toFixed(4) + ')';
    full.style.opacity = e.toFixed(3);
    full.style.transform = 'scale(' + (0.9 + 0.1 * e).toFixed(4) + ')';
  }

  let raf = 0, visible = false;
  function tick() {
    raf = 0;
    if (!visible) return;
    const v = clamp(-film.getBoundingClientRect().top / sh, 0, LEN);
    if (Math.abs(v - last) > 0.0004) { last = v; render(v); }
    raf = requestAnimationFrame(tick);
  }
  function refresh() { measure(); last = -9; if (!raf) raf = requestAnimationFrame(tick); }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { if (!raf) raf = requestAnimationFrame(tick); } else clip.pause();
  }).observe(film);
  addEventListener('resize', refresh);
  wide.addEventListener('change', refresh);
  addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  measure(); render(0);
})();
