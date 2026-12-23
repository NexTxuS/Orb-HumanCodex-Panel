// Run: node --test tests/launcher.test.cjs
// Requires a locally installed Playwright and Chromium, not runtime dependencies.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const pageURL = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

test('launcher works in Chromium without connecting to any AI provider', async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  try {
    const context = await browser.newContext();
    const requests = [];
    await context.route('https://**/*', route => {
      requests.push(route.request().url());
      return route.fulfill({contentType: 'text/html', body: '<title>Mock provider</title>'});
    });
    const page = await context.newPage();
    await page.goto(pageURL);
    assert.equal(await page.locator('iframe').count(), 0);
    assert.equal(await page.locator('a[data-mini]').count(), 6);
    assert.equal(requests.length, 0);
    for (const link of await page.locator('nav a').all()) {
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
      assert.match(await link.getAttribute('href'), /^https:\/\//);
    }
    for (const name of ['Echo', 'Pontus', 'Claude', 'Gemini', 'Grok', 'DeepSeek']) {
      const popupPromise = context.waitForEvent('page');
      const link = page.getByRole('link', {name: 'Open ' + name + ' in a mini window'});
      const expected = await link.getAttribute('href');
      await link.click();
      const popup = await popupPromise;
      await popup.waitForURL(expected);
      assert.equal(await popup.evaluate(() => window.opener === null), true);
      assert.equal(await popup.evaluate(() => document.referrer), '');
      await popup.close();
    }
    const fallbackPromise = context.waitForEvent('page');
    await page.getByRole('link', {name: 'Open Echo in a regular tab'}).click();
    const fallback = await fallbackPromise;
    await fallback.waitForURL('https://chatgpt.com/');
    assert.equal(await fallback.evaluate(() => window.opener === null), true);
    await fallback.close();
    await page.setViewportSize({width: 320, height: 720});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.evaluate(() => window.open = () => {throw new Error('simulated popup error')});
    const exceptionPromise = context.waitForEvent('page');
    await page.getByRole('link', {name: 'Open Echo in a mini window'}).click();
    const exceptionFallback = await exceptionPromise;
    await exceptionFallback.waitForURL('https://chatgpt.com/');
    await exceptionFallback.close();
    const noJS = await browser.newContext({javaScriptEnabled: false});
    await noJS.route('https://**/*', route => route.fulfill({body: 'Mock'}));
    const plain = await noJS.newPage();
    await plain.goto(pageURL);
    const plainPromise = noJS.waitForEvent('page');
    await plain.getByRole('link', {name: 'Open Echo in a mini window'}).click();
    const plainPopup = await plainPromise;
    await plainPopup.waitForURL('https://chatgpt.com/');
    await noJS.close();
    await context.close();
  } finally { await browser.close(); }
});
