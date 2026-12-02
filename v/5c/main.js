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

  /* Dock card: pick iPhone or iPhone Duo; the picked render is scrubbed by the pinned scroll
     (forwards going down, backwards going up), eased so it glides. Each video is loaded fully into
     memory first (blob URL) so every frame can be reached instantly. Never autoplays. */
  var dockVids = {
    iphone: document.getElementById('dock-video-iphone'),
    duo: document.getElementById('dock-video-duo')
  };
  var dockTabs = Array.prototype.slice.call(document.querySelectorAll('[data-dock-pick]'));
  var dockHw = 'iphone';
  var scrubCur = 0;
  var scrubTarget = 0;
  var scrubRaf = 0;
  var DOCK_SHARE = 0.5;   // the Dock (video) owns the first half of the pinned scroll; keys and menu split the rest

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

  function seek(v, t) {
    if (!v || !v.duration || isNaN(v.duration) || v.seeking) return;
    var to = Math.max(0, Math.min(v.duration - 0.05, t));
    if (Math.abs(v.currentTime - to) > 1 / 240) {
      try { v.currentTime = to; } catch (e) {}
    }
  }

  function render(p) {
    var v = dockVids[dockHw];
    if (v && v.duration) seek(v, clamp01(p / DOCK_SHARE) * v.duration);
  }

  function scrubTick() {
    scrubRaf = 0;
    var diff = scrubTarget - scrubCur;
    scrubCur += diff * 0.1;
    if (Math.abs(diff) < 0.0008) scrubCur = scrubTarget;
    render(scrubCur);
    if (scrubCur !== scrubTarget) scrubRaf = window.requestAnimationFrame(scrubTick);
  }

  function syncDockPlayback() {
    Object.keys(dockVids).forEach(function (k) { var v = dockVids[k]; if (v && v.__primed && !v.paused) v.pause(); });
    if (reduceMotion && reduceMotion.matches) {
      scrubTarget = scrubCur = 0.5;
      render(scrubCur);
      return;
    }
    scrubTarget = scrubProgress();
    if (!scrubRaf) scrubRaf = window.requestAnimationFrame(scrubTick);
  }

  function setDock(hw) {
    if (!dockVids[hw]) return;
    dockTabs.forEach(function (btn) {
      var on = btn.getAttribute('data-dock-pick') === hw;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    dockHw = hw;
    Object.keys(dockVids).forEach(function (k) {
      var v = dockVids[k];
      if (!v) return;
      v.classList.remove('is-second');
      v.classList.toggle('is-shown', k === hw);
      v.classList.toggle('is-hidden', k !== hw);
    });
    render(scrubCur);
  }

  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);

  function preferMov() {
    // Every iPhone/iPad browser is WebKit and needs the HEVC-with-alpha .mov; so does desktop Safari.
    if (isIOS) return true;
    var ua = navigator.userAgent || '';
    var safari = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|Brave|Firefox/.test(ua);
    if (safari) return true;
    var probe = document.createElement('video');
    return !probe.canPlayType('video/webm; codecs="vp9"');
  }

  /* iOS only draws a paused video's frames after it has played once: play silently for a moment,
     then pause and jump back to the scroll position. Retried on the first touch, because Low Power
     Mode blocks playback that the user didn't start. */
  function primeVideo(v) {
    if (!v || v.__primed) return;
    v.muted = true;
    var p;
    try { p = v.play(); } catch (e) { return; }
    var done = function () {
      v.__primed = true;
      v.pause();
      render(scrubCur);
    };
    if (p && typeof p.then === 'function') p.then(done).catch(function () {}); else done();
  }

  function primeAll() {
    Object.keys(dockVids).forEach(function (k) { primeVideo(dockVids[k]); });
  }

  function loadIntoMemory(v) {
    if (!v || !window.fetch || !window.URL || !URL.createObjectURL) return;
    var srcs = Array.prototype.slice.call(v.querySelectorAll('source'));
    var pick = srcs.filter(function (el) {
      return preferMov() ? /\.mov/.test(el.getAttribute('src')) : /\.webm/.test(el.getAttribute('src'));
    })[0] || srcs[0];
    if (!pick) return;
    fetch(pick.getAttribute('src')).then(function (r) { return r.blob(); }).then(function (blob) {
      var keep = scrubCur;
      v.src = URL.createObjectURL(blob);
      v.addEventListener('loadeddata', function once() {
        v.removeEventListener('loadeddata', once);
        render(keep);
        primeVideo(v);
      });
    }).catch(function () {});
  }

  function initDock() {
    if (!dockVids.iphone) return;
    dockTabs.forEach(function (btn) {
      btn.addEventListener('click', function () { setDock(btn.getAttribute('data-dock-pick')); });
    });
    Object.keys(dockVids).forEach(function (k) {
      var v = dockVids[k];
      if (!v) return;
      v.addEventListener('play', function () { if (v.__primed) v.pause(); });
      loadIntoMemory(v);
    });
    var mode = root.getAttribute('data-device-mode');
    setDock(mode === 'duo' ? 'duo' : 'iphone');
    window.addEventListener('scroll', syncDockPlayback, { passive: true });
    window.addEventListener('resize', syncDockPlayback, { passive: true });
    if (reduceMotion && typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', syncDockPlayback);
    }
    ['touchstart', 'pointerdown', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, primeAll, { once: true, passive: true });
    });
    scrubCur = scrubTarget = scrubProgress();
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
