(() => {
  'use strict';

  const docEl = document.documentElement;
  const dustCanvas = document.getElementById('projector-dust');
  const track = document.getElementById('top');
  const videoWrap = document.getElementById('stage-video-wrap');
  const stageVideo = document.getElementById('stage-video');
  const reelFill = document.getElementById('stage-reel-fill');
  const beats = Array.from(document.querySelectorAll('.trailer-beat'));
  const ticks = Array.from(document.querySelectorAll('.reel-tick'));
  const revealNodes = Array.from(document.querySelectorAll('.reveal-scene'));

  let dustController = null;
  if (dustCanvas && window.TraversalDust && typeof window.TraversalDust.mount === 'function') {
    dustController = window.TraversalDust.mount(dustCanvas, {
      density: 0.9,
      speed: 0.7,
      focusX: 0.5,
      focusY: 0.5
    });
  }

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafPending = false;
  let lastScrollY = window.scrollY || 0;
  let dustDecayTimer = 0;
  let sceneObserver = null;

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function smoothRamp(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  const beatSchedule = [
    { inStart: 0.0, inEnd: 0.0, outStart: 0.14, outEnd: 0.21, isHero: true },
    { inStart: 0.21, inEnd: 0.26, outStart: 0.36, outEnd: 0.41, isHero: false },
    { inStart: 0.41, inEnd: 0.46, outStart: 0.56, outEnd: 0.61, isHero: false },
    { inStart: 0.61, inEnd: 0.66, outStart: 0.76, outEnd: 0.81, isHero: false },
    { inStart: 0.81, inEnd: 0.86, outStart: 1.01, outEnd: 1.05, isHero: false }
  ];

  function computeBeatState(index, p) {
    const cfg = beatSchedule[index];
    if (!cfg) return { opacity: 0, y: 0 };

    if (cfg.isHero) {
      if (p <= cfg.outStart) {
        return { opacity: 1, y: 0 };
      }
      if (p >= cfg.outEnd) {
        return { opacity: 0, y: -20 };
      }
      const outProgress = smoothRamp(cfg.outStart, cfg.outEnd, p);
      return {
        opacity: 1 - outProgress,
        y: -20 * outProgress
      };
    }

    if (p <= cfg.inStart) {
      return { opacity: 0, y: 24 };
    }
    if (p < cfg.inEnd) {
      const inProgress = smoothRamp(cfg.inStart, cfg.inEnd, p);
      return {
        opacity: inProgress,
        y: 24 * (1 - inProgress)
      };
    }
    if (p <= cfg.outStart) {
      return { opacity: 1, y: 0 };
    }
    if (p < cfg.outEnd) {
      const outProgress = smoothRamp(cfg.outStart, cfg.outEnd, p);
      return {
        opacity: 1 - outProgress,
        y: -18 * outProgress
      };
    }
    return { opacity: 0, y: -18 };
  }

  function updateTrailerFrame() {
    rafPending = false;
    if (reduceMotionQuery.matches || !track) return;

    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const p = clamp01(-rect.top / scrollable);

    for (let i = 0; i < beats.length; i++) {
      const el = beats[i];
      const state = computeBeatState(i, p);
      const visible = state.opacity > 0.005;
      el.style.opacity = state.opacity.toFixed(3);
      el.style.visibility = visible ? 'visible' : 'hidden';
      el.style.transform = 'translate3d(0, ' + state.y.toFixed(1) + 'px, 0)';
      el.style.pointerEvents = state.opacity > 0.45 ? 'auto' : 'none';
    }

    if (videoWrap) {
      const camScale = 1 + Math.sin(p * Math.PI) * 0.055;
      const camY = -p * 14;
      videoWrap.style.transform =
        'translate3d(0, ' + camY.toFixed(1) + 'px, 0) scale(' + camScale.toFixed(4) + ')';
    }

    if (reelFill) {
      const scaleVal = 0.04 + p * 0.96;
      reelFill.style.transform = 'scaleX(' + scaleVal.toFixed(4) + ')';
    }

    const activeTick = p < 0.21 ? 0 : p < 0.41 ? 1 : p < 0.61 ? 2 : p < 0.81 ? 3 : 4;
    for (let i = 0; i < ticks.length; i++) {
      ticks[i].classList.toggle('is-lit', i <= activeTick);
    }
  }

  function onScroll() {
    if (reduceMotionQuery.matches) return;

    const currentY = window.scrollY || 0;
    const delta = Math.abs(currentY - lastScrollY);
    lastScrollY = currentY;

    if (dustController && delta > 4) {
      const boost = Math.min(1.65, 0.7 + delta * 0.012);
      dustController.setSpeed(boost);
      window.clearTimeout(dustDecayTimer);
      dustDecayTimer = window.setTimeout(() => {
        if (dustController) dustController.setSpeed(0.7);
      }, 180);
    }

    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(updateTrailerFrame);
    }
  }

  function setupSceneReveals() {
    if (sceneObserver) {
      sceneObserver.disconnect();
      sceneObserver = null;
    }

    if (reduceMotionQuery.matches || !('IntersectionObserver' in window)) {
      for (let i = 0; i < revealNodes.length; i++) {
        revealNodes[i].classList.add('is-visible');
      }
      return;
    }

    sceneObserver = new IntersectionObserver(
      entries => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            sceneObserver.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -6% 0px'
      }
    );

    for (let i = 0; i < revealNodes.length; i++) {
      const node = revealNodes[i];
      const box = node.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.92) {
        node.classList.add('is-visible');
      } else {
        sceneObserver.observe(node);
      }
    }
  }

  function applyMotionPreference() {
    if (reduceMotionQuery.matches) {
      docEl.classList.remove('js-cinema');

      for (let i = 0; i < beats.length; i++) {
        const el = beats[i];
        el.style.opacity = '';
        el.style.visibility = '';
        el.style.transform = '';
        el.style.pointerEvents = '';
      }

      if (videoWrap) {
        videoWrap.style.transform = '';
      }

      for (let i = 0; i < revealNodes.length; i++) {
        revealNodes[i].classList.add('is-visible');
      }

      if (stageVideo && typeof stageVideo.pause === 'function') {
        stageVideo.pause();
      }
    } else {
      docEl.classList.add('js-cinema');
      if (stageVideo && typeof stageVideo.play === 'function') {
        const playPromise = stageVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
      setupSceneReveals();
      updateTrailerFrame();
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    if (!reduceMotionQuery.matches && !rafPending) {
      rafPending = true;
      window.requestAnimationFrame(updateTrailerFrame);
    }
  });

  if (typeof reduceMotionQuery.addEventListener === 'function') {
    reduceMotionQuery.addEventListener('change', applyMotionPreference);
  }

  applyMotionPreference();
})();
