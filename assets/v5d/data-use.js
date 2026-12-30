(() => {
  // Megabytes per hour from the 13 mobile data sessions, plus 10% for the network
  const typical = 700.8, low = 291.9, high = 1278.1, extra = 1.1;
  const $ = id => document.getElementById(id);
  const slider = $("du-min");
  if (slider) {
    const length = m => m < 60 ? m + " minutes" : m === 60 ? "1 hour" : m % 60 ? "1 hour " + (m - 60) + " minutes" : m / 60 + " hours";
    const month = (m, rate) => { const g = m * 30 / 60 * rate * extra / 1000; return g < 3 ? g.toFixed(1) : String(Math.round(g)); };
    const show = () => {
      const m = Number(slider.value);
      $("du-now").textContent = length(m);
      $("du-day").textContent = length(m) + " a day";
      $("du-gb").textContent = month(m, typical) + " GB a month";
      $("du-lo").textContent = month(m, low);
      $("du-hi").textContent = month(m, high);
      slider.setAttribute("aria-valuetext", length(m));
    };
    slider.addEventListener("input", show);
    document.querySelector(".du-ask").hidden = false;
    show();
  }
  const plot = document.querySelector(".du-plot"), tip = plot && plot.querySelector(".du-tip");
  if (!plot) return;
  const place = event => {
    const row = event.target.closest("li");
    if (!row) { tip.hidden = true; return; }
    tip.textContent = row.dataset.tip;
    tip.hidden = false;
    const box = plot.getBoundingClientRect(), at = row.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - box.left + 12, 0), box.width - tip.offsetWidth);
    const y = at.top - box.top - tip.offsetHeight - 4;
    tip.style.left = x + "px";
    tip.style.top = Math.max(y, 0) + "px";
  };
  plot.addEventListener("pointermove", place);
  plot.addEventListener("pointerdown", place);
  plot.addEventListener("pointerleave", () => { tip.hidden = true; });
})();
