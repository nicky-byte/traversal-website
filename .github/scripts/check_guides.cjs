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
    ['chrome remote desktop iphone', '/chrome-remote-desktop-on-iphone/'],
    ['chrome remote desktop for ios', '/chrome-remote-desktop-on-iphone/'],
    ['google remote desktop iphone', '/chrome-remote-desktop-on-iphone/'],
    ['chrome remote desktop app for ipad', '/chrome-remote-desktop-on-iphone/'],
    ['apple remote desktop ipad', '/control-mac-from-ipad/'],
    ['apple remote desktop iphone', '/control-mac-from-iphone/'],
    ['mac screen sharing ipad', '/control-mac-from-ipad/'],
    ['traversal', '/getting-started/'],
    ['traversal pricing', '/pricing/'],
    ['rdpeek', '/rdpeek-on-mac/'],
    ['screens 5 price', '/screens-5-alternative/'],
    ['screens 5 pricing', '/screens-5-alternative/'],
    ['screens 5 lifetime', '/screens-5-alternative/'],
    ['screens 5 cost', '/screens-5-alternative/'],
    ['mac mini remote desktop', '/headless-mac/'],
    ['parsec ios', '/blog/parsec-on-mac/'],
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
  const app = 'https://apps.apple.com/app/traversal-remote-desktop/id6841458541';
  assert.equal(await page.locator('.nav-download').getAttribute('href'), app);
  await page.goto('/download/');
  assert.equal(await page.locator('#ios .btn').getAttribute('href'), app);
  await page.locator('#ios a[href="/pricing/"]').click();
  await page.waitForURL('**/pricing/');
  await page.locator('.chapter-nav a[href="#yearly"]').click();
  await page.waitForURL('**/pricing/#yearly');
  assert(await page.locator('#yearly').isVisible());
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

async function screensCost(browser) {
  const page = await preview(browser, 320);
  await page.goto('/screens-5-alternative/#cost-calculator');
  const box = page.locator('#screens-cost');
  const input = box.getByLabel('Paid months', { exact: false });
  const result = box.locator('output');
  assert.equal(await input.inputValue(), '14');
  assert.deepEqual(await box.locator('dd:visible').allTextContents(), ['$69.86', '$59.98', '$249.99', '$39.97']);
  for (const [months, total] of [[6, '$29.94'], [7, '$29.99'], [98, '$249.90'], [99, '$249.99']]) {
    await input.fill(String(months));
    assert((await result.innerText()).includes(total));
    assert(await box.evaluate(el => el.scrollWidth <= el.clientWidth));
  }
  for (const invalid of ['', '0', '2.5', '121']) {
    await input.fill(invalid);
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    assert(await box.locator('dl').isHidden());
    assert.match(await result.innerText(), /whole number/);
  }
  await input.fill('12');
  assert.equal(await box.locator('dd:visible').count(), 3);
  assert.match(await result.innerText(), /Annual/);
  await page.close();

  const plain = await preview(browser, 390, false);
  await plain.goto('/screens-5-alternative/#cost-calculator');
  assert(await plain.locator('#screens-cost').isHidden());
  assert.match(await plain.locator('#cost-calculator + p').innerText(), /\$39\.97/);
  assert(await plain.locator('#which-screens-5-plan-costs-less').isVisible());
  await plain.close();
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
    await screensCost(browser);
    await lessons(browser);
    assert.deepEqual(errors, []);
    console.log('OK: guide search, pricing calculator, jump links, no-JS fallback, screenshot zoom, App Store links and plan details, comparison and both videos');
  } finally {
    await browser.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
