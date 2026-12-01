(function () {
  'use strict';

  var topbar = document.getElementById('topbar');
  var heroVideo = document.getElementById('hero-video');
  var reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function syncTopbar() {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 16);
  }

  window.addEventListener('scroll', syncTopbar, { passive: true });
  syncTopbar();

  function syncMotionPreference() {
    if (!heroVideo) return;
    if (reducedMotionQuery.matches) {
      heroVideo.pause();
    } else {
      var playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {});
      }
    }
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', syncMotionPreference);
  }
  syncMotionPreference();

  var switcher = document.querySelector('[data-switcher]');
  if (!switcher) return;

  var tabs = Array.prototype.slice.call(switcher.querySelectorAll('[role="tab"]'));
  var panels = Array.prototype.slice.call(switcher.querySelectorAll('[role="tabpanel"]'));

  function activateStop(index, moveFocus) {
    var safeIndex = (index + tabs.length) % tabs.length;

    tabs.forEach(function (tab, i) {
      var active = i === safeIndex;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
      if (active && moveFocus) {
        tab.focus();
      }
    });

    panels.forEach(function (panel, i) {
      var active = i === safeIndex;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateStop(index, false);
    });

    tab.addEventListener('keydown', function (event) {
      var key = event.key;
      if (key === 'ArrowDown' || key === 'ArrowRight') {
        event.preventDefault();
        activateStop(index + 1, true);
      } else if (key === 'ArrowUp' || key === 'ArrowLeft') {
        event.preventDefault();
        activateStop(index - 1, true);
      } else if (key === 'Home') {
        event.preventDefault();
        activateStop(0, true);
      } else if (key === 'End') {
        event.preventDefault();
        activateStop(tabs.length - 1, true);
      }
    });
  });

  activateStop(0, false);
})();
