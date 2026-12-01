/* Traversal Variant: Swiss Editorial
   Mechanical scroll entrance and live capture playback control with strict reduced-motion respect. */

(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.documentElement;
  var revealRows = Array.prototype.slice.call(
    document.querySelectorAll(".reveal-row")
  );
  var observer = null;

  function showAllImmediately() {
    root.classList.remove("motion-ready");
    for (var i = 0; i < revealRows.length; i++) {
      revealRows[i].classList.add("is-visible");
    }
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function setupMechanicalReveal() {
    if (motionQuery.matches || !("IntersectionObserver" in window)) {
      showAllImmediately();
      return;
    }

    var viewportHeight =
      window.innerHeight || document.documentElement.clientHeight;

    for (var i = 0; i < revealRows.length; i++) {
      var rect = revealRows[i].getBoundingClientRect();
      if (rect.top < viewportHeight * 0.92) {
        revealRows[i].classList.add("is-visible");
      }
    }

    root.classList.add("motion-ready");

    observer = new IntersectionObserver(
      function (entries) {
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].isIntersecting) {
            entries[j].target.classList.add("is-visible");
            observer.unobserve(entries[j].target);
          }
        }
      },
      {
        rootMargin: "0px 0px -6% 0px",
        threshold: 0.08
      }
    );

    for (var k = 0; k < revealRows.length; k++) {
      if (!revealRows[k].classList.contains("is-visible")) {
        observer.observe(revealRows[k]);
      }
    }
  }

  setupMechanicalReveal();

  var video = document.getElementById("hero-capture-video");
  var toggleBtn = document.getElementById("capture-toggle");

  function syncToggleState() {
    if (!video || !toggleBtn) {
      return;
    }
    var paused = video.paused;
    toggleBtn.textContent = paused ? "Play" : "Pause";
    toggleBtn.setAttribute(
      "aria-label",
      paused ? "Play live iPhone screen capture" : "Pause live iPhone screen capture"
    );
  }

  function applyMotionPreferenceToVideo() {
    if (!video) {
      return;
    }
    if (motionQuery.matches) {
      video.pause();
      syncToggleState();
    } else {
      var playAttempt = video.play();
      if (playAttempt && typeof playAttempt.then === "function") {
        playAttempt.then(syncToggleState).catch(syncToggleState);
      } else {
        syncToggleState();
      }
    }
  }

  if (video && toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      if (video.paused) {
        var p = video.play();
        if (p && typeof p.then === "function") {
          p.then(syncToggleState).catch(syncToggleState);
        } else {
          syncToggleState();
        }
      } else {
        video.pause();
        syncToggleState();
      }
    });

    video.addEventListener("play", syncToggleState);
    video.addEventListener("pause", syncToggleState);
    applyMotionPreferenceToVideo();
  }

  function handleMotionChange() {
    if (motionQuery.matches) {
      showAllImmediately();
    } else {
      setupMechanicalReveal();
    }
    applyMotionPreferenceToVideo();
  }

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", handleMotionChange);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(handleMotionChange);
  }
})();
