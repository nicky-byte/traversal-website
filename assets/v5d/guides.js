// The links, topics and article text all work without this enhancement.
(() => {
  const menu = document.querySelector('.catalog .contents, .chapter-nav details, .post-contents details');
  const desktop = matchMedia('(min-width: 961px)');
  if (menu) {
    const size = () => { menu.open = desktop.matches; };
    size();
    desktop.addEventListener('change', size);
    const links = Array.from(menu.querySelectorAll('a[href^="#"]'));
    const destinations = links.map(a => document.getElementById(a.hash.slice(1)));
    // Keep links visible while scrolling, including in a short desktop window.
    let active = -1;
    let scheduled = false;
    function update() {
      scheduled = false;
      const line = Math.min(innerHeight * 0.3, 200);
      const index = destinations.reduce((last, el, i) =>
        el && el.getBoundingClientRect().top <= line ? i : last, -1);
      if (index === active) return;
      links[active]?.removeAttribute('aria-current');
      active = index;
      const link = links[index];
      if (!link) return;
      link.setAttribute('aria-current', 'location');
      if (!desktop.matches || !menu.open || menu.matches(':focus-within,:hover')) return;
      const top = link.getBoundingClientRect().top - menu.getBoundingClientRect().top;
      if (top < 0 || top + link.offsetHeight > menu.clientHeight) {
        menu.scrollTop += top - menu.clientHeight / 2;
      }
    }
    function schedule() {
      if (!scheduled) requestAnimationFrame(update);
      scheduled = true;
    }
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    addEventListener('pageshow', schedule);
    menu.addEventListener('click', event => {
      if (!desktop.matches && event.target.closest('a')) menu.open = false;
    });
  }

  const search = document.querySelector('.guide-search');
  if (search) {
    const field = search.querySelector('input');
    const count = document.querySelector('output[for="filter"]');
    const highlights = document.querySelector('.highlights');
    const catalog = document.querySelector('.catalog');
    const normalize = value => value.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const groups = Array.from(catalog.querySelectorAll('.card-grid'), grid => {
      const heading = grid.previousElementSibling;
      const entries = Array.from(grid.querySelectorAll('.card'), card => {
        const words = normalize([card.textContent, card.pathname, heading.textContent].join(' '));
        return { card, words, joined: words.replace(/ /g, '') };
      });
      return { grid, heading, entries };
    });
    function filterGuides() {
      const terms = normalize(field.value).split(' ').filter(Boolean);
      let total = 0;
      for (const { grid, heading, entries } of groups) {
        let matches = 0;
        for (const { card, words, joined } of entries) {
          card.hidden = !terms.every(term => words.includes(term) ||
            (term.length >= 3 && joined.includes(term)));
          if (!card.hidden) matches++;
        }
        grid.hidden = heading.hidden = matches === 0;
        total += matches;
      }
      menu.hidden = highlights.hidden = terms.length > 0;
      count.textContent = !terms.length ? '' : total === 0 ? 'No guides found. Try fewer words or clear the search.'
        : total === 1 ? '1 guide' : total + ' guides';
    }
    field.addEventListener('input', filterGuides);
    addEventListener('pageshow', filterGuides);
    addEventListener('keydown', event => {
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey &&
          !event.target.closest('input, textarea, [contenteditable]')) {
        event.preventDefault();
        field.focus();
      }
    });
    addEventListener('hashchange', () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target && menu.hidden) {
        field.value = '';
        filterGuides();
        target.scrollIntoView();
      }
    });
    filterGuides();
    search.hidden = false;
  }

  // Only signal horizontal scrolling when a table actually needs it.
  if ('ResizeObserver' in window) {
    const hint = {
      en: 'Scroll sideways for more columns →',
      de: 'Für weitere Spalten seitlich scrollen →',
      es: 'Desliza para ver más columnas →',
      ro: 'Derulează lateral pentru mai multe coloane →'
    }[document.documentElement.lang];
    for (const box of document.querySelectorAll('.reader .table-wrap')) {
      const table = box.querySelector('table');
      if (!table || !hint) continue;
      const message = document.createElement('p');
      message.className = 'column-hint';
      message.textContent = hint;
      const resize = new ResizeObserver(() => {
        if (box.scrollWidth > box.clientWidth + 1) box.before(message);
        else message.remove();
      });
      resize.observe(box);
      resize.observe(table);
    }
  }

  const pictures = document.querySelectorAll('figure.walkthrough > img');
  if (!pictures.length || !window.HTMLDialogElement) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'magnifier';
  dialog.setAttribute('aria-label', 'Screenshot');
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close';
  const picture = new Image();
  dialog.append(close, picture);
  document.body.append(dialog);
  dialog.addEventListener('click', () => dialog.close());
  for (const img of pictures) {
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'expand-shot';
    open.setAttribute('aria-label', 'Enlarge screenshot. ' + img.alt);
    open.setAttribute('aria-haspopup', 'dialog');
    img.replaceWith(open);
    open.append(img);
    open.addEventListener('click', () => {
      picture.alt = img.alt;
      picture.src = img.currentSrc || img.src;
      dialog.showModal();
      dialog.scrollTo(0, 0);
    });
  }
})();
