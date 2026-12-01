(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const heroSection = document.querySelector('.hero');
  const heroBezel = document.querySelector('.hero-phone-bezel');
  const heroVideo = document.querySelector('.hero-phone-video');
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const answerLines = Array.from(document.querySelectorAll('[data-slide-a]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const navTargets = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      return { link, section: document.getElementById(id) };
    })
    .filter((entry) => Boolean(entry.section));

  let rafPending = false;
  let observer = null;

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

  const ctaSection = document.getElementById('cta');

  function updateNavSpy() {
    if (navTargets.length === 0) return;
    const viewportH = window.innerHeight || 844;
    const probeY = 120;
    let activeLink = null;
    const inFinale =
      (ctaSection && ctaSection.getBoundingClientRect().top <= viewportH * 0.58) ||
      viewportH + window.scrollY >= root.scrollHeight - 24;

    if (!inFinale) {
      for (const entry of navTargets) {
        const rect = entry.section.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          activeLink = entry.link;
          break;
        }
      }
    }
    for (const entry of navTargets) {
      entry.link.classList.toggle('is-active', entry.link === activeLink);
    }
  }

  function setupReveals() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    if (motionQuery.matches) {
      root.classList.remove('js-ready');
      for (const item of revealItems) {
        item.classList.add('is-in');
      }
      return;
    }

    root.classList.add('js-ready');

    if (!('IntersectionObserver' in window)) {
      for (const item of revealItems) {
        item.classList.add('is-in');
      }
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        rootMargin: '0px 0px 100px 0px',
        threshold: 0.01
      }
    );

    const viewportH = window.innerHeight || 844;
    for (const item of revealItems) {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportH + 100 && rect.bottom > -40) {
        item.classList.add('is-in');
      } else {
        observer.observe(item);
      }
    }
  }

  function clearAnswerTransforms() {
    for (const answer of answerLines) {
      answer.style.transform = '';
    }
  }

  function updateScrollState() {
    rafPending = false;
    updateNavSpy();

    if (motionQuery.matches) {
      if (heroBezel) {
        heroBezel.style.transform = '';
      }
      clearAnswerTransforms();
      return;
    }

    const viewportH = window.innerHeight || 844;

    for (const item of revealItems) {
      if (!item.classList.contains('is-in')) {
        const rect = item.getBoundingClientRect();
        if (rect.top < viewportH + 80) {
          item.classList.add('is-in');
          if (observer) {
            observer.unobserve(item);
          }
        }
      }
    }

    if (heroSection && heroBezel) {
      const heroRect = heroSection.getBoundingClientRect();
      if (heroRect.bottom > -80 && heroRect.top < viewportH) {
        const scrolled = Math.max(0, -heroRect.top);
        const progress = Math.min(1, scrolled / Math.max(260, heroRect.height * 0.75));
        const yShift = Math.round(progress * -12 * 10) / 10;
        const tilt = Math.round(progress * -1.5 * 100) / 100;
        heroBezel.style.transform =
          progress > 0.005
            ? 'translate3d(0, ' + yShift + 'px, 0) rotate(' + tilt + 'deg)'
            : '';
      }
    }

    for (const answer of answerLines) {
      const rect = answer.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > viewportH + 120) continue;

      if (rect.top <= viewportH * 0.85) {
        answer.style.transform = '';
      } else {
        const progress = Math.max(0, Math.min(1, (viewportH * 1.05 - rect.top) / (viewportH * 0.2)));
        const offsetY = Math.round((1 - progress) * 10 * 10) / 10;
        answer.style.transform = offsetY > 0.2 ? 'translate3d(0, ' + offsetY + 'px, 0)' : '';
      }
    }
  }

  function requestUpdate() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateScrollState);
  }

  syncVideoMotion();
  setupReveals();
  updateScrollState();

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      syncVideoMotion();
      setupReveals();
      updateScrollState();
    });
  }
})();
