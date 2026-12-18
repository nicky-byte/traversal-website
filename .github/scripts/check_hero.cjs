// Run against a local static server with playwright-core and Chromium installed.
// node .github/scripts/check_hero.cjs http://127.0.0.1:8000/ [chromium|webkit]
const assert = require('node:assert/strict');
const playwright = require('playwright-core');

const url = process.argv[2] || 'http://127.0.0.1:8000/';
const engine = process.argv[3] || 'chromium';

async function check(browser, width, height, duration) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
    isMobile: width < 500,
    hasTouch: width < 500,
    reducedMotion: 'no-preference'
  });
  const errors = [];
  const files = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', r => {
    if (r.url().includes('/hero-frames/')) files.push(r.url());
    if (!r.ok()) errors.push(r.url());
  });
  // Count actual redraws of the film, including blended samples as one
  // redraw. Counting requestAnimationFrame callbacks alone misses stalls.
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype;
    const draw = proto.drawImage;
    window.paints = 0;
    proto.drawImage = function (src, ...args) {
      if (this.canvas.id === 'film-canvas' && this.globalAlpha === 1) {
        window.paints++;
        window.sourceHeight = src.height;
      }
      return draw.call(this, src, ...args);
    };
  });
  await page.goto(url);
  await page.waitForSelector('.film-canvas.is-ready');
  await page.waitForLoadState('networkidle');
  assert.equal(files.length, 2, 'Expected one poster and one preview');
  const results = await page.evaluate(async ms => {
    const distance = (document.querySelector('.film-track').offsetHeight -
      document.querySelector('.film-stage').offsetHeight) * 0.9;
    async function scroll(reverse) {
      let start, last, longest = 0, count = 0, previous = window.paints;
      await new Promise(resolve => requestAnimationFrame(function tick(t) {
        if (start === undefined) start = last = t;
        const p = Math.min(1, (t - start) / ms);
        if (window.paints !== previous || p === 1) {
          longest = Math.max(longest, t - last);
          if (window.paints !== previous) count++;
          previous = window.paints;
          last = t;
        }
        scrollTo({ top: distance * (reverse ? 1 - p : p), behavior: 'instant' });
        if (p === 1) resolve();
        else requestAnimationFrame(tick);
      }));
      return { updates: count, maxGapMs: Math.round(longest) };
    }
    return [await scroll(false), await scroll(true)];
  }, duration);
  await page.waitForTimeout(600);
  console.log(engine, width, duration, results);
  assert.deepEqual(errors, []);
  assert.ok(files.length <= 12, 'Expected at most ten additional bundles');
  for (const result of results) {
    assert.ok(result.updates >= duration / 40, 'Film advanced fewer than 25 times per second');
    assert.ok(result.maxGapMs < 180, 'Film stalled');
  }
  assert.equal(await page.evaluate(() => window.sourceHeight), 1080);
  assert.ok(await page.locator('.film-title').isVisible());
  await page.close();
}

(async () => {
  const browser = await playwright[engine].launch({ executablePath: process.env.BROWSER_PATH });
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await check(browser, w, h, 2500);
      await check(browser, w, h, 1000);
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
