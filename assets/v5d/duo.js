// The answers and the recording also work without this file.
(() => {
  const form = document.querySelector('.fit');
  if (form) {
    const update = () => {
      const picked = Object.fromEntries(new FormData(form));
      for (const el of form.querySelectorAll('[data-when]')) {
        el.hidden = !el.dataset.when.split(' ').every(rule => {
          const [name, values] = rule.split(':');
          return values.split(',').includes(picked[name]);
        });
      }
    };
    form.querySelector('.fit-ask').hidden = false;
    form.addEventListener('change', update);
    addEventListener('pageshow', update);
    update();
  }

  const button = document.querySelector('.duo-play');
  const video = button && document.getElementById(button.getAttribute('aria-controls'));
  if (video) {
    video.controls = false;
    button.hidden = false;
    const show = () => {
      button.toggleAttribute('data-on', !video.paused);
      button.lastElementChild.textContent = video.paused ? 'Play the clip' : 'Pause';
    };
    button.addEventListener('click', () => { video.paused ? video.play().catch(show) : video.pause(); });
    video.addEventListener('play', show);
    video.addEventListener('pause', show);
    show();
  }
})();
