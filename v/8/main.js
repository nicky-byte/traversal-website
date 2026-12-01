/* Traversal Variant 8: Time-of-Day Chapter Navigation */

(function () {
  "use strict";

  var dayBar = document.getElementById("day-bar");
  var progressFill = document.getElementById("day-progress-fill");
  var stops = Array.prototype.slice.call(document.querySelectorAll(".day-stop"));
  var chapters = [
    document.getElementById("chapter-morning"),
    document.getElementById("chapter-commute"),
    document.getElementById("chapter-night"),
    document.getElementById("chapter-away")
  ].filter(Boolean);
  var closingSection = document.getElementById("download");

  if (!dayBar || chapters.length === 0) {
    return;
  }

  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function setActiveChapter(activeId, mood) {
    dayBar.setAttribute("data-mood", mood || "morning");

    stops.forEach(function (stop) {
      var isMatch = stop.getAttribute("data-target") === activeId;
      if (isMatch) {
        stop.classList.add("is-active");
        stop.setAttribute("aria-current", "true");
      } else {
        stop.classList.remove("is-active");
        stop.removeAttribute("aria-current");
      }
    });
  }

  function updateOnScroll() {
    var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 800;
    var triggerY = window.scrollY + viewportHeight * 0.36;

    var activeChapter = chapters[0];
    for (var i = 0; i < chapters.length; i += 1) {
      var top = chapters[i].offsetTop;
      if (triggerY >= top) {
        activeChapter = chapters[i];
      }
    }

    var mood = activeChapter.getAttribute("data-mood") || "morning";

    if (closingSection) {
      var barHeight = dayBar.offsetHeight || 56;
      var closingTop = closingSection.offsetTop - barHeight - 24;
      if (window.scrollY >= closingTop) {
        mood = "morning";
      }
    }

    setActiveChapter(activeChapter.id, mood);

    if (progressFill) {
      var firstTop = chapters[0].offsetTop;
      var lastChapter = chapters[chapters.length - 1];
      var endBottom = lastChapter.offsetTop + lastChapter.offsetHeight - viewportHeight * 0.45;
      var span = Math.max(1, endBottom - firstTop);
      var raw = (triggerY - firstTop) / span;
      var clamped = Math.min(1, Math.max(0.12, raw));
      progressFill.style.width = (clamped * 100).toFixed(1) + "%";
    }
  }

  var ticking = false;
  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        updateOnScroll();
      });
    }
  }

  stops.forEach(function (stop) {
    stop.addEventListener("click", function (event) {
      var targetId = stop.getAttribute("data-target");
      var targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) {
        return;
      }

      if (prefersReducedMotion()) {
        event.preventDefault();
        var barOffset = (dayBar.offsetHeight || 52) + 8;
        var destY = Math.max(0, targetEl.offsetTop - barOffset);
        window.scrollTo(0, destY);
        updateOnScroll();
      }
    });
  });

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  updateOnScroll();
})();
