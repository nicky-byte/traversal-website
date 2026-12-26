// Opens the setup steps right after someone downloads Traversal Host. The download itself is left alone.
(function () {
  'use strict';
  var links = document.querySelectorAll('a[download][href$=".dmg"]');
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/v5d/host-guide.css?v=1';
  document.head.appendChild(css);

  var STORE = 'https://apps.apple.com/app/traversal-remote-desktop/id6841458541?pt=128889497&amp;ct=website&amp;mt=8';
  var touch = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && window.matchMedia('(pointer: coarse)').matches);
  var tick = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#16803c"/><path d="m5.8 10.3 2.8 2.8 5.6-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var code = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="1.5" y="1.5" width="7.6" height="7.6" rx="1.6"/><rect x="14.9" y="1.5" width="7.6" height="7.6" rx="1.6"/><rect x="1.5" y="14.9" width="7.6" height="7.6" rx="1.6"/><path fill="currentColor" stroke="none" d="M4 4h2.6v2.6H4zM17.4 4H20v2.6h-2.6zM4 17.4h2.6V20H4zM13.6 13.6h3.2v3.2h-3.2zM20 13.6h3.2v3.2H20zM16.8 16.8H20V20h-3.2zM13.6 20h3.2v3.2h-3.2zM20 20h3.2v3.2H20z"/></svg>';
  var folder = '<svg aria-hidden="true" viewBox="0 0 84 84"><path d="M6 21a7 7 0 0 1 7-7h17c2 0 4 .8 5.400 2.200L40 21h31a7 7 0 0 1 7 7v36a7 7 0 0 1-7 7H13a7 7 0 0 1-7-7Z" fill="#2f8fe8"/><path d="M6 32a6 6 0 0 1 6-6h60a6 6 0 0 1 6 6v32a7 7 0 0 1-7 7H13a7 7 0 0 1-7-7Z" fill="#62b6fb"/><path d="M42 36 30.500 60M42 36l11.500 24M27 52.500h30" fill="none" stroke="#1f6fc0" stroke-width="4" stroke-linecap="round"/></svg>';

  function perm(name, why) {
    return '<div class="hg-perm">' + name + '<small>' + why + '</small><span><em>Allow…</em><strong><svg aria-hidden="true" width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 3.200 3.200L11 3.500"/></svg>Allowed</strong></span></div>';
  }

  var steps = [
    {
      title: 'Put Traversal Host in Applications',
      text: '<p>Open the file in your Downloads folder and drag Traversal Host into Applications. Then open it from Applications.</p>',
      art: '<div class="hg-win"><div class="hg-bar"><i></i><i></i><i></i>Traversal Host</div><div class="hg-drag">' +
        '<div class="hg-spot a"><img class="hg-ghost" src="/assets/v5d/host-icon.webp" alt="">Traversal Host</div>' +
        '<svg class="hg-arrow" aria-hidden="true" viewBox="0 0 62 34" fill="none" stroke="#3b9bff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 24C18 8 38 6 57 17M46 7l11 10-14 4"/></svg>' +
        '<div class="hg-spot b">' + folder + 'Applications</div><img class="hg-mover" src="/assets/v5d/host-icon.webp" alt=""></div></div>'
    },
    {
      title: 'Allow it on your Mac',
      text: '<p>In Traversal Host, click Allow on each line. When System Settings opens, turn on Traversal Host.</p>' +
        '<p class="hg-small">On macOS 27.3 or later it may be missing from the list. Click the + button and <a href="/problems/screen-recording-permission-mac/#macos-27-3" target="_blank" rel="noopener">add it yourself</a>.</p>',
      art: '<div class="hg-perms"><b>Permissions</b>' + perm('Screen Recording', 'To show your Mac’s screen.') + perm('Accessibility', 'To move the pointer and type.') + perm('Local Network', 'To find your Mac on Wi-Fi.') + '</div>'
    },
    {
      title: 'Get Traversal on your iPhone or iPad',
      text: touch
        ? '<p>Traversal Host stays on your Mac. This is the app you use to see and control it.</p><a class="hg-store" href="' + STORE + '"><img src="/assets/film/app-store.svg" width="150" height="50" alt="Download on the App Store"></a>'
        : '<p>Point your iPhone or iPad camera at this code to open the App Store.</p><p class="hg-small">You can also search the App Store for Traversal Remote Desktop.</p>',
      art: '<div class="hg-code"><img src="/assets/v5d/app-store-qr.svg" width="224" height="224" alt="QR code for Traversal on the App Store">Scan with your camera</div><img class="hg-icon3" src="/assets/icon-512.png" alt="">'
    },
    {
      title: 'Scan the code on your Mac',
      text: '<p>Put both devices on the same Wi-Fi. Open Traversal, tap Scan QR code and point it at the code in Traversal Host. You only do this once.</p>' +
        '<p class="hg-small">Want to connect from anywhere? <a href="/tailscale-mac-and-iphone-setup/" target="_blank" rel="noopener">Set up Tailscale</a> next.</p>',
      art: '<div class="hg-pair"><div class="hg-host">Pair with QR Code' + code + '</div><div class="hg-phone"><div class="hg-screen">' + code +
        '<svg class="hg-frame" aria-hidden="true" viewBox="0 0 104 104" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M4 28V16A12 12 0 0 1 16 4h12M76 4h12a12 12 0 0 1 12 12v12M100 76v12a12 12 0 0 1-12 12H76M28 100H16A12 12 0 0 1 4 88V76"/></svg>' +
        '<div class="hg-done"><svg aria-hidden="true" viewBox="0 0 52 52"><circle cx="26" cy="26" r="26" fill="#22a652"/><path d="m15 27 7.500 7.500L37.500 18.500" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>Connected</div></div></div></div>'
    }
  ];

  var box, at = 0;

  function show(n, focus) {
    at = Math.max(0, Math.min(steps.length - 1, n));
    box.querySelectorAll('.hg-art').forEach(function (el, i) { el.classList.toggle('is-on', i === at); });
    box.querySelectorAll('.hg-dots button').forEach(function (el, i) {
      if (i === at) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    });
    box.querySelector('.hg-text').innerHTML = '<h2 id="hg-title" tabindex="-1">' + steps[at].title + '</h2>' + steps[at].text;
    box.querySelector('.hg-back').hidden = at === 0;
    box.querySelector('.is-main').textContent = at === steps.length - 1 ? 'Done' : 'Next';
    var from = box.querySelector('.hg-mover'), to = box.querySelector('.hg-spot.b svg');
    if (at === 0 && to.getBoundingClientRect().width) {
      var scale = to.getBoundingClientRect().width / 84;
      from.style.animation = 'none';
      box.style.setProperty('--hg-dx', (to.getBoundingClientRect().left - from.getBoundingClientRect().left) / scale + 'px');
      from.style.animation = '';
    }
    if (focus) { box.scrollTop = 0; box.querySelector('h2').focus({ preventScroll: true }); }
  }

  function build() {
    box = document.createElement('dialog');
    box.className = 'host-guide' + (touch ? ' is-touch' : '');
    box.setAttribute('aria-labelledby', 'hg-title');
    box.innerHTML = '<div class="hg-grid"><div class="hg-stage">' +
      steps.map(function (s) { return '<div class="hg-art">' + s.art + '</div>'; }).join('') +
      '</div><div class="hg-body"><p class="hg-status">' + tick + '<span></span></p>' +
      '<button class="hg-close" type="button" aria-label="Close"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m3 3 12 12M15 3 3 15"/></svg></button>' +
      '<div class="hg-text"></div><div class="hg-foot"><ol class="hg-dots">' +
      steps.map(function (s, i) { return '<li><button type="button" aria-label="Step ' + (i + 1) + ' of ' + steps.length + ': ' + s.title + '"><i></i></button></li>'; }).join('') +
      '</ol><button class="hg-btn hg-back" type="button">Back</button><button class="hg-btn is-main" type="button">Next</button></div></div></div>';
    document.body.appendChild(box);
    box.querySelector('.hg-back').addEventListener('click', function () { show(at - 1, true); });
    box.querySelector('.is-main').addEventListener('click', function () { if (at === steps.length - 1) box.close(); else show(at + 1, true); });
    box.querySelector('.hg-close').addEventListener('click', function () { box.close(); });
    box.querySelectorAll('.hg-dots button').forEach(function (el, i) { el.addEventListener('click', function () { show(i, true); }); });
    box.addEventListener('click', function (e) {
      if (e.target !== box) return;
      var r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
    });
  }

  function open(href) {
    if (!box) build();
    if (box.open) return;
    // An iPhone or iPad can't run the Mac app, so say where it belongs instead of "downloading".
    box.querySelector('.hg-status span').innerHTML = touch
      ? 'Do this on your Mac at usetraversal.app/download'
      : 'Your download has started. <a class="hg-again" href="' + href + '" download>Download again</a>';
    box.showModal();
    show(0, true);
  }

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href = a.getAttribute('href');
      setTimeout(function () { open(href); }, 250);
    });
  });
}());
