import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import type { Revision } from './revision.ts';

async function shortcut(page: Page, base: string): Promise<void> {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto(base + '/');
  assert(!requests.some(url => url.includes('/old/')), 'No archive assets on the main site');

  await page.evaluate(() => {
    const input = document.createElement('input');
    const editable = document.createElement('div');
    editable.contentEditable = 'true';
    document.body.append(input, editable);
    input.focus();
  });
  await page.keyboard.type('old');
  assert.equal(await page.locator('body > input').inputValue(), 'old');
  await page.locator('body > [contenteditable]').focus();
  await page.keyboard.type('old');
  assert.equal(await page.locator('body > [contenteditable]').innerText(), 'old');
  await page.evaluate(() => document.querySelectorAll('body > input, body > [contenteditable]').forEach(node => node.remove()));
  await page.keyboard.type('oxld');
  await page.keyboard.press('Alt+o');
  await page.keyboard.type('ld');
  assert.equal(page.url(), base + '/');
  await page.keyboard.type('old');
  await page.waitForURL(base + '/old/');
  await page.goBack();
  await page.waitForURL(base + '/');

  for (const [from, to] of [['/cv/', '/old/'], ['/stack/?lang=de', '/old/de/']]) {
    await page.goto(base + from);
    await page.keyboard.type('OLD');
    await page.waitForURL(base + to);
  }
}

async function archive(page: Page, base: string, version: Revision): Promise<void> {
  const unexpected: string[] = [];
  page.on('request', request => {
    if (request.method() !== 'GET' || !request.url().startsWith(base + '/')) unexpected.push(request.url());
  });
  page.on('response', response => {
    if (response.status() >= 400) unexpected.push(response.url());
  });
  await page.goto(base + '/old');
  await page.waitForURL(base + '/old/');
  for (const [lang, width, path] of [['en', 1304, '/old/'], ['de', 320, '/old/de/'], ['pt', 390, '/old/pt/']] as const) {
    await page.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
    if (lang !== 'en') await page.locator(`footer a[hreflang="${lang}"]`).click();
    await page.waitForURL(base + path);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.equal(await page.locator('meta[name=git-commit]').getAttribute('content'), version.commit);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex,follow');
    assert.equal(await page.locator('footer [aria-current]').getAttribute('hreflang'), lang);
    assert.match(await page.locator('footer p').innerText(), /2017-2021/);
    assert.equal(await page.locator('[download], a[href*="/pdf/" i], a[href*=".pdf" i], embed, object, iframe').count(), 0);
    assert.equal(await page.locator('h1').innerText(), 'Guilherme Gobbi');
    assert.equal(await page.locator('.intro img').evaluate(image => (image as HTMLImageElement).naturalWidth), 510);
    assert.equal(await page.locator('#experience article').count(), 4);
    assert.equal(await page.locator('#education article').count(), 3);
    assert.equal(await page.locator('.skill').count(), 18);
    assert.equal(await page.locator('.interests li').count(), 9);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert(await page.evaluate(() => Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
      .every(link => document.getElementById(link.hash.slice(1)))));
    await page.screenshot({path: `proof-frames/old-${lang}.png`});

    if (width < 1000) {
      await page.locator('.compact summary').click();
      await page.keyboard.press('Escape');
      assert(!await page.locator('.compact[open]').count());
      await page.locator('.compact summary').click();
    }
    await page.locator('nav a[href="#portfolios"]:visible').click();
    await page.waitForURL(base + path + '#portfolios');
    assert(!await page.locator('.compact[open]').count());
    for (const [filter, expected] of [['1', ['itbi', 'cg']], ['2', ['cg', 'cv']], ['all', ['itbi', 'cg', 'cv']]] as const) {
      await page.locator(`[data-filter="${filter}"]`).click();
      assert.deepEqual(await page.locator('.project:visible').evaluateAll(nodes => nodes.map(node => node.id)), expected);
    }
    for (const id of ['itbi', 'cg', 'cv']) {
      await page.locator('#' + id).click();
      const dialog = page.locator('dialog[open]');
      await dialog.locator('img').evaluate(image => (image as HTMLImageElement).decode());
      assert.equal(await dialog.getAttribute('id'), id + '-details');
      assert(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth));
      if (id === 'itbi') await page.keyboard.press('Escape');
      else await dialog.locator('button').click();
      assert.equal(await dialog.count(), 0);
    }
    await page.locator('.award summary').first().press('Enter');
    assert(await page.locator('.award[open] p').isVisible());
    assert(await page.locator('#contact button').isDisabled());
    await page.locator('#contact input').first().press('Enter');
    await page.locator('#contact textarea').fill('old');
    assert.equal(page.url(), base + path + '#portfolios');
  }
  assert.deepEqual(unexpected, []);
  await page.locator('footer p a').click();
  await page.waitForURL(base + '/');
}

export async function testArchive(browser: Browser, base: string, version: Revision): Promise<void> {
  const errors: string[] = [];
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));
  await shortcut(page, base);
  await archive(page, base, version);
  await page.close();
  assert.deepEqual(errors, []);
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(base + '/old/pt/#experience');
  assert.equal(await staticPage.locator('#experience h2').textContent(), 'Experiência');
  assert(await staticPage.locator('#contact button').isDisabled());
  await staticPage.close();
  console.log('Archive shortcut, three languages, mobile navigation, filters, project details and offline form OK');
}
