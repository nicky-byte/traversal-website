(() => {
  'use strict';

  const docEl = document.documentElement;
  const bar = document.getElementById('bar');
  const stageTrack = document.getElementById('stage-track');
  const stagePin = document.getElementById('stage-pin');
  const dustCanvas = document.getElementById('dust');
  const frameHome = document.getElementById('frame-home');
  const frameFull = document.getElementById('frame-full');
  const frameVideo = document.getElementById('frame-video');
  const tapPulse = document.getElementById('tap-pulse');
  const chapters = Array.from(document.querySelectorAll('#chapters .chapter'));
  const riseItems = Array.from(document.querySelectorAll('.rise-item'));
  const reveals = Array.from(document.querySelectorAll('.reveal'));

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = reduceMotionQuery.matches;
  let rafPending = false;
  let videoPlaying = false;

  function clamp(min, val, max) {
    return Math.min(max, Math.max(min, val));
  }

  function smoothstep(edge0, edge1, x) {
    if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
    const t = clamp(0, (x - edge0) / (edge1 - edge0), 1);
    return t * t * (3 - 2 * t);
  }

  /* Mount floating dust strictly in the hero/stage around the phone */
  if (dustCanvas && window.TraversalDust && typeof window.TraversalDust.mount === 'function') {
    window.TraversalDust.mount(dustCanvas, {
      density: 0.55,
      speed: 0.5,
      focusX: 0.5,
      focusY: 0.65
    });
  }

  function setVideoActive(shouldPlay) {
    if (!frameVideo) return;
    if (shouldPlay && !reduceMotion) {
      if (!videoPlaying) {
        videoPlaying = true;
        const p = frameVideo.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            videoPlaying = false;
          });
        }
      }
    } else if (videoPlaying || !frameVideo.paused) {
      videoPlaying = false;
      frameVideo.pause();
    }
  }

  function applyChapterState(el, alpha, offsetY) {
    if (!el) return;
    if (alpha <= 0.002) {
      el.style.opacity = '0';
      el.style.visibility = 'hidden';
      el.style.setProperty('--ch-y', offsetY.toFixed(1) + 'px');
    } else {
      el.style.visibility = 'visible';
      el.style.opacity = alpha.toFixed(3);
      el.style.setProperty('--ch-y', offsetY.toFixed(1) + 'px');
    }
  }

  function computeChapterEnvelope(p, inStart, inEnd, outStart, outEnd, holdToEnd) {
    if (p <= inStart) return { alpha: 0, y: 14 };
    if (p < inEnd) {
      const t = smoothstep(inStart, inEnd, p);
      return { alpha: t, y: (1 - t) * 14 };
    }
    if (holdToEnd || p <= outStart) {
      return { alpha: 1, y: 0 };
    }
    if (p < outEnd) {
      const t = smoothstep(outStart, outEnd, p);
      return { alpha: 1 - t, y: -12 * t };
    }
    return { alpha: 0, y: -12 };
  }

  function syncBar() {
    if (!bar) return;
    bar.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  function syncStage() {
    if (!stageTrack || !stagePin || reduceMotion) return;

    const vh = Math.max(1, window.innerHeight || docEl.clientHeight || 1);
    const trackRect = stageTrack.getBoundingClientRect();
    const heroSpan = Math.max(1, stageTrack.offsetTop);

    /* Pre-pin glide: hero scrolls away while single phone glides into pinned position */
    const pre = clamp(0, 1 - trackRect.top / heroSpan, 1);
    const preEase = smoothstep(0, 1, pre);

    stagePin.style.setProperty('--pre', pre.toFixed(4));
    stagePin.style.setProperty('--pre-ease', preEase.toFixed(4));

    const isDesktop = window.innerWidth >= 960;
    if (isDesktop) {
      stagePin.style.setProperty('--dust-x', (50 + preEase * 23).toFixed(2) + '%');
      stagePin.style.setProperty('--dust-y', (42 + pre * 12).toFixed(2) + '%');
    } else {
      stagePin.style.setProperty('--dust-y', (36 + pre * 38).toFixed(2) + '%');
    }

    /* Pinned scroll progress p in [0, 1] */
    const pinDistance = Math.max(1, trackRect.height - vh);
    const p = trackRect.top > 0 ? 0 : clamp(0, -trackRect.top / pinDistance, 1);

    /*
     * 3 Narrative Chapters with strict dead-zones so chapter N hits 0
     * before chapter N+1 begins fading in (zero text overlap at all times):
     *   Chapter 1: 0.005 -> 0.075 in, hold 0.075..0.230, out 0.230 -> 0.290
     *   Chapter 2: 0.330 -> 0.410 in, hold 0.410..0.570, out 0.570 -> 0.630
     *   Chapter 3: 0.670 -> 0.750 in, hold 0.750..1.000
     */
    if (trackRect.top > 2) {
      applyChapterState(chapters[0], 0, 14);
      applyChapterState(chapters[1], 0, 14);
      applyChapterState(chapters[2], 0, 14);
    } else {
      const c0 = computeChapterEnvelope(p, 0.005, 0.075, 0.23, 0.29, false);
      const c1 = computeChapterEnvelope(p, 0.33, 0.41, 0.57, 0.63, false);
      const c2 = computeChapterEnvelope(p, 0.67, 0.75, 1.0, 1.0, true);
      applyChapterState(chapters[0], c0.alpha, c0.y);
      applyChapterState(chapters[1], c1.alpha, c1.y);
      applyChapterState(chapters[2], c2.alpha, c2.y);
    }

    /*
     * Screen transitions inside the pinned phone:
     *   - Chapter 1: home.webp crisp at 100%
     *   - 0.29 -> 0.41 (tight 0.12 span): scale-morph home.webp (1 -> 1.16) into full.webp (0.9 -> 1)
     *   - 0.63 -> 0.71: reveal live looping mac.mp4 video
     */
    const morph = smoothstep(0.29, 0.41, p);
    const vidAlpha = smoothstep(0.63, 0.71, p);

    if (frameHome) {
      const homeScale = 1 + 0.16 * morph;
      const homeOpacity = 1 - morph;
      frameHome.style.opacity = homeOpacity.toFixed(3);
      frameHome.style.transform = 'scale(' + homeScale.toFixed(4) + ')';
    }

    if (frameFull) {
      const fullScale = 0.9 + 0.1 * morph;
      frameFull.style.opacity = morph.toFixed(3);
      frameFull.style.transform = 'scale(' + fullScale.toFixed(4) + ')';
    }

    if (frameVideo) {
      frameVideo.style.opacity = vidAlpha.toFixed(3);
    }

    if (tapPulse) {
      if (p > 0.275 && p < 0.355) {
        const t = (p - 0.275) / 0.08;
        const pulseAlpha = Math.sin(t * Math.PI) * 0.72;
        const pulseScale = 0.65 + 0.7 * t;
        tapPulse.style.opacity = pulseAlpha.toFixed(3);
        tapPulse.style.transform = 'scale(' + pulseScale.toFixed(3) + ')';
      } else {
        tapPulse.style.opacity = '0';
      }
    }

    const stageVisible = trackRect.bottom > 0 && trackRect.top < vh;
    setVideoActive(stageVisible && p > 0.54);
  }

  function syncRises() {
    if (reduceMotion || riseItems.length === 0) return;
    const vh = Math.max(1, window.innerHeight || docEl.clientHeight || 1);

    for (let i = 0; i < riseItems.length; i++) {
      const item = riseItems[i];
      const rect = item.getBoundingClientRect();
      const raw = (vh * 1.02 - rect.top) / (vh * 0.64);
      const t = smoothstep(0, 1, raw);
      const y = (1 - t) * 42;
      const alpha = 0.25 + 0.75 * t;
      item.style.setProperty('--rise', y.toFixed(1) + 'px');
      item.style.setProperty('--rise-alpha', alpha.toFixed(3));
    }
  }

  function resetMotionStyles() {
    if (stagePin) {
      stagePin.style.removeProperty('--pre');
      stagePin.style.removeProperty('--pre-ease');
      stagePin.style.removeProperty('--dust-x');
      stagePin.style.removeProperty('--dust-y');
    }
    if (frameHome) {
      frameHome.style.opacity = '';
      frameHome.style.transform = '';
    }
    if (frameFull) {
      frameFull.style.opacity = '';
      frameFull.style.transform = '';
    }
    if (frameVideo) {
      frameVideo.style.opacity = '';
    }
    if (tapPulse) {
      tapPulse.style.opacity = '0';
    }
    for (const ch of chapters) {
      ch.style.opacity = '';
      ch.style.visibility = '';
      ch.style.removeProperty('--ch-y');
    }
    for (const item of riseItems) {
      item.style.removeProperty('--rise');
      item.style.removeProperty('--rise-alpha');
    }
  }

  function updateAll() {
    rafPending = false;
    syncBar();
    if (!reduceMotion) {
      syncStage();
      syncRises();
    }
  }

  function requestTick() {
    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(updateAll);
    }
  }

  /* Reveal observer for typographic & editorial sections */
  if ('IntersectionObserver' in window && reveals.length > 0) {
    const revealObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    for (const el of reveals) {
      revealObserver.observe(el);
    }
  } else {
    for (const el of reveals) {
      el.classList.add('is-visible');
    }
  }

  function handleMotionPreferenceChange(e) {
    reduceMotion = e.matches;
    if (reduceMotion) {
      docEl.classList.remove('motion');
      setVideoActive(false);
      resetMotionStyles();
    } else {
      docEl.classList.add('motion');
      requestTick();
    }
  }

  reduceMotionQuery.addEventListener('change', handleMotionPreferenceChange);
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick, { passive: true });

  if (reduceMotion) {
    docEl.classList.remove('motion');
    setVideoActive(false);
    syncBar();
  } else {
    updateAll();
  }
})();
