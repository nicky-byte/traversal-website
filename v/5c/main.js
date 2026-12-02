(function () {
  'use strict';

  var root = document.documentElement;
  var videos = Array.prototype.slice.call(document.querySelectorAll('#hero-video, #dock-anim-video'));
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
    videos.forEach(function (v) {
      if (!v) return;
      if (reduceMotion && reduceMotion.matches) {
        v.pause();
        v.removeAttribute('autoplay');
        return;
      }
      var p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {});
      }
    });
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

  function initLiquidGlass() {
    if (!window.Hyalite || typeof window.Hyalite.watch !== 'function') return;
    window.Hyalite.watch(document.body, '.ink-panel', {
      bevel: 34,
      thickness: 48,
      slope: 1.65,
      shape: 'squircle',
      blur: 12,
      dispersion: 1.3,
      shade: 0.36,
      rim: 1.85,
      edgeW: 8,
      sat: 1.08,
      edge: 0,
      light: -135,
      smooth: 1,
      materialize: 0,
      settle: 80
    });
  }

  syncDeviceMode();
  syncVideoMotion();
  initActiveNav();
  initLiquidGlass();
})();
