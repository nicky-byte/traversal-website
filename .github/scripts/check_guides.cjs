// Run against a local static server with playwright-core and Chromium installed.
// node .github/scripts/check_guides.cjs http://127.0.0.1:8000/
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const root = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
assert(['localhost', '127.0.0.1', '[::1]'].includes(root.hostname), 'Use a local preview');
const errors = [];

async function preview(browser, width, javaScriptEnabled = true) {
  const page = await browser.newPage({
    baseURL: root.href,
    viewport: { width, height: 844 },
    javaScriptEnabled,
    reducedMotion: 'reduce'
  });
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(page.url() + ' ' + e.message));
  page.on('response', r => { if (!r.ok()) errors.push(r.url() + ' ' + r.status()); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === root.origin && !url.pathname.startsWith('/v/') &&
      route.request().method() === 'GET' ? route.continue() : route.abort();
  });
  return page;
}

async function library(browser) {
  const page = await preview(browser, 390);
  await page.goto('/guides/');
  const results = page.locator('.card:visible');
  const total = await results.count();
  assert(total > 100);
  await page.keyboard.press('/');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'filter');
  const query = page.locator('#filter');
  for (const [text, path] of [
    ['claude code', '/guides/claude-code-on-iphone/'],
    ['external drive', '/guides/external-drive-on-iphone/'],
    ['wi-fi', '/control-mac-from-iphone/'],
    ['tailscale', '/tailscale-mac-and-iphone-setup/']
  ]) {
    await query.fill(text);
    assert(await page.locator('.card[href="' + path + '"]').isVisible(), text);
  }
  await query.fill('zzzzzzzz');
  assert.equal(await results.count(), 0);
  assert.match(await page.locator('output').innerText(), /No guides/);
  await query.fill('');
  assert.equal(await results.count(), total);
  await page.click('.contents summary');
  await page.click('.contents a[href="#answers"]');
  await page.waitForURL('**/#answers');
  assert.equal(await page.locator('.contents').getAttribute('open'), null);
  assert((await page.locator('#answers').boundingBox()).y < 100);
  await page.close();

  const plain = await preview(browser, 390, false);
  await plain.goto('/guides/');
  assert.equal(await plain.locator('.card:visible').count(), total);
  assert(await plain.locator('#filter').isHidden());
  await plain.goto('/getting-started/');
  await plain.click('.chapter-nav summary');
  await plain.click('.chapter-nav a[href="#pair"]');
  await plain.waitForURL('**/#pair');
  assert(await plain.locator('.walkthrough img').first().isVisible());
  await plain.close();
}

async function reader(browser) {
  const page = await preview(browser, 390);
  await page.goto('/getting-started/');
  const details = page.locator('.chapter-nav details');
  assert.equal(await details.getAttribute('open'), null);
  await details.locator('summary').click();
  await details.locator('a[href="#pair"]').click();
  await page.waitForURL('**/#pair');
  assert.equal(await details.getAttribute('open'), null);
  assert((await page.locator('#pair').boundingBox()).y < 100);
  const open = page.locator('.expand-shot').filter({ has: page.locator('img[src*=pair-scan]') });
  await open.focus();
  await page.keyboard.press('Enter');
  const zoom = page.locator('dialog[open] img');
  await zoom.evaluate(img => img.decode());
  assert((await zoom.boundingBox()).width > (await open.boundingBox()).width);
  await page.keyboard.press('Escape');
  assert(await zoom.isHidden());
  assert(await open.evaluate(el => el === document.activeElement));
  await page.setViewportSize({ width: 1200, height: 840 });
  await page.waitForSelector('.chapter-nav details[open]');
  await details.locator('a[href="#first-click"]').click();
  await page.waitForSelector('a[href="#first-click"][aria-current="location"]');
  await page.click('.nav-download');
  await page.waitForURL('**/download/#notify');
  assert(await page.locator('#notify').isVisible());
  await page.goto('/compare/');
  const button = page.locator('.app-picker button');
  await button.click();
  const cells = page.locator('#feature-matrix thead tr:first-child > *');
  assert.equal(await cells.count(), 3);
  await page.locator('#app-pair select').last().selectOption({ index: 3 });
  await button.click();
  assert((await cells.count()) > 3);
  await page.close();
}

async function lessons(browser) {
  const page = await preview(browser, 390);
  for (const [path, seconds] of [['/mac-dock-on-iphone/', 15], ['/guides/external-drive-on-iphone/', 16]]) {
    await page.goto('/guides/');
    await page.locator('.short-film[href="' + path + '#video"]').click();
    await page.waitForURL('**' + path + '#video');
    const video = page.locator('.lesson video');
    assert((await video.boundingBox()).y < 100);
    assert(await video.evaluate(v => v.controls && v.paused && !v.autoplay && v.playsInline));
    await video.evaluate(v => v.play());
    await page.waitForFunction(() => document.querySelector('.lesson video').currentTime > 0.1);
    const actual = await video.evaluate(v => {
      v.pause();
      return [v.duration, v.videoWidth, v.videoHeight];
    });
    assert.deepEqual(actual, [seconds, 1200, 900]);
  }
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
  try {
    await library(browser);
    await reader(browser);
    await lessons(browser);
    assert.deepEqual(errors, []);
    console.log('OK: guide search, jump links, no-JS fallback, screenshot zoom, waitlist link, comparison and both videos');
  } finally {
    await browser.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
