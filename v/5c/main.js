(function () {
  'use strict';

  var root = document.documentElement;
  var video = document.getElementById('hero-video');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  function isDuoBox(w, h) {
    var lo = Math.min(w, h), hi = Math.max(w, h);
    if (hi <= 0) return false;
    if ((lo === 466 && hi === 678) || (lo === 344 && hi === 678) || (lo === 669 && hi === 951)) return true;
    var r = lo / hi;
    if (lo <= 414 && hi <= 736 && Math.abs(r - 0.5625) < 0.014) return false;
    return r >= 0.62 || (r >= 0.495 && r <= 0.545);
  }

  function syncDeviceMode() {
    if (root.getAttribute('data-device-forced') === '1') return;
    var ua = navigator.userAgent || '';
    var mtp = navigator.maxTouchPoints || 0;
    var dpr = window.devicePixelRatio || 1;
    var sw = (window.screen && window.screen.width) || 0;
    var sh = (window.screen && window.screen.height) || 0;
    var sHi = Math.max(sw, sh);
    var vw = window.innerWidth || sw || 390;
    var vh = window.innerHeight || sh || 844;

    if (/\biPad\b/i.test(ua)) {
      root.setAttribute('data-device-mode', 'ipad');
      return;
    }
    if (/\bMacintosh\b/i.test(ua) && mtp > 1) {
      root.setAttribute('data-device-mode', sHi > 0 && sHi <= 980 && (dpr >= 2.8 || isDuoBox(sw, sh)) ? 'duo' : 'ipad');
      return;
    }
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var isPhone = /\b(iPhone|iPod)\b/i.test(ua) || (coarse && mtp > 1 && Math.min(vw, vh) < 740);
    if (isPhone) {
      var duo = sHi > 0 && sHi <= 1000 ? isDuoBox(sw, sh) : isDuoBox(vw, vh);
      root.setAttribute('data-device-mode', duo ? 'duo' : 'iphone');
      return;
    }
    root.setAttribute('data-device-mode', vw < 960 ? 'iphone' : 'all');
  }

  function syncVideoMotion() {
    if (!video) return;
    if (reduceMotion && reduceMotion.matches) {
      video.pause();
      video.removeAttribute('autoplay');
      return;
    }
    var p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {});
    }
  }

  function initActiveNav() {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.header-nav a[href^="#"]'));
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    var map = {};
    var sections = [];
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var sec = document.getElementById(id);
      if (sec) {
        map[id] = link;
        sections.push(sec);
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var activeId = entry.target.id;
          navLinks.forEach(function (link) {
            if (link === map[activeId]) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0 }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  window.addEventListener('resize', syncDeviceMode, { passive: true });
  if (reduceMotion && typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', syncVideoMotion);
  }

  /* Dock card: pick iPhone or iPhone Duo; the pinned scroll scrubs through the render forwards and
     backwards, eased so it glides. The render is a sequence of still frames drawn to a canvas (the
     way Apple's product pages do it): any frame can be shown instantly in every browser, with no
     video seeking. Frames load coarse to fine, so the scrub works right away and sharpens. */
  var DOCK_FRAMES = 180;
  var DOCK_FRAMES_V = 1;
  var DOCK_SHARE = 0.5;   // the Dock owns the first half of the pinned scroll; keys and menu split the rest
  var dockCanvases = {
    iphone: document.getElementById('dock-canvas-iphone'),
    duo: document.getElementById('dock-canvas-duo')
  };
  var dockSeq = {};
  var dockTabs = Array.prototype.slice.call(document.querySelectorAll('[data-dock-pick]'));
  var dockHw = 'iphone';
  var scrubCur = 0;
  var scrubTarget = 0;
  var scrubRaf = 0;

  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  function scrubProgress() {
    var pin = document.getElementById('deck-pin');
    if (!pin) return 0;
    var r = pin.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var runway = r.height - vh;
    if (runway <= 0) return 0;
    return clamp01(-r.top / runway);
  }

  function frameURL(hw, i) {
    var n = String(i + 1);
    while (n.length < 3) n = '0' + n;
    return 'dock-frames/' + hw + '/f' + n + '.webp?v=' + DOCK_FRAMES_V;
  }

  function makeSeq(hw) {
    var c = dockCanvases[hw];
    if (!c) return null;
    return { hw: hw, canvas: c, ctx: c.getContext('2d'), imgs: new Array(DOCK_FRAMES), drawn: -1, started: false };
  }

  // Closest frame to i that has finished loading, searching outwards.
  function nearestLoaded(seq, i) {
    for (var d = 0; d < DOCK_FRAMES; d++) {
      var a = seq.imgs[i - d], b = seq.imgs[i + d];
      if (a && a.__ok) return i - d;
      if (b && b.__ok) return i + d;
    }
    return -1;
  }

  function drawSeq(seq, p) {
    if (!seq) return;
    var want = Math.round(clamp01(p) * (DOCK_FRAMES - 1));
    var idx = nearestLoaded(seq, want);
    if (idx < 0 || idx === seq.drawn) return;
    var c = seq.canvas;
    seq.ctx.clearRect(0, 0, c.width, c.height);
    seq.ctx.drawImage(seq.imgs[idx], 0, 0, c.width, c.height);
    if (seq.drawn < 0) c.style.backgroundImage = 'none';
    seq.drawn = idx;
  }

  function render(p) {
    drawSeq(dockSeq[dockHw], clamp01(p / DOCK_SHARE));
  }

  // Coarse to fine: every 16th frame, then every 8th, 4th, 2nd, then the rest.
  function loadOrder() {
    var seen = {}, out = [];
    [16, 8, 4, 2, 1].forEach(function (step) {
      for (var i = 0; i < DOCK_FRAMES; i += step) {
        if (!seen[i]) { seen[i] = 1; out.push(i); }
      }
    });
    if (!seen[DOCK_FRAMES - 1]) out.splice(1, 0, DOCK_FRAMES - 1);
    return out;
  }

  function loadSeq(seq, done) {
    if (!seq || seq.started) { if (done) done(); return; }
    seq.started = true;
    var order = loadOrder();
    var next = 0, active = 0, finished = 0, PARALLEL = 6;
    function pump() {
      while (active < PARALLEL && next < order.length) {
        (function (i) {
          active++;
          var img = new Image();
          img.decoding = 'async';
          var settle = function (ok) {
            img.__ok = ok;
            active--; finished++;
            if (ok && seq.hw === dockHw) render(scrubCur);
            if (finished === order.length) { if (done) done(); } else pump();
          };
          img.onload = function () {
            if (img.decode) img.decode().then(function () { settle(true); }, function () { settle(true); });
            else settle(true);
          };
          img.onerror = function () { settle(false); };
          seq.imgs[i] = img;
          img.src = frameURL(seq.hw, i);
        })(order[next++]);
      }
    }
    pump();
  }

  function scrubTick() {
    scrubRaf = 0;
    var diff = scrubTarget - scrubCur;
    scrubCur += diff * 0.12;
    if (Math.abs(diff) < 0.0006) scrubCur = scrubTarget;
    render(scrubCur);
    if (scrubCur !== scrubTarget) scrubRaf = window.requestAnimationFrame(scrubTick);
  }

  function syncDockPlayback() {
    if (reduceMotion && reduceMotion.matches) {
      scrubTarget = scrubCur = 0.5;
      render(scrubCur);
      return;
    }
    scrubTarget = scrubProgress();
    if (!scrubRaf) scrubRaf = window.requestAnimationFrame(scrubTick);
  }

  function setDock(hw) {
    if (!dockCanvases[hw]) return;
    dockTabs.forEach(function (btn) {
      var on = btn.getAttribute('data-dock-pick') === hw;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    dockHw = hw;
    Object.keys(dockCanvases).forEach(function (k) {
      var c = dockCanvases[k];
      if (!c) return;
      c.classList.remove('is-second');
      c.classList.toggle('is-shown', k === hw);
      c.classList.toggle('is-hidden', k !== hw);
    });
    loadSeq(dockSeq[hw]);
    render(scrubCur);
  }

  function initDock() {
    if (!dockCanvases.iphone) return;
    Object.keys(dockCanvases).forEach(function (k) { dockSeq[k] = makeSeq(k); });
    dockTabs.forEach(function (btn) {
      btn.addEventListener('click', function () { setDock(btn.getAttribute('data-dock-pick')); });
    });
    var mode = root.getAttribute('data-device-mode');
    var first = mode === 'duo' ? 'duo' : 'iphone';
    var other = first === 'duo' ? 'iphone' : 'duo';
    scrubCur = scrubTarget = scrubProgress();
    // The shown device loads first; the other one follows once it has finished.
    loadSeq(dockSeq[first], function () { loadSeq(dockSeq[other]); });
    setDock(first);
    window.addEventListener('scroll', syncDockPlayback, { passive: true });
    window.addEventListener('resize', syncDockPlayback, { passive: true });
    if (reduceMotion && typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', syncDockPlayback);
    }
    syncDockPlayback();
  }

  /* Control deck as one scroll journey: while the deck is pinned, scrolling walks through the
     three features (Dock 0-50%, keys 50-75%, menu 75-100%); the labels follow, and clicking a label
     scrolls to its part of the journey. */
  var DECK_STOPS = { dock: [0, 0.5], keys: [0.5, 0.75], menu: [0.75, 1] };

  function initDeck() {
    var deck = document.getElementById('deck');
    var pin = document.getElementById('deck-pin');
    if (!deck || !pin) return;
    var items = Array.prototype.slice.call(deck.querySelectorAll('.deck-item'));
    var scenes = Array.prototype.slice.call(deck.querySelectorAll('.deck-scene'));
    var caption = document.getElementById('deck-caption');

    function show(key) {
      if (deck.getAttribute('data-active') === key) return;
      deck.setAttribute('data-active', key);
      items.forEach(function (b) {
        var on = b.getAttribute('data-deck') === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.setAttribute('tabindex', on ? '0' : '-1');
        if (on && caption) caption.textContent = b.getAttribute('data-caption') || '';
      });
      scenes.forEach(function (sc) {
        var on = sc.getAttribute('data-scene') === key;
        sc.classList.toggle('is-active', on);
        if (on) sc.removeAttribute('hidden'); else sc.setAttribute('hidden', '');
      });
    }

    function keyFor(p) {
      if (p < DECK_STOPS.keys[0]) return 'dock';
      if (p < DECK_STOPS.menu[0]) return 'keys';
      return 'menu';
    }

    // Keys and menu shots drift gently while their part of the journey scrolls by.
    function drift(p) {
      ['keys', 'menu'].forEach(function (k) {
        var sc = deck.querySelector('.deck-scene[data-scene="' + k + '"] .scene-shot');
        if (!sc) return;
        var r = DECK_STOPS[k];
        var local = clamp01((p - r[0]) / (r[1] - r[0]));
        sc.style.transform = 'translateY(' + ((0.5 - local) * 36).toFixed(1) + 'px)';
      });
    }

    function onScroll() {
      var p = scrubProgress();
      show(keyFor(p));
      if (!(reduceMotion && reduceMotion.matches)) drift(p);
    }

    function scrollToKey(key) {
      var r = pin.getBoundingClientRect();
      var runway = pin.offsetHeight - (window.innerHeight || 800);
      var stop = DECK_STOPS[key];
      var target = window.scrollY + r.top + runway * (key === 'dock' ? 0.02 : stop[0] + 0.04);
      window.scrollTo({ top: target, behavior: (reduceMotion && reduceMotion.matches) ? 'auto' : 'smooth' });
    }

    items.forEach(function (b, idx) {
      b.addEventListener('click', function () { scrollToKey(b.getAttribute('data-deck')); });
      b.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var next = items[(idx + d + items.length) % items.length];
        scrollToKey(next.getAttribute('data-deck'));
        next.focus();
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  syncDeviceMode();
  syncVideoMotion();
  initActiveNav();
  initDock();
  initDeck();
})();
