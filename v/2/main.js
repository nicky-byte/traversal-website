(function () {
  "use strict";

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".seg-btn"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".gallery-panel"));
  var pill = document.querySelector(".segmented-pill");
  var counter = document.querySelector(".js-gallery-counter");
  var prevBtn = document.querySelector(".js-gallery-prev");
  var nextBtn = document.querySelector(".js-gallery-next");
  var galleryStack = document.querySelector(".gallery-stack");
  var activeIndex = 0;

  function activateTab(nextIndex, moveFocus) {
    if (!tabs.length || !panels.length) {
      return;
    }
    var count = tabs.length;
    var normalized = ((nextIndex % count) + count) % count;
    activeIndex = normalized;

    for (var i = 0; i < count; i += 1) {
      var isSelected = i === normalized;
      tabs[i].setAttribute("aria-selected", isSelected ? "true" : "false");
      tabs[i].setAttribute("tabindex", isSelected ? "0" : "-1");

      if (panels[i]) {
        panels[i].classList.toggle("is-active", isSelected);
        panels[i].setAttribute("aria-hidden", isSelected ? "false" : "true");
      }
    }

    if (pill) {
      pill.style.transform = "translateX(" + String(normalized * 100) + "%)";
    }

    if (counter) {
      counter.textContent = String(normalized + 1) + " of " + String(count);
    }

    if (moveFocus && tabs[normalized]) {
      tabs[normalized].focus();
    }
  }

  for (var idx = 0; idx < tabs.length; idx += 1) {
    (function (tabIndex) {
      tabs[tabIndex].addEventListener("click", function () {
        activateTab(tabIndex, false);
      });

      tabs[tabIndex].addEventListener("keydown", function (event) {
        var key = event.key;
        if (key === "ArrowRight") {
          event.preventDefault();
          activateTab(activeIndex + 1, true);
        } else if (key === "ArrowLeft") {
          event.preventDefault();
          activateTab(activeIndex - 1, true);
        } else if (key === "Home") {
          event.preventDefault();
          activateTab(0, true);
        } else if (key === "End") {
          event.preventDefault();
          activateTab(tabs.length - 1, true);
        }
      });
    })(idx);
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      activateTab(activeIndex - 1, false);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      activateTab(activeIndex + 1, false);
    });
  }

  if (galleryStack) {
    var touchStartX = 0;
    var touchStartY = 0;

    galleryStack.addEventListener(
      "touchstart",
      function (event) {
        if (event.touches && event.touches.length === 1) {
          touchStartX = event.touches[0].clientX;
          touchStartY = event.touches[0].clientY;
        }
      },
      { passive: true }
    );

    galleryStack.addEventListener(
      "touchend",
      function (event) {
        if (!event.changedTouches || !event.changedTouches.length) {
          return;
        }
        var dx = event.changedTouches[0].clientX - touchStartX;
        var dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) {
            activateTab(activeIndex + 1, false);
          } else {
            activateTab(activeIndex - 1, false);
          }
        }
      },
      { passive: true }
    );
  }

  /* Respect prefers-reduced-motion for ambient hero video playback */
  var heroVideo = document.querySelector(".js-hero-video");
  if (heroVideo && window.matchMedia) {
    var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    var syncVideoMotion = function () {
      if (motionQuery.matches) {
        heroVideo.pause();
      } else {
        var playPromise = heroVideo.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {
            /* Browser autoplay policy handled silently */
          });
        }
      }
    };

    syncVideoMotion();

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", syncVideoMotion);
    }
  }
})();
