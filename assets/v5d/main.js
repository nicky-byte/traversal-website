(function () {
  'use strict';

  var root = document.documentElement;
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

    // Engine sits inside the Controls section, so both can be in the band at once: the one further
    // down the page (the inner one) wins, and leaving it hands the highlight back to the outer one.
    var inView = {};
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) { inView[entry.target.id] = entry.isIntersecting; });
        var activeId = '';
        sections.forEach(function (sec) { if (inView[sec.id]) activeId = sec.id; });
        navLinks.forEach(function (link) {
          if (activeId && link === map[activeId]) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0 }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  window.addEventListener('resize', syncDeviceMode, { passive: true });

  // Only keep the frames around the playhead. Changing direction replaces the
  // pending queue, so a quick scroll doesn't wait for the rest of the film.
  function frameSequence(folder, count, version, repaint) {
    var imgs = new Array(count);
    var queue = [], active = 0, here = -1, direction = 1;

    function nearest(index) {
      for (var d = 0; d < count; d++) {
        if (imgs[index - d] && imgs[index - d].complete && imgs[index - d].naturalWidth) return index - d;
        if (imgs[index + d] && imgs[index + d].complete && imgs[index + d].naturalWidth) return index + d;
      }
      return -1;
    }

    function fetchFrame(i) {
      var img = imgs[i] = new Image();
      active++;
      img.decoding = 'async';
      img.fetchPriority = i === here ? 'auto' : 'low';
      img.onload = img.onerror = function () {
        active--;
        if (imgs[i] === img) repaint();
        pump();
      };
      img.src = '/assets/v5d/' + folder + '/f' + String(i + 1).padStart(3, '0') + '.webp?v=' + version;
    }

    function pump() {
      while (active < 4 && queue.length) fetchFrame(queue.shift());
    }

    function seek(index) {
      if (index === here) return;
      direction = index > here ? 1 : -1;
      here = index;
      // Retain the nearest painted frame until its replacement arrives.
      var keep = nearest(here);
      imgs.forEach(function (img, i) {
        if (i !== keep && Math.abs(i - here) > 10) delete imgs[i];
      });
      queue = [];
      var offsets = index === 0 || index === count - 1 ? [0] : [0, 1, 4, -1, 2, 6, 3, 5];
      offsets.forEach(function (offset) {
        var i = here + offset * direction;
        if (i >= 0 && i < count && !imgs[i]) queue.push(i);
      });
      pump();
    }

    return { imgs: imgs, nearest: nearest, seek: seek };
  }

  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  // The tabs remain usable without any scroll-driven movement.
  function staticView() {
    return (reduceMotion && reduceMotion.matches) ||
      (navigator.connection && navigator.connection.saveData) ||
      window.innerHeight < 500;
  }

  function scenePlayer(canvas, folder, count, version) {
    var ctx = canvas.getContext('2d');
    var seq = frameSequence(folder, count, version, paint);
    var want = 0, drawn = -1;
    function paint() {
      var i = seq.nearest(want);
      if (i < 0) {
        // Keep the separate Dock poster available if the sequence failed.
        if (seq.imgs[want] && seq.imgs[want].complete && canvas.classList.contains('dock-video')) {
          canvas.style.backgroundImage = 'var(--poster)';
        }
        return;
      }
      if (i === drawn) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(seq.imgs[i], 0, 0, canvas.width, canvas.height);
      canvas.style.backgroundImage = 'none';
      drawn = i;
    }
    return function (progress) {
      want = Math.round(progress * (count - 1));
      seq.seek(want);
      paint();
    };
  }

  // Control deck: Dock 0–30%, held-app menu 30–64%, Files 64–100%.
  var DECK_STOPS = { dock: [0, 0.3], menu: [0.3, 0.64], keys: [0.64, 1] };

  function initDeck() {
    var deck = document.getElementById('deck');
    var pin = document.getElementById('deck-pin');
    if (!deck || !pin) return;
    var items = Array.from(deck.querySelectorAll('.deck-item'));
    var scenes = Array.from(deck.querySelectorAll('.deck-scene'));
    var caption = document.getElementById('deck-caption');
    var dockTabs = Array.from(deck.querySelectorAll('[data-dock-pick]'));
    var hw = root.getAttribute('data-device-mode') === 'duo' ? 'duo' : 'iphone';
    var menu = deck.querySelector('.scene-shot-duo');
    var stage = deck.querySelector('.deck-stage');
    var players = {
      iphone: scenePlayer(document.getElementById('dock-canvas-iphone'), 'dock-frames/iphone', 180, 1),
      duo: scenePlayer(document.getElementById('dock-canvas-duo'), 'dock-frames/duo', 180, 1),
      menu: scenePlayer(document.getElementById('menu-canvas'), 'menu-frames', 120, 2),
      keys: scenePlayer(document.getElementById('files-canvas'), 'files-frames', 120, 5)
    };
    var cur = 0, target = 0, raf = 0;

    function setDock(device) {
      hw = device;
      dockTabs.forEach(function (btn) {
        var key = btn.getAttribute('data-dock-pick');
        var active = key === hw;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
        var canvas = document.getElementById('dock-canvas-' + key);
        canvas.hidden = !active;
      });
      sync();
    }

    function show(key) {
      if (deck.getAttribute('data-active') === key) return;
      deck.setAttribute('data-active', key);
      items.forEach(function (b) {
        var on = b.getAttribute('data-deck') === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && caption) caption.textContent = b.getAttribute('data-caption');
      });
      scenes.forEach(function (sc) {
        var on = sc.getAttribute('data-scene') === key;
        sc.classList.toggle('is-active', on);
        sc.hidden = !on;
      });
    }

    function tick() {
      raf = 0;
      var diff = target - cur;
      cur = Math.abs(diff) < 0.0006 ? target : cur + diff * 0.12;
      players[hw](cur);
      if (cur !== target) raf = requestAnimationFrame(tick);
    }

    function sync() {
      if (staticView()) {
        menu.style.transform = '';
        return;
      }
      var r = pin.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) return;
      var p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
      var key = p < DECK_STOPS.menu[0] ? 'dock' : p < DECK_STOPS.keys[0] ? 'menu' : 'keys';
      var stop = DECK_STOPS[key];
      var local = clamp01((p - stop[0]) / (stop[1] - stop[0]));
      show(key);
      if (key === 'dock') {
        if (Math.abs(cur - local) > 0.3) cur = local;
        target = local;
        if (!raf) raf = requestAnimationFrame(tick);
      } else {
        cur = target = 1;
        if (key === 'menu') {
          var z = clamp01(local / 0.3);
          var fit = Math.min((stage.clientWidth - 24) / menu.offsetWidth, (stage.clientHeight - 24) / menu.offsetHeight);
          var from = Math.min(1, fit) * 0.78;
          menu.style.transform = 'scale(' + (from + (fit - from) * z * z * (3 - 2 * z)).toFixed(4) + ')';
        }
        players[key](local);
      }
    }

    function select(key) {
      if (staticView()) {
        show(key);
        return;
      }
      var top = window.scrollY + pin.getBoundingClientRect().top;
      var runway = pin.offsetHeight - window.innerHeight;
      // A direct tab selection should not play or download intervening scenes.
      var stop = DECK_STOPS[key];
      var position = stop[0] + (stop[1] - stop[0]) * (key === 'dock' ? 0.5 : 0.9);
      window.scrollTo({ top: top + runway * position, behavior: 'instant' });
      sync();
    }

    items.forEach(function (b, idx) {
      b.addEventListener('click', function () { select(b.getAttribute('data-deck')); });
      b.addEventListener('keydown', function (e) {
        var next = { ArrowRight: idx + 1, ArrowLeft: idx - 1, Home: 0, End: items.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        var tab = items[(next + items.length) % items.length];
        tab.focus({ preventScroll: true });
        select(tab.getAttribute('data-deck'));
      });
    });
    dockTabs.forEach(function (btn) {
      btn.addEventListener('click', function () { setDock(btn.getAttribute('data-dock-pick')); });
    });

    function relayout() {
      pin.classList.toggle('is-pinned', !staticView());
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      sync();
    }
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', relayout, { passive: true });
    if (reduceMotion && reduceMotion.addEventListener) reduceMotion.addEventListener('change', relayout);
    relayout();
    setDock(hw);
  }

  /* Opening film. The playhead follows scrolling in either direction. A compact
     preview covers fast flicks while the original frames load in groups. */
  var FILM_FRAMES = 150;
  var FILM_V = 11;

  // Upright screens (phones, iPads held upright): a camera over the full 16:9 film, so the film opens
  // on the whole iPhone like it does on a Mac, then moves in to the same close-up the vertical cut used.
  // Per frame: the iPhone's outline in the full film (x0, y0, x1; it runs off the bottom), the centre of
  // the close-up (cx), and where each 'port' frame was cut from the full film (ox, ow). Phones load the
  // 'port' frames (cut to what a phone can show); wider upright screens use the full 'wide' frames.
  var FILM_CAM = {"x0":[362,363,365,367,371,375,381,388,396,406,417,428,437,443,448,450,450,448,443,435,426,418,409,401,393,385,378,370,363,357,351,346,342,339,336,335,334,334,335,336,338,342,345,350,355,360,366,372,378,384,390,395,400,405,410,415,419,424,428,433,437,441,445,449,452,454,456,458,459,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460,460],"y0":[369,369,367,366,364,361,358,354,349,344,337,329,320,309,296,284,270,257,242,228,213,198,183,168,152,135,118,100,81,64,49,35,24,15,8,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"x1":[1565,1566,1568,1571,1574,1579,1585,1592,1600,1609,1621,1633,1646,1661,1676,1690,1705,1718,1731,1743,1754,1764,1773,1780,1788,1795,1802,1808,1813,1818,1822,1825,1827,1828,1829,1830,1829,1828,1827,1825,1824,1822,1820,1818,1815,1813,1811,1809,1807,1805,1803,1801,1799,1797,1795,1794,1792,1791,1789,1787,1786,1784,1783,1782,1781,1780,1779,1779,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778,1778],"cx":[961,961,961,961,962,962,963,964,965,966,967,969,971,973,975,977,980,982,985,987,990,993,996,999,1003,1006,1009,1013,1016,1020,1024,1027,1031,1035,1038,1042,1045,1048,1052,1055,1058,1061,1063,1066,1069,1072,1075,1078,1081,1083,1086,1088,1090,1091,1093,1094,1096,1097,1098,1099,1100,1101,1101,1102,1102,1102,1103,1103,1102,1102,1101,1101,1101,1101,1101,1101,1101,1101,1102,1103,1103,1105,1106,1107,1108,1108,1108,1108,1108,1107,1106,1105,1103,1102,1101,1101,1101,1101,1101,1101,1101,1101,1100,1101,1102,1103,1104,1105,1106,1106,1106,1106,1106,1107,1107,1108,1108,1108,1107,1106,1106,1106,1106,1106,1106,1106,1106,1106,1106,1107,1108,1109,1109,1109,1109,1109,1109,1109,1110,1110,1110,1110,1110,1109,1109,1109,1109,1109,1109,1109],"cc":[968.3,970.5,973.3,976.7,980.8,985.6,990.9,996.6,1002.8,1009.1,1015.3,1021.3,1027.1,1032.6,1037.7,1042.4,1046.6,1050.2,1053.1,1055.4,1057.1,1058.2,1058.8,1059.0,1059.0,1059.0,1059.0,1059.0,1059.0,1059.0,1059.0,1059.1,1059.3,1059.6,1060.1,1060.6,1061.3,1062.2,1063.2,1064.4,1065.8,1067.3,1069.0,1070.8,1072.8,1074.8,1076.9,1079.0,1081.1,1083.1,1085.1,1087.0,1088.8,1090.5,1092.1,1093.6,1094.9,1096.1,1097.1,1097.9,1098.7,1099.4,1099.9,1100.4,1100.7,1101.0,1101.2,1101.4,1101.5,1101.6,1101.6,1101.6,1101.7,1101.8,1101.9,1102.1,1102.2,1102.4,1102.5,1102.6,1102.8,1102.9,1103.1,1103.2,1103.3,1103.5,1103.6,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.7,1103.8,1104.0,1104.2,1104.3,1104.5,1104.7,1104.9,1105.1,1105.2,1105.4,1105.6,1105.8,1106.0,1106.2,1106.3,1106.4,1106.4,1106.5,1106.5,1106.5,1106.5,1106.5,1106.6,1106.7,1106.8,1107.0,1107.2,1107.4,1107.6,1107.8,1108.0,1108.2,1108.4,1108.6,1108.8,1108.9,1109.1,1109.3,1109.4,1109.4,1109.4,1109.4,1109.4,1109.4,1109.4,1109.4,1109.4,1109.4,1109.4,1109.4],"ox":[312,314,316,318,322,326,332,338,346,356,368,378,388,394,398,402,410,416,422,428,434,442,448,456,464,472,482,492,502,512,522,534,546,558,568,580,592,604,614,626,636,648,658,668,678,686,696,704,712,720,726,732,738,744,748,752,756,758,760,762,762,764,764,764,764,766,766,766,766,766,766,766,766,766,766,766,766,766,766,766,766,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,768,770,770,770,770,770,770,770,770,770,770,770,770,770,770,770,770,770,770,772,772,772,772,772,772,772,772,772,772,772,774,774,774,774,774,774,774,774,774,774,774,774,774,774,774],"ow":[1302,1300,1300,1302,1302,1302,1302,1302,1302,1302,1302,1300,1292,1286,1284,1280,1274,1268,1262,1254,1246,1234,1222,1206,1190,1174,1154,1134,1114,1094,1072,1050,1028,1004,984,960,938,916,898,876,858,840,822,806,790,776,762,750,738,726,718,710,702,694,688,684,678,676,674,672,672,672,672,672,672,670,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,670,670,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,670,670,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,672,670,670,672,672,672,672,672,672,672,672,672,670,670,672,672,672,672,672,672,672,672,672,672,672,672,672]};
  var FILM_MIN_FIT = 0.6;  // on short screens the iPhone may shrink to this share of the width to fit whole
  var FILM_FIT = 0.92;     // the whole iPhone fills this much of the screen's width at the start
  var FILM_ZOOM_END = 60;  // frame by which the camera has reached the close-up
  var FILM_PORT_MAX = 0.62; // upright screens up to this width/height use the phone-cut frames

  // Fetch several compressed frames per round trip. Keep their WebPs for
  // reverse scrubbing, but decode only the small window around the playhead.
  function filmSequence(kind, repaint) {
    var base = '/assets/v5d/hero-frames/' + kind + '/';
    var group = 15; // .github/scripts/pack_hero.py
    var parts = new Set(), sources = [], preview = [], cache = new Map(), pending = new Set();
    var controller = new AbortController();
    var here = -1, direction = 1, wanted = [], displayed;
    var stopped = false, rapid = false, hasPreview = false;

    function frameURL(i) {
      return base + 'f' + String(i + 1).padStart(3, '0') + '.webp?v=' + FILM_V;
    }
    sources[0] = frameURL(0);

    async function loadPart(n) {
      var small = n === 'preview';
      var start = small ? 0 : n * group;
      if (start < 0 || start >= FILM_FRAMES || parts.has(n)) return;
      parts.add(n);
      var count = small ? FILM_FRAMES : group;
      var name = small ? 'preview' : 'part-' + n;
      try {
        var url = base + name + '.bin?v=1';
        var ready = window.traversalPreview, file;
        if (ready && ready.url === url) {
          window.traversalPreview = null;
          file = await ready.file;
        } else {
          var res = await fetch(url, { signal: controller.signal });
          if (res.ok) file = await res.blob();
        }
        if (!file) throw new Error('Film unavailable');
        var header = new DataView(await file.slice(0, count * 8).arrayBuffer());
        var slices = {}, images = small ? preview : sources;
        for (var j = 0; j < count; j++) {
          var offset = header.getUint32(j * 8, true);
          var length = header.getUint32(j * 8 + 4, true);
          if (!length && (small || start + j === 0)) continue;
          if (!length || offset < count * 8 || offset + length > file.size) throw new Error('Incomplete film');
          if (!slices[offset]) slices[offset] = file.slice(offset, offset + length, 'image/webp');
          images[start + j] = slices[offset];
        }
        if (small) hasPreview = true;
      } catch (e) {
        if (stopped) return;
        if (small) {
          loadPart(0);
          return;
        }
        // The original, individually cacheable images are also a fallback
        // during a deployment or if a proxy blocks a binary download.
        for (var i = start; i < start + count; i++) sources[i] = frameURL(i);
      }
      pump();
    }

    function needed(src) {
      return wanted.some(function (i) {
        return sources[i] === src || (preview[i] === src && (rapid || !cache.has(sources[i])));
      });
    }

    function release(img) {
      if (img.close) img.close();
    }

    async function readImage(src) {
      // Some engines support WebP in <img> but not in createImageBitmap.
      var blob = typeof src !== 'string';
      if (blob && window.createImageBitmap) {
        try { return await createImageBitmap(src); } catch (e) { /* use the same bytes below */ }
      }
      var img = new Image();
      img.src = blob ? URL.createObjectURL(src) : src;
      try {
        await img.decode();
        return img;
      } finally {
        if (blob) URL.revokeObjectURL(img.src);
      }
    }

    async function decode(i, src) {
      pending.add(src);
      try {
        var img = await readImage(src);
        if (stopped || !needed(src)) {
          release(img);
        } else {
          cache.set(src, img);
          repaint();
        }
      } catch (e) {
        if (src === preview[i]) {
          preview[i] = null;
          hasPreview = false;
          repaint();
        } else sources[i] = typeof src === 'string' ? null : frameURL(i);
      } finally {
        pending.delete(src);
        pump();
      }
    }

    function pump() {
      if (stopped) return;
      cache.forEach(function (img, src) {
        if (src === displayed || needed(src)) return;
        cache.delete(src);
        release(img);
      });
      for (var j = 0; j < wanted.length && pending.size < 3; j++) {
        var i = wanted[j], src = sources[i] || preview[i];
        if (rapid && i !== 0) src = preview[i];
        if (src && !cache.has(src) && !pending.has(src)) decode(i, src);
      }
    }

    function seek(f, speed) {
      var index = Math.round(f);
      // Avoid overwhelming the decoder on a flick. Switch back to the
      // originals at a lower speed so a trackpad doesn't toggle every tick.
      var fast = hasPreview && speed > (rapid ? 48 : 76);
      if (here < 0) loadPart('preview');
      if (index !== here) direction = index > here ? 1 : -1;
      if (!fast && f > 0) {
        // Always have both originals for a fractional stop across a boundary.
        var part = Math.floor(index / group);
        loadPart(Math.floor(f / group));
        loadPart(Math.floor(Math.ceil(f) / group));
        if (speed > 0) {
          loadPart(part + direction);
          if (speed > 36 && index > 8) loadPart(part + 2 * direction);
        }
      }
      if (index === here && fast === rapid) return;
      rapid = fast;
      here = index;
      var offsets = rapid ? [0, 1, -1, 2, 3, 4, 5, 6, 7, 8, -2, -3, -4] : [0, 1, -1, 2, 3, 4, -2, 5];
      wanted = offsets.map(function (offset) {
        return index + offset * direction;
      }).filter(function (i) { return i >= 0 && i < FILM_FRAMES; });
      pump();
    }

    function image(i) {
      return cache.get(sources[i]) || cache.get(preview[i]);
    }

    function stop() {
      stopped = true;
      controller.abort();
      cache.forEach(release);
      cache.clear();
    }

    return {
      seek: seek, image: image, stop: stop,
      keep: function (i) { displayed = cache.has(sources[i]) ? sources[i] : preview[i]; }
    };
  }

  function initFilm() {
    // The film's scroll runway is its own track inside the hero band (the moments follow it on the same blue).
    var section = document.getElementById('film-track') || document.getElementById('film');
    var canvas = document.getElementById('film-canvas');
    if (!section || !canvas) return;
    var ctx = canvas.getContext('2d');
    var poster = section.querySelector('.film-poster img');
    var media = section.querySelector('.film-media');

    // If even the first image failed, keep the page readable and drop the
    // extra scroll distance. A change of orientation can load a new source.
    function staticFilm() {
      return media.hidden || staticView();
    }
    function checkPoster() {
      var failed = poster.complete && !poster.naturalWidth;
      if (failed === media.hidden) return;
      media.hidden = failed;
      relayout();
    }

    var sequence, kind = '';
    var width = 0, height = 0, copyTop = 0, copyHeight = 1;
    var upright = false, topF = 0.34, visF = 1, visW = -1;
    var cur = 0, target = 0, raf = 0, last = 0, drawnKey = '';
    // Hidden until the frame for where the page actually is has been drawn in its final place, then
    // faded in. On a refresh it used to show a CSS stand-in first and then jump to the real one.
    var shown = false;
    function reveal() {
      if (shown) return;
      shown = true;
      canvas.classList.add('is-ready');
    }

    var stage = section.querySelector('.film-stage');
    var HOLD = 0.1;   // the last tenth of the scroll holds the final frame before the page moves on

    // Measured against the pinned stage itself, so it matches exactly when the pin lets go, and
    // Safari's toolbar sliding in or out mid-scroll does not make the film jump.
    function progress() {
      var r = section.getBoundingClientRect();
      var runway = section.offsetHeight - (stage ? stage.offsetHeight : (window.innerHeight || 800));
      if (runway <= 0) return 0;
      return clamp01(clamp01(-r.top / runway) / (1 - HOLD));
    }

    function size() {
      // Drawing a 1080p source into a 5K backing store wastes fill rate on
      // Retina displays. Keep extra pixels for the zoomed portrait camera.
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!upright) dpr = Math.min(dpr, 1080 / Math.min(height, MAX_H));
      var w = Math.round(width * dpr), h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
      }
    }

    // Top to bottom on every screen, but never taller than 1000 points: on very big screens it gets
    // a little smaller and sits in the middle, with the blue around it.
    var MAX_H = 1000;

    function camAt(arr, f) {
      var i = Math.max(0, Math.min(FILM_FRAMES - 1, f)), a = Math.floor(i), b = Math.min(a + 1, FILM_FRAMES - 1), t = i - a;
      return arr[a] + (arr[b] - arr[a]) * t;
    }

    function smooth01(x) { x = clamp01(x); return x * x * (3 - 2 * x); }

    // The part of the full 16:9 film (in its own pixels) that fills an upright screen at film frame f.
    function camera(f) {
      var cw = canvas.width, ch = canvas.height, A = cw / Math.max(1, ch);
      var x0 = camAt(FILM_CAM.x0, f), y0 = camAt(FILM_CAM.y0, f), x1 = camAt(FILM_CAM.x1, f), cx = camAt(FILM_CAM.cx, f);
      var tall = 1080 - y0;
      // The whole iPhone fits between the buttons and the bottom of what you can see: on short screens
      // it gets narrower instead of running off the bottom (it used to be cut through its screen, dock
      // hidden). Never narrower than FILM_MIN_FIT of the width; past that it runs off as before.
      var wf = (x1 - x0) / FILM_FIT, gap = visF - topF;
      if (gap > 0.05) wf = Math.min((x1 - x0) / FILM_MIN_FIT, Math.max(wf, tall * A / gap));
      var hf = wf / A;
      // Centred in the space under the headline (the iPhone runs off the film's bottom edge at 1080).
      var room = gap * hf;
      var yf = y0 - topF * hf - Math.max(0, (room - tall) / 2);
      var wc = 1080 * A, t = smooth01(f / FILM_ZOOM_END);
      var w = Math.exp(Math.log(wf) + (Math.log(wc) - Math.log(wf)) * t);
      // cc: the same path, made to move one way only so the film never sways left and right.
      var c = FILM_CAM.cc ? camAt(FILM_CAM.cc, f) : (x0 + x1) / 2 + (cx - (x0 + x1) / 2) * t;
      return { x: c - w / 2, y: yf * (1 - t), s: cw / w };
    }

    // Where frame image i is drawn, given the film's position f.
    function box(i, f) {
      if (upright) {
        var cam = camera(f);
        var ox = kind === 'port' ? FILM_CAM.ox[i] : 0;
        var iw = kind === 'port' ? FILM_CAM.ow[i] : 1920;
        return { x: (ox - cam.x) * cam.s, y: -cam.y * cam.s, w: iw * cam.s, h: 1080 * cam.s };
      }
      var cw = canvas.width, ch = canvas.height, k = cw / Math.max(1, width);
      var aspect = 16 / 9;
      var h = Math.min(ch, MAX_H * k), w = h * aspect;
      // Short, wide screens (an iPhone on its side): the film moves right, out from under the headline.
      if (height < 560 && w < cw) return { x: cw - w, y: (ch - h) / 2, w: w, h: h };
      return { x: (cw - w) / 2, y: (ch - h) / 2, w: w, h: h };
    }

    function paint(img, alpha, i, f) {
      var b = box(i, f);
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, b.x, b.y, b.w, b.h);
      ctx.globalAlpha = 1;
    }

    // Fade the film's edges out (the frames are cut out of their blue, so this erases rather than paints),
    // so there is no hard line where the phone runs off the frame.
    function softenEdges(b) {
      var fy = b.h * 0.07, fx = b.w * 0.04, k = 'rgba(0, 0, 0, ', g;
      ctx.globalCompositeOperation = 'destination-out';
      g = ctx.createLinearGradient(0, b.y, 0, b.y + fy); g.addColorStop(0, k + '1)'); g.addColorStop(1, k + '0)');
      ctx.fillStyle = g; ctx.fillRect(b.x, b.y, b.w, fy);
      g = ctx.createLinearGradient(0, b.y + b.h, 0, b.y + b.h - fy); g.addColorStop(0, k + '1)'); g.addColorStop(1, k + '0)');
      ctx.fillStyle = g; ctx.fillRect(b.x, b.y + b.h - fy, b.w, fy);
      g = ctx.createLinearGradient(b.x, 0, b.x + fx, 0); g.addColorStop(0, k + '1)'); g.addColorStop(1, k + '0)');
      ctx.fillStyle = g; ctx.fillRect(b.x, b.y, fx, b.h);
      g = ctx.createLinearGradient(b.x + b.w, 0, b.x + b.w - fx, 0); g.addColorStop(0, k + '1)'); g.addColorStop(1, k + '0)');
      ctx.fillStyle = g; ctx.fillRect(b.x + b.w - fx, b.y, fx, b.h);
      ctx.globalCompositeOperation = 'source-over';
    }

    // Where the top of the iPhone is on screen (CSS px from the stage's top), so the headline fades as
    // the phone actually rises over it, on every screen shape.
    var phoneTop = 1e9;
    function notePhoneTop(i, f) {
      var y0 = camAt(FILM_CAM.y0, f), px = height / Math.max(1, canvas.height), y;
      if (upright) { var cam = camera(f); y = (y0 - cam.y) * cam.s; }
      else { var b = box(i, f); y = b.y + y0 * b.h / 1080; }
      phoneTop = y * px;
    }

    // Between two frames, the next one is blended over the last by how far along it is, so a slow
    // scroll glides instead of stepping from frame to frame.
    function draw(p, speed) {
      var f = clamp01(p) * (FILM_FRAMES - 1);
      sequence.seek(f, speed);
      if (!f && !sequence.image(0)) return;
      var i = Math.floor(f), j = i + 1;
      while (i >= 0 && !sequence.image(i)) i--;
      while (j < FILM_FRAMES && !sequence.image(j)) j++;
      if (i < 0 && j === FILM_FRAMES) return;
      // Interpolate neighbouring samples, never dissolve across a jump.
      var blend = 0;
      if (i < 0) i = j;
      else if (j < FILM_FRAMES && j - i <= 5) {
        blend = Math.round((f - i) / (j - i) * 24) / 24;
        if (blend === 1) { i = j; blend = 0; }
      } else if (j < FILM_FRAMES && j - f < f - i) i = j;
      var a = sequence.image(i), b = blend && sequence.image(j);
      // The originals replace preview samples even when scrolling stops.
      var key = i + ':' + a.height + ':' + (blend ? j + ':' + b.height + ':' + blend : '');
      if (key === drawnKey) return;
      var fq = i + (j - i) * blend;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      notePhoneTop(i, fq);
      paint(a, 1, i, fq);
      if (blend && a !== b) paint(b, blend, j, fq);
      softenEdges(box(i, fq));
      sequence.keep(i);
      reveal();
      drawnKey = key;
    }

    function pickKind() {
      var w = width, h = height;
      // In narrow landscape windows the centred sheet would cover the
      // headline. Use the same below-the-buttons framing as in portrait.
      upright = h > w || w < 960;
      // The headline's bottom, as a share of the screen, so the iPhone starts just under it.
      if (copyEl && stage) {
        // Layout positions, not the screen rect: the headline is faded and lifted while the film plays.
        var sh = stage.offsetHeight || 1;
        // Capped at 0.9 (was 0.5): on short upright screens (a phone browser with its toolbars) the
        // headline and both buttons take more than half the height, and the phone used to start on top
        // of the buttons. Now it always starts under them and rises over them only once you scroll.
        topF = Math.max(0.12, Math.min(0.9, (copyTop + copyHeight + 18) / sh));
        // How much of the stage you can actually see (the stage is 100lvh; with a browser toolbar up the
        // bottom of it is hidden). Measured once per width, so the toolbar sliding away mid-scroll does
        // not resize the phone.
        if (visW !== w) { visW = w; visF = Math.max(0.3, Math.min(1, (window.innerHeight || sh) / sh)); }
      }
      var k = (upright && w / Math.max(1, h) <= FILM_PORT_MAX) ? 'port' : 'wide';
      drawnKey = '';
      if (k !== kind) {
        if (sequence) sequence.stop();
        kind = k;
        sequence = filmSequence(k, schedule);
      }
    }

    // Decodes and scroll events can finish in bursts. Present at most once
    // per refresh and stop scheduling frames as soon as the playhead rests.
    function schedule() {
      if (!raf) raf = requestAnimationFrame(tick);
    }

    // A light, frame-rate independent glide (same feel at 60 and 120 Hz). Short enough that the
    // film is always where the page is, so nothing is still moving when the pin lets go.
    function tick(now) {
      raf = 0;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      var diff = target - cur, previous = cur;
      if (!shown || Math.abs(diff) > 0.3 || Math.abs(diff) < 0.0004) cur = target;
      else cur += diff * (1 - Math.exp(-dt / 0.045));
      var speed = cur === target || dt <= 0 ? 0 : Math.abs(cur - previous) * (FILM_FRAMES - 1) / dt;
      draw(cur, speed);
      fadeCopy(cur);
      if (cur !== target) raf = window.requestAnimationFrame(tick); else last = 0;
    }

    // The film is drawn in front of the headline: the iPhone rises over the words, and only then do the
    // headline and buttons fade out and lift away. (Reduced motion: no film to play, the words stay on top.)
    var copyEl = document.getElementById('film-copy-block');
    var copyParts = copyEl ? [copyEl.querySelector('.film-title'), copyEl.querySelector('.film-sub'), copyEl.querySelector('.get-stack')] : [];
    function fadeCopy(p) {
      if (!copyEl) return;
      // 0 while the phone is under the words, 1 once its top edge has passed the top of the headline.
      var over = (copyTop + copyHeight - phoneTop) / copyHeight;
      // A wide screen can place the phone beside the text at rest. Only
      // start fading the text after the visitor starts scrolling.
      var overlapFade = smooth01((over - 0.35) / 0.65) * smooth01(p / 0.1);
      var o = staticFilm() || !shown ? 1 : 1 - Math.max(overlapFade, smooth01((p - 0.3) / 0.08));
      // Upright screens open with the phone below the words, so it rises over all of them. Wide screens
      // open with the phone beside them, so the buttons stay on top there (never cut at rest), and on
      // short wide screens the headline does too.
      var shortWide = !upright && height < 560;
      var foreground = staticFilm() || shortWide || (!upright && p < 0.02);
      var z = [foreground ? 3 : 1, foreground ? 3 : 1, !upright || foreground ? 3 : 1];
      for (var k = 0; k < copyParts.length; k++) {
        var el = copyParts[k];
        if (!el) continue;
        el.style.zIndex = String(z[k]);
        el.style.opacity = o.toFixed(3);
        el.style.transform = o < 1 ? 'translateY(' + (-28 * (1 - o)).toFixed(1) + 'px)' : '';
      }
      copyEl.style.visibility = o < 0.01 ? 'hidden' : '';
    }

    function sync() {
      if (staticFilm()) return;
      target = progress();
      if (target !== cur) schedule();
    }

    function relayout() {
      var still = staticFilm();
      root.classList.toggle('motion', !still);
      // Wait for CSS before choosing a cut. An unstyled canvas reports
      // 300 × 150 even on a phone. ResizeObserver handles the first layout.
      if (!still && getComputedStyle(stage).position !== 'sticky') return;
      // A mobile toolbar can resize the viewport without resizing our
      // 100lvh stage. Don't reset the playhead during that scroll.
      var w = canvas.clientWidth, h = canvas.clientHeight;
      var top = copyEl.offsetTop, ch = Math.max(1, copyEl.offsetHeight);
      if (!still && sequence && width === w && height === h && copyTop === top && copyHeight === ch) {
        sync();
        return;
      }
      if (raf) cancelAnimationFrame(raf);
      raf = last = 0;
      width = w; height = h;
      copyTop = top; copyHeight = ch;
      cur = target = still ? 0 : progress();
      if (still) {
        if (sequence) sequence.stop();
        sequence = null;
        kind = '';
        fadeCopy(0);
      } else {
        pickKind();
        size();
        schedule();
      }
    }

    media.hidden = poster.complete && !poster.naturalWidth;
    poster.addEventListener('error', checkPoster);
    poster.addEventListener('load', checkPoster);
    if ('ResizeObserver' in window) {
      var layout = new ResizeObserver(relayout);
      layout.observe(stage);
      layout.observe(copyEl);
    }
    relayout();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', relayout, { passive: true });
    if (reduceMotion && typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', relayout);
    }
  }


  /* ---------- Engine demos ---------- */

  // 60 vs 120 frames a second: the same pointer crossing two lanes; the top one only moves on 1/60 s
  // steps, the bottom one on 1/120 s steps (what a 120 Hz screen shows).
  function initFpsDemo() {
    var canvases = Array.prototype.slice.call(document.querySelectorAll('.fps-canvas'));
    if (!canvases.length) return;
    var note = document.getElementById('fps-note');
    var toggle = document.querySelector('.fps-playback');
    var paused = reduceMotion && reduceMotion.matches;
    var visible = false, raf = 0, last = 0, simT = 0.35;
    // On a 120 Hz screen this runs at real speed. On a 60 Hz screen it plays at half speed, so every
    // one of the 120 frames still gets its own refresh: 30 updates a second against 60.
    var rate = 0.5, frames = 0, measureStart = 0, measured = false, locked = true;
    var SPEED = 1.25;                                  // lane widths per second of motion

    function pointer(ctx, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(4.2, 13); ctx.lineTo(7.2, 19.6); ctx.lineTo(10, 18.4);
      ctx.lineTo(7.1, 12); ctx.lineTo(12.4, 12); ctx.closePath();
      ctx.fillStyle = '#0e0f12'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
      ctx.fill(); ctx.stroke(); ctx.restore();
    }

    function frame(now) {
      raf = 0;
      if (!visible) { last = 0; return; }
      if (!measured && !paused) {
        if (!measureStart) measureStart = now;
        frames++;
        if (now - measureStart > 700) {
          measured = true;
          var hz = frames * 1000 / (now - measureStart);
          rate = hz >= 100 ? 1 : 0.5;
          // On a 60 or 120 Hz screen, step exactly one 120 fps frame per refresh, so timer jitter
          // never makes the smooth lane skip or repeat a frame.
          locked = (hz > 55 && hz < 65) || (hz > 110 && hz < 130);
          if (note) note.hidden = rate === 1;
        }
      }
      if (locked && !paused) simT += 1 / 120;
      else if (last && !paused) simT += Math.min(now - last, 50) / 1000 * rate;
      last = now;
      var d = Math.min(window.devicePixelRatio || 1, 2);
      canvases.forEach(function (c) {
        var w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        var ctx = c.getContext('2d');
        var fps = Number(c.getAttribute('data-fps')) || 60;
        var q = Math.floor(simT * fps + 1e-6) / fps;   // epsilon: summed 1/120 steps must not land a hair short
        var travel = w + 40 * d;
        var x = ((q * SPEED * w) % travel) - 20 * d;
        ctx.clearRect(0, 0, w, h);
        pointer(ctx, x, h / 2 - 12 * d, d * 1.3);
      });
      if (!paused) raf = requestAnimationFrame(frame);
    }

    function setPaused(value) {
      paused = value;
      toggle.textContent = paused ? 'Play comparison' : 'Pause comparison';
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }
    setPaused(paused);
    toggle.addEventListener('click', function () { setPaused(!paused); });
    if (reduceMotion && reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', function () { setPaused(reduceMotion.matches); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      }, { threshold: 0 }).observe(canvases[0].closest('.step-panel') || canvases[0]);
    } else {
      visible = true; raf = requestAnimationFrame(frame);
    }
  }

  // Shared vs full colour: the same small, coloured text drawn once, then (left) its colour averaged
  // over each 2 x 2 block of pixels the way a 4:2:0 stream carries it, and (right) left as it is.
  function initChromaDemo() {
    var canvases = Array.prototype.slice.call(document.querySelectorAll('.chroma-canvas'));
    if (!canvases.length) return;
    // A tiny crop of coloured text, blown up so single pixels are visible.
    var W = 66, H = 36, ZOOM = 10;
    var src = document.createElement('canvas'); src.width = W; src.height = H;
    var g = src.getContext('2d');
    g.fillStyle = '#16171d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0a5fd6'; g.fillRect(0, 18, W, 16);
    var base = g.getImageData(0, 0, W, H);
    // Crisp 1-pixel text: draw into a mask, then hard-threshold it (no grey antialiasing).
    function text(str, x, y, color, font) {
      var m = document.createElement('canvas'); m.width = W; m.height = H;
      var mg = m.getContext('2d');
      mg.font = font; mg.textBaseline = 'top'; mg.fillStyle = '#fff'; mg.fillText(str, x, y);
      var md = mg.getImageData(0, 0, W, H).data;
      var c = [parseInt(color.substr(1, 2), 16), parseInt(color.substr(3, 2), 16), parseInt(color.substr(5, 2), 16)];
      for (var i = 0; i < W * H; i++) if (md[i * 4 + 3] > 80) { base.data[i * 4] = c[0]; base.data[i * 4 + 1] = c[1]; base.data[i * 4 + 2] = c[2]; }
    }
    var F = '400 11px Menlo, "SF Mono", monospace';
    text('if', 4, 4, '#ff5fa2', F);
    text('err', 23, 4, '#ff453a', F);
    text('42', 50, 4, '#32d74b', F);
    text('Over', 4, 22, '#ffd60a', F);
    text('-9', 43, 22, '#ff453a', F);

    // 4:2:0: one colour per 2x2 block, then the decoder smooths it back up (bilinear), as real players do.
    function shared(img) {
      var d = img.data, out = new Uint8ClampedArray(d.length);
      var Y = new Float32Array(W * H), Cb = new Float32Array(W * H), Cr = new Float32Array(W * H);
      for (var i = 0; i < W * H; i++) {
        var r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
        Y[i] = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
        Cb[i] = (b - Y[i]) / 1.8556; Cr[i] = (r - Y[i]) / 1.5748;
      }
      var hw = W / 2, hh = H / 2, cb2 = new Float32Array(hw * hh), cr2 = new Float32Array(hw * hh);
      for (var y = 0; y < hh; y++) for (var x = 0; x < hw; x++) {
        var k = [(2 * y) * W + 2 * x, (2 * y) * W + 2 * x + 1, (2 * y + 1) * W + 2 * x, (2 * y + 1) * W + 2 * x + 1];
        cb2[y * hw + x] = (Cb[k[0]] + Cb[k[1]] + Cb[k[2]] + Cb[k[3]]) / 4;
        cr2[y * hw + x] = (Cr[k[0]] + Cr[k[1]] + Cr[k[2]] + Cr[k[3]]) / 4;
      }
      function samp(arr, fx, fy) {
        fx = Math.max(0, Math.min(hw - 1, fx)); fy = Math.max(0, Math.min(hh - 1, fy));
        var x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(hw - 1, x0 + 1), y1 = Math.min(hh - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
        return (arr[y0 * hw + x0] * (1 - tx) + arr[y0 * hw + x1] * tx) * (1 - ty) + (arr[y1 * hw + x0] * (1 - tx) + arr[y1 * hw + x1] * tx) * ty;
      }
      for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
        var j = py * W + px, fx = (px - 0.5) / 2, fy = (py - 0.5) / 2;
        var cb = samp(cb2, fx, fy), cr = samp(cr2, fx, fy), yy = Y[j];
        var rr = yy + 1.5748 * cr, bb = yy + 1.8556 * cb, g2 = (yy - 0.2126 * rr - 0.0722 * bb) / 0.7152;
        out[j * 4] = rr; out[j * 4 + 1] = g2; out[j * 4 + 2] = bb; out[j * 4 + 3] = 255;
      }
      return new ImageData(out, W, H);
    }

    var sharedImg = shared(base);
    canvases.forEach(function (c) {
      c.width = W * ZOOM; c.height = H * ZOOM;
      var tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
      tmp.getContext('2d').putImageData(c.getAttribute('data-chroma') === '420' ? sharedImg : base, 0, 0);
      var ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, W * ZOOM, H * ZOOM);
    });

    // Drag divider: shared colour on the left, full colour on the right.
    var cmp = document.querySelector('.cmp'), range = cmp && cmp.querySelector('.cmp-range');
    if (!cmp || !range) return;
    var touched = false;
    function setPos(v) { cmp.style.setProperty('--pos', v + '%'); }
    range.addEventListener('input', function () { touched = true; setPos(range.value); });
    if ((reduceMotion && reduceMotion.matches) || !('IntersectionObserver' in window)) return;
    // One gentle sweep the first time it comes into view, so people see it moves.
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      var t0 = 0, keys = [50, 82, 18, 50], seg = 900;
      function step(t) {
        if (touched) return;
        if (!t0) t0 = t;
        var e = (t - t0) / seg, i = Math.floor(e);
        if (i >= keys.length - 1) { setPos(50); range.value = 50; return; }
        var f = e - i, k = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        var v = keys[i] + (keys[i + 1] - keys[i]) * k;
        setPos(v); range.value = Math.round(v);
        requestAnimationFrame(step);
      }
      setTimeout(function () { requestAnimationFrame(step); }, 400);
    }, { threshold: 0.6 });
    io.observe(cmp);
  }

  // One clipboard, always in sync: copy something on either side and both clipboards show it at once.
  function initClipDemo() {
    var panel = document.querySelector('.feat-clip');
    if (!panel) return;
    var boards = Array.prototype.slice.call(panel.querySelectorAll('.sync-board'));
    var items = Array.prototype.slice.call(panel.querySelectorAll('.sync-item'));
    var mid = panel.querySelector('.sync-mid'), state = panel.querySelector('.sync-state');
    var CONTENT = [
      { html: '12 Rua Augusta, Lisbon', label: 'an address' },
      { html: '<span class="sync-photo" role="img" aria-label="Photo"></span>', label: 'a photo' },
      { html: 'usetraversal<wbr>.app', label: 'a link' },
      { html: '<code>git push origin main</code>', label: 'some code' }
    ];
    var timer = 0;

    function show(i, from) {
      clearTimeout(timer);
      var still = reduceMotion && reduceMotion.matches;
      items.forEach(function (b) {
        var on = Number(b.getAttribute('data-item')) === i;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      boards.forEach(function (bd) {
        var src = bd.getAttribute('data-side') === from;
        var put = function () {
          bd.innerHTML = CONTENT[i].html;
          if (!still) { bd.classList.remove('is-new'); void bd.offsetWidth; bd.classList.add('is-new'); }
        };
        if (src || still) put(); else timer = setTimeout(put, 220);
      });
      if (!still && mid) { mid.classList.remove('is-pulse'); void mid.offsetWidth; mid.classList.add('is-pulse'); }
      if (state) state.textContent = 'In sync';
    }

    items.forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-item'));
        show(i, i < 2 ? 'phone' : 'mac');
      });
    });

    show(0, 'phone');
  }


  syncDeviceMode();
  initActiveNav();
  if (!document.createElement('canvas').getContext('2d')) {
    root.classList.remove('motion');
    return;
  }
  root.classList.add('has-demos');
  initFilm();
  initDeck();
  initFpsDemo();
  initChromaDemo();
  initClipDemo();
})();
