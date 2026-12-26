// Opens the three setup steps right after someone downloads Traversal Host. The download itself is left alone.
(function () {
  'use strict';
  var links = document.querySelectorAll('a[download][href$=".dmg"]');
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;

  var ua = navigator.userAgent;
  var touch = /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches);
  var store = 'https://apps.apple.com/app/traversal-remote-desktop/id6841458541?pt=128889497&amp;ct=website&amp;mt=8';
  var box;

  function step(n, title, text, art) {
    return '<li class="hs-step"><div class="hs-head"><span class="hs-num">' + n + '</span><h3>' + title + '</h3></div>' + text + art + '</li>';
  }

  function build() {
    box = document.createElement('dialog');
    box.className = 'host-guide';
    box.setAttribute('aria-labelledby', 'hg-title');
    box.innerHTML = '<p class="hg-status"></p>' +
      '<button class="hg-close" type="button" aria-label="Close"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m3 3 12 12M15 3 3 15"/></svg></button>' +
      '<h2 class="hs-title" id="hg-title" tabindex="-1"><span class="is-blue">Two devices,</span> <span class="is-pin">one PIN,</span> three steps</h2><ol class="hs-steps">' +
      step(1, 'Install Traversal Host',
        '<p>Open the download and drag Traversal Host into Applications. Open it there, then allow Screen Recording and Accessibility.</p>' +
        '<p class="hs-small">Not in the list? <a href="/problems/screen-recording-permission-mac/#macos-27-3" target="_blank" rel="noopener">See the macOS 27.3 fix</a></p>',
        '<div class="hs-art is-host" aria-hidden="true"><img src="/assets/v5d/host-icon.webp" width="360" height="360" alt=""></div>') +
      step(2, 'Pair once with a code',
        '<p>Put both devices on the same Wi-Fi. Open Traversal on your iPhone or iPad, select your Mac and enter the six-digit PIN it shows.</p>',
        '<div class="hs-art is-code" aria-hidden="true"><div class="hs-code">' +
          '48127'.split('').map(function (d, i) { return '<span><b style="--n:' + i + '">' + d + '</b></span>'; }).join('') + '<span class="is-caret"></span></div></div>') +
      step(3, 'Your Mac, in your pocket',
        '<p>Keep your Mac awake. To connect away from home, sign in to <a href="/tailscale-mac-and-iphone-setup/" target="_blank" rel="noopener">Tailscale</a> on both devices.</p>',
        '<div class="hs-art is-link" aria-hidden="true"><div class="hs-link"><span class="hs-switch"><i></i></span>Connected</div></div>') +
      '</ol><div class="hg-foot">' + (touch
        ? '<p><b>Don’t have the app yet?</b><a href="' + store + '"><img src="/assets/film/app-store.svg" width="138" height="46" alt="Download on the App Store"></a></p>'
        : '<img src="/assets/v5d/app-store-qr.svg" width="92" height="92" alt="QR code for Traversal on the App Store"><p><b>Don’t have the app yet?</b>Scan this with your iPhone or iPad camera.</p>') +
      '<button class="hg-done" type="button">Done</button></div>';
    document.body.appendChild(box);
    box.querySelector('.hg-close').addEventListener('click', function () { box.close(); });
    box.querySelector('.hg-done').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) {
      if (e.target !== box) return;
      var r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
    });
  }

  function open(href) {
    if (!box) build();
    if (box.open) return;
    // An iPhone or iPad can't run the Mac app, so say where it belongs.
    box.querySelector('.hg-status').innerHTML = touch
      ? 'Do this on your Mac at usetraversal.app/download'
      : '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#16803c"/><path d="m5.8 10.3 2.8 2.8 5.6-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Your download has started. <a href="' + href + '" download>Download again</a></span>';
    box.showModal();
    box.scrollTop = 0;
    box.querySelector('h2').focus({ preventScroll: true });
  }

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      setTimeout(function () { open(a.getAttribute('href')); }, 250);
    });
  });
}());
