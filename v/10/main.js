(() => {
  'use strict';

  const canvas = document.getElementById('dust-canvas');
  const video = document.getElementById('hero-video');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopQuery = window.matchMedia('(min-width: 900px)');

  let dustInstance = null;

  function mountDust() {
    if (!canvas || !window.TraversalDust) return;
    if (dustInstance) dustInstance.destroy();
    dustInstance = window.TraversalDust.mount(canvas, {
      density: 0.45,
      speed: 0.45,
      focusX: desktopQuery.matches ? 0.68 : 0.5,
      focusY: desktopQuery.matches ? 0.5 : 0.46
    });
  }

  function syncMotionPreference() {
    if (!video) return;
    if (reduceMotion.matches) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  }

  mountDust();
  syncMotionPreference();

  desktopQuery.addEventListener('change', mountDust);
  reduceMotion.addEventListener('change', syncMotionPreference);
})();
