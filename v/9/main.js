(function () {
  "use strict";

  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function spawnRipple(container, x, y) {
    if (!container || prefersReducedMotion()) {
      return;
    }
    var ripple = document.createElement("span");
    ripple.className = "touch-ripple";
    ripple.style.left = Math.round(x) + "px";
    ripple.style.top = Math.round(y) + "px";
    container.appendChild(ripple);
    window.setTimeout(function () {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 520);
  }

  /* 1. Hero Interactive Phone Stage */
  var phoneStage = document.getElementById("phoneStage");
  var tryPhoneBtn = document.getElementById("tryPhoneBtn");
  var heroStateLabel = document.getElementById("heroStateLabel");
  var heroPromptText = document.getElementById("heroPromptText");
  var heroCaptionCopy = document.getElementById("heroCaptionCopy");
  var heroRippleLayer = document.getElementById("heroRippleLayer");
  var stageSwitchBtns = document.querySelectorAll(".stage-switch-btn[data-phone-mode]");

  var HERO_COPY = {
    home: {
      state: "Home view",
      prompt: "Tap the phone screen to open your Mac",
      caption: "Your Mac sits on Home as a live picture, with its Dock apps right below."
    },
    open: {
      state: "Mac open",
      prompt: "You're in. Tap the phone again to return Home",
      caption: "Now the whole iPhone screen is your Mac, live up to 120 fps with sound."
    }
  };

  var isMacOpen = false;

  function setHeroPhoneState(nextOpen, tapCoords) {
    isMacOpen = Boolean(nextOpen);
    var copy = isMacOpen ? HERO_COPY.open : HERO_COPY.home;

    if (tryPhoneBtn) {
      tryPhoneBtn.setAttribute("aria-pressed", isMacOpen ? "true" : "false");
      tryPhoneBtn.setAttribute("aria-label", copy.prompt);

      var rect = tryPhoneBtn.getBoundingClientRect();
      var rx = tapCoords && typeof tapCoords.x === "number" ? tapCoords.x : rect.width * 0.5;
      var ry = tapCoords && typeof tapCoords.y === "number" ? tapCoords.y : rect.height * 0.46;
      spawnRipple(heroRippleLayer, rx, ry);
    }

    if (phoneStage) {
      phoneStage.classList.toggle("is-mac-open", isMacOpen);
    }
    if (heroStateLabel) {
      heroStateLabel.textContent = copy.state;
    }
    if (heroPromptText) {
      heroPromptText.textContent = copy.prompt;
    }
    if (heroCaptionCopy) {
      heroCaptionCopy.textContent = copy.caption;
    }

    for (var i = 0; i < stageSwitchBtns.length; i++) {
      var btn = stageSwitchBtns[i];
      var mode = btn.getAttribute("data-phone-mode");
      var active = (mode === "open" && isMacOpen) || (mode === "home" && !isMacOpen);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
  }

  if (tryPhoneBtn) {
    tryPhoneBtn.addEventListener("click", function (event) {
      var coords = null;
      if (event.detail !== 0 && typeof event.clientX === "number") {
        var rect = tryPhoneBtn.getBoundingClientRect();
        coords = {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        };
      }
      setHeroPhoneState(!isMacOpen, coords);
    });
  }

  for (var s = 0; s < stageSwitchBtns.length; s++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        var targetOpen = btn.getAttribute("data-phone-mode") === "open";
        if (targetOpen !== isMacOpen) {
          setHeroPhoneState(targetOpen, null);
        }
      });
    })(stageSwitchBtns[s]);
  }

  /* 2. Reactive Close-Up Explorers */
  var closeupUnits = document.querySelectorAll(".closeup-unit");

  function setupCloseupUnit(unit) {
    var viewport = unit.querySelector(".closeup-viewport");
    var rippleLayer = unit.querySelector(".closeup-ripple-layer");
    var pillsRow = unit.querySelector(".focus-pill-row");
    var pills = unit.querySelectorAll(".focus-pill");
    var pins = unit.querySelectorAll(".hotspot-pin");
    var resetBtn = unit.querySelector(".zoom-reset-btn");
    var readoutTitle = unit.querySelector(".readout-title");
    var readoutBody = unit.querySelector(".readout-body");

    if (!viewport || pills.length === 0) {
      return;
    }

    var spots = [];
    for (var i = 0; i < pills.length; i++) {
      spots.push({
        x: parseFloat(pills[i].getAttribute("data-origin-x")) || 50,
        y: parseFloat(pills[i].getAttribute("data-origin-y")) || 50,
        title: pills[i].getAttribute("data-spot-title") || "",
        body: pills[i].getAttribute("data-spot-body") || ""
      });
    }

    var activeIndex = 0;
    var isZoomed = false;
    var isLocked = false;

    function applySpot(index, zoomFlag, lockFlag) {
      if (index < 0 || index >= spots.length) {
        return;
      }
      activeIndex = index;
      isZoomed = Boolean(zoomFlag);
      isLocked = Boolean(lockFlag);

      var spot = spots[index];
      viewport.style.setProperty("--origin-x", spot.x + "%");
      viewport.style.setProperty("--origin-y", spot.y + "%");
      viewport.style.setProperty("--spot-x", spot.x + "%");
      viewport.style.setProperty("--spot-y", spot.y + "%");
      viewport.classList.toggle("is-zoomed", isZoomed);

      if (resetBtn) {
        resetBtn.hidden = !isZoomed;
      }

      for (var p = 0; p < pills.length; p++) {
        var pillActive = p === index;
        pills[p].classList.toggle("is-active", pillActive);
        pills[p].setAttribute("aria-pressed", pillActive ? "true" : "false");
      }

      for (var k = 0; k < pins.length; k++) {
        pins[k].classList.toggle("is-selected", k === index);
      }

      if (readoutTitle) {
        readoutTitle.textContent = spot.title;
      }
      if (readoutBody) {
        readoutBody.textContent = spot.body;
      }
    }

    function findClosestSpot(pctX, pctY) {
      var bestIdx = 0;
      var bestDist = Infinity;
      for (var idx = 0; idx < spots.length; idx++) {
        var dx = pctX - spots[idx].x;
        var dy = pctY - spots[idx].y;
        var dist = dx * dx + dy * dy;
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      }
      return bestIdx;
    }

    /* Focus pills: click to lock/toggle zoom, hover on mouse to preview */
    for (var m = 0; m < pills.length; m++) {
      (function (idx, pillEl) {
        pillEl.addEventListener("click", function () {
          if (isZoomed && isLocked && activeIndex === idx) {
            applySpot(idx, false, false);
          } else {
            applySpot(idx, true, true);
          }
        });

        pillEl.addEventListener("pointerenter", function (event) {
          if (event.pointerType === "mouse" && !isLocked) {
            applySpot(idx, true, false);
          }
        });
      })(m, pills[m]);
    }

    if (pillsRow) {
      pillsRow.addEventListener("pointerleave", function (event) {
        if (event.pointerType === "mouse" && !isLocked) {
          applySpot(activeIndex, false, false);
        }
      });
    }

    /* Hotspot pins inside image */
    for (var n = 0; n < pins.length; n++) {
      (function (idx, pinEl) {
        pinEl.addEventListener("click", function (event) {
          event.stopPropagation();
          var rect = viewport.getBoundingClientRect();
          var rx = (spots[idx].x / 100) * rect.width;
          var ry = (spots[idx].y / 100) * rect.height;
          spawnRipple(rippleLayer, rx, ry);

          if (isZoomed && isLocked && activeIndex === idx) {
            applySpot(idx, false, false);
          } else {
            applySpot(idx, true, true);
          }
        });
      })(n, pins[n]);
    }

    /* Viewport mouse hover pan/zoom + direct tap/click */
    viewport.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse" || isLocked) {
        return;
      }
      var rect = viewport.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }
      var pctX = ((event.clientX - rect.left) / rect.width) * 100;
      var pctY = ((event.clientY - rect.top) / rect.height) * 100;
      var nearest = findClosestSpot(pctX, pctY);
      if (!isZoomed || nearest !== activeIndex) {
        applySpot(nearest, true, false);
      }
    });

    viewport.addEventListener("pointerleave", function (event) {
      if (event.pointerType === "mouse" && !isLocked) {
        applySpot(activeIndex, false, false);
      }
    });

    viewport.addEventListener("click", function (event) {
      var rect = viewport.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }
      var localX = event.clientX - rect.left;
      var localY = event.clientY - rect.top;
      var pctX = (localX / rect.width) * 100;
      var pctY = (localY / rect.height) * 100;
      spawnRipple(rippleLayer, localX, localY);

      var nearest = findClosestSpot(pctX, pctY);
      if (isZoomed && isLocked && nearest === activeIndex) {
        applySpot(nearest, false, false);
      } else {
        applySpot(nearest, true, true);
      }
    });

    viewport.addEventListener("keydown", function (event) {
      if (event.target !== viewport) {
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        applySpot(activeIndex, !isZoomed, !isZoomed);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        var nextIdx = (activeIndex + 1) % spots.length;
        applySpot(nextIdx, true, true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        var prevIdx = (activeIndex - 1 + spots.length) % spots.length;
        applySpot(prevIdx, true, true);
      } else if (event.key === "Escape" && isZoomed) {
        event.preventDefault();
        applySpot(activeIndex, false, false);
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        applySpot(activeIndex, false, false);
      });
    }
  }

  for (var u = 0; u < closeupUnits.length; u++) {
    setupCloseupUnit(closeupUnits[u]);
  }

  /* 3. Trackpad Mode Gesture Tabs */
  var gestureTabs = document.querySelectorAll(".gesture-tab");
  var gestureTitle = document.getElementById("gestureTitle");
  var gestureCopy = document.getElementById("gestureCopy");

  for (var g = 0; g < gestureTabs.length; g++) {
    (function (tab) {
      tab.addEventListener("click", function () {
        for (var j = 0; j < gestureTabs.length; j++) {
          var isMatch = gestureTabs[j] === tab;
          gestureTabs[j].classList.toggle("is-active", isMatch);
          gestureTabs[j].setAttribute("aria-pressed", isMatch ? "true" : "false");
        }
        if (gestureTitle) {
          gestureTitle.textContent = tab.getAttribute("data-gesture-title") || "";
        }
        if (gestureCopy) {
          gestureCopy.textContent = tab.getAttribute("data-gesture-detail") || "";
        }
      });
    })(gestureTabs[g]);
  }

  /* 4. Home Wi-Fi vs Tailscale Switcher */
  var networkBtns = document.querySelectorAll(".network-btn");
  var netBannerTitle = document.getElementById("netBannerTitle");
  var netBannerCopy = document.getElementById("netBannerCopy");

  for (var nb = 0; nb < networkBtns.length; nb++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        for (var j = 0; j < networkBtns.length; j++) {
          var isMatch = networkBtns[j] === btn;
          networkBtns[j].classList.toggle("is-active", isMatch);
          networkBtns[j].setAttribute("aria-pressed", isMatch ? "true" : "false");
        }
        if (netBannerTitle) {
          netBannerTitle.textContent = btn.getAttribute("data-net-title") || "";
        }
        if (netBannerCopy) {
          netBannerCopy.textContent = btn.getAttribute("data-net-copy") || "";
        }
      });
    })(networkBtns[nb]);
  }

  /* 5. Looping Video Play/Pause Control */
  var liveFlowVideo = document.getElementById("liveFlowVideo");
  var videoToggleBtn = document.getElementById("videoToggleBtn");

  if (liveFlowVideo && videoToggleBtn) {
    videoToggleBtn.addEventListener("click", function () {
      if (liveFlowVideo.paused) {
        var playPromise = liveFlowVideo.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {});
        }
        videoToggleBtn.textContent = "Pause";
        videoToggleBtn.setAttribute("aria-label", "Pause looping capture");
      } else {
        liveFlowVideo.pause();
        videoToggleBtn.textContent = "Play";
        videoToggleBtn.setAttribute("aria-label", "Play looping capture");
      }
    });
  }
})();
