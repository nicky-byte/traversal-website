(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const kineticRows = Array.from(document.querySelectorAll('[data-kinetic]'));
  const heroVideo = document.querySelector('.hero-phone-video');

  let rafPending = false;

  function syncVideoMotion() {
    if (!heroVideo) return;
    if (motionQuery.matches) {
      heroVideo.pause();
    } else {
      const playAttempt = heroVideo.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {});
      }
    }
  }

  function updateKineticShift() {
    rafPending = false;

    if (motionQuery.matches) {
      for (const row of kineticRows) {
        row.style.transform = '';
      }
      return;
    }

    const viewportH = window.innerHeight || 1;
    const maxShift = window.innerWidth < 768 ? 6 : 18;

    for (const row of kineticRows) {
      const rect = row.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > viewportH + 120) continue;

      const center = rect.top + rect.height * 0.5;
      const normalized = Math.max(-1, Math.min(1, (center - viewportH * 0.5) / (viewportH * 0.55)));
      const direction = Number(row.getAttribute('data-kinetic')) || 1;
      const shift = Math.round(normalized * maxShift * direction * 10) / 10;
      row.style.transform = 'translate3d(' + shift + 'px, 0, 0)';
    }
  }

  function requestKineticUpdate() {
    if (motionQuery.matches || rafPending || kineticRows.length === 0) return;
    rafPending = true;
    window.requestAnimationFrame(updateKineticShift);
  }

  syncVideoMotion();
  updateKineticShift();

  window.addEventListener('scroll', requestKineticUpdate, { passive: true });
  window.addEventListener('resize', requestKineticUpdate, { passive: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      syncVideoMotion();
      updateKineticShift();
    });
  }
})();
