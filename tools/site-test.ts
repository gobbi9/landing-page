import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { launch } from './browser.ts';
import { testArchive } from './old-test.ts';
import { address, routes, languages, page as renderPage, type Language } from './pages.ts';
import { preview } from './preview.ts';
import { revision } from './revision.ts';

const version = revision();

const views = ['rio', 'braunschweig', 'karlsruhe'].flatMap(city => [city, `${city}-tall`, `places/${city}`]);
const photos = ['then', 'braunschweig', 'now'].flatMap(name => [`portraits/${name}`, `portraits/${name}-small`]);
const pages = ['index.html', 'de/index.html', 'cv/index.html', 'de/cv/index.html', 'stack/index.html', 'de/stack/index.html'];
const fonts: Record<string, string> = {
  'old/icons.woff2': '2adefcbc041e7d18fcf2d417879dc5a09997aa64d675b7a3c4b6ce33da13f3fe',
  'old/roboto-light.woff2': '94a0ac8d73bb60a9cbe27a4fa36669104f6ffa37c8ff2df29313a6c0d3b64a75',
  'old/roboto-medium.woff2': '1cd5c4b37938d932110ec043ce1cc766d18cacf7a4e7cffa6a539855d5bdc08d',
  'old/roboto.woff2': 'b5c9c23bd12593523a46d79dd0aee80e3226bbde4c9ac05fc30a95e2c1510de0',
};
const archive = ['index.html', 'de/index.html', 'pt/index.html', 'old.js', 'old.css', 'fonts.txt', 'portrait.webp',
  'itbi.webp', 'cg.webp', 'cv.webp', 'itbi-detail.webp', 'cg-detail.webp', 'cv-detail.webp'].map(file => 'old/' + file);
const expected = [...pages, ...archive, ...Object.keys(fonts), ...[...views, ...photos].map(file => `${file}.webp`),
  'site.css', 'version.json', 'theme.js', 'favicon.svg', 'journey.js', 'language.js', 'robots.txt', 'llms.txt', 'sitemap.xml'];

async function audit(): Promise<void> {
  const tracked = execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0');
  assert(!tracked.some(file => /\.(pdf|docx?|odt)$|(?:^|\/)(?:pdf|certificates)\//i.test(file)), 'Private document in the Git index');
  const files = await readdir('dist', { recursive: true, withFileTypes: true });
  const names = files.filter(file => !file.isDirectory()).map(file => `${file.parentPath}/${file.name}`.slice(5));
  assert.deepEqual(names.sort(), expected.sort(), 'Unexpected public files');
  for (const file of files) assert(!file.isSymbolicLink());
  for (const name of names) {
    const bytes = await readFile(`dist/${name}`);
    if (name.endsWith('.woff2')) {
      assert.equal(createHash('sha256').update(bytes).digest('hex'), fonts[name], `Unreviewed font: ${name}`);
      continue;
    }
    if (name.endsWith('.webp')) {
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      for (let i = 12; i < bytes.length;) {
        const chunk = bytes.toString('ascii', i, i + 4);
        // Chromium includes its display color profile on canvas exports only.
        const colorProfile = chunk === 'ICCP' && !name.startsWith('portraits/') && !name.startsWith('old/');
        assert(colorProfile || ['VP8 ', 'VP8L', 'VP8X', 'ALPH'].includes(chunk), `Unexpected image metadata in ${name}`);
        const size = bytes.readUInt32LE(i + 4);
        i += 8 + size + size % 2;
      }
      continue;
    }
    const text = bytes.toString();
    if (name === 'version.json') assert.deepEqual(JSON.parse(text), version);
    for (const match of text.matchAll(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi)) {
      assert(match[0] === 'g@gobbi.info', `Unapproved address in ${name}`);
    }
    assert(!/tel:|telephone|op:\/\/|\/Users\/|cv-\d{4}|\.pdf\b|portrait-young|profile-picture|https?:\/\/jobs\.|Gobbi [a-z]{2,3} [A-Z]\w+|Hohenschwangau|bavaria/i.test(text), `Private material in ${name}`);
    if (!name.endsWith('.js') && !name.endsWith('.css')) {
      // The Rio photographer's Flickr URL contains a ten-digit photo ID.
      const content = text.replace('href="https://www.flickr.com/photos/41919410@N07/9125835499/"', '').replace(version.commit, '');
      assert(!/\+?\d(?:[\s()./-]*\d){9,}/.test(content), `Check long number in ${name}`);
    }
  }
  for (const file of ['llms.txt', 'sitemap.xml']) {
    const text = await readFile(`dist/${file}`, 'utf8');
    assert(!text.includes('/old/'), 'Leave the Easter egg out of discovery files');
    for (const route of routes) for (const lang of languages) assert(text.includes('https://gobbi.info' + address(route, lang)));
  }
  const fixture = 'https://github.com/example/site';
  for (const route of routes) for (const lang of languages) {
    const html = renderPage(route, lang, version, fixture);
    assert(html.includes(`class="source" href="${fixture}"`));
    assert(!/API[ -](cost|Kosten)|\bUSD\b/i.test(html), `Billing details on ${lang} ${route}`);
    assert(renderPage(route, lang, version).includes('class="source" href="https://github.com/gobbi9/landing-page"'));
    assert(!renderPage(route, lang, version, '').includes('class="source"'));
  }
  assert.throws(() => renderPage('/', 'en', version, 'https://example.com/not-github'));
  console.log('Release allowlist, contact privacy, WebP metadata, discovery and conditional source links OK');
}

async function layout(page: Page): Promise<void> {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow: ${page.url()}`);
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(await page.locator('img:not([alt]), img[alt=""]').count(), 0);
}

async function metadata(page: Page, lang: Language, route: typeof routes[number]): Promise<void> {
  await layout(page);
  assert.equal(await page.locator('html').getAttribute('lang'), lang);
  const repository = process.env.PUBLIC_SOURCE_URL ?? 'https://github.com/gobbi9/landing-page';
  const source = page.locator('footer a.source');
  if (repository) {
    assert.equal(await source.getAttribute('href'), repository);
    assert(await source.isVisible());
    assert((await source.innerText()).includes(lang === 'de' ? 'Quellcode auf GitHub' : 'Source on GitHub'));
  } else {
    assert.equal(await source.count(), 0);
  }
  for (const field of ['commit', 'tag', 'dirty'] as const) {
    assert.equal(await page.locator(`meta[name="git-${field}"]`).getAttribute('content'), String(version[field] ?? ''));
  }
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://gobbi.info' + address(route, lang));
  for (const l of [...languages, 'x-default']) {
    const url = await page.locator(`link[hreflang="${l}"]`).getAttribute('href');
    assert.equal(url, 'https://gobbi.info' + address(route, l === 'de' ? l : 'en'));
  }
  const person = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  assert.equal(person.email, 'g@gobbi.info');
  assert.equal(person.name, 'Guilherme Gobbi');
  assert.equal(await page.locator('link[rel=icon]').getAttribute('href'), '/favicon.svg');
  if (route === '/cv/') {
    assert.equal(await page.locator('.resume section:first-of-type article').count(), 8);
    for (const fact of ['SoftDeCC', 'CAPGov', '2014', 'CEFET/RJ', 'DUX Healthcare']) {
      assert((await page.locator('.resume').innerText()).includes(fact));
    }
  }
  assert.equal(person.jobTitle, lang === 'en' ? 'Software developer' : 'Softwareentwickler');
  assert.equal(await page.locator('.languages [aria-current]').getAttribute('hreflang'), lang);
  if (route === '/') {
    const headline = lang === 'en' ? 'Full-stack & cloud engineering' : 'Fullstack & Cloud-Betrieb';
    assert.equal((await page.locator('h1').innerText()).replace(/\s+/g, ' '), headline);
    assert((await page.title()).includes(headline));
    assert.match(await page.locator('.opening').innerText(), /React[ -]frontends/i);
    assert.equal(await page.locator('img[src^="/places/"]').count(), 0, 'Reference photos must not be used on the portfolio');
    assert.equal(await page.locator('a[href^="mailto:"]').getAttribute('href'), 'mailto:g@gobbi.info');
    assert.equal(await page.locator('.email').innerText(), 'g@gobbi.info');
  } else {
    assert.equal(await page.locator('canvas, script[src="/journey.js"]').count(), 0);
  }
}

async function checkStills(page: Page): Promise<void> {
  await page.locator('.still').first().waitFor({state: 'visible'});
  assert.equal(await page.locator('html.loading, html.skeleton').count(), 0);
  assert(await page.locator('canvas').isHidden());
  const pictures = page.locator('.still img, .portraits img');
  assert.equal(await pictures.count(), 6);
  for (const photo of await pictures.all()) {
    assert(await photo.isVisible());
    await photo.scrollIntoViewIfNeeded();
    await photo.evaluate(node => (node as HTMLImageElement).decode());
  }
  assert.equal(await page.locator('.portraits figcaption:visible').count(), 3);
  assert.equal(await page.locator('.portraits figure[aria-hidden]').count(), 0);
}

async function checkStartup(page: Page, base: string, lang: Language): Promise<void> {
  let resume!: () => void;
  const pending = new Promise<void>(resolve => { resume = resolve; });
  await page.route('**/journey.js', async route => {
    await pending;
    await route.continue();
  }, {times: 1});
  const url = base + address('/', lang);
  const portraits = page.locator('.portraits');
  const geometry = () => page.locator('.signature, .languages, .opening h1, .actions, canvas, .art-controls, #experience')
    .evaluateAll(nodes => nodes.map(node => {
      const {x, y, width, height} = node.getBoundingClientRect();
      return {x, y, width, height};
    }));
  let initial;
  try {
    await page.goto(url, {waitUntil: 'commit'});
    await page.locator('.then img').evaluate(img => (img as HTMLImageElement).decode());
    await page.locator('.now').waitFor({state: 'attached'});
    assert.equal(await portraits.locator('figcaption:visible').count(), 1);
    assert.equal(await portraits.evaluate(node => node.clientWidth), await page.locator('.then').evaluate(node => node.clientWidth));
    assert(await page.locator('canvas').isVisible());
    assert(await page.locator('.art-controls button').isHidden());
    assert(await page.locator('.opening h1').evaluate(node => getComputedStyle(node).backgroundImage !== 'none'));
    initial = await geometry();
    if (lang === 'de') {
      // The copy becomes readable even when the script is still in flight.
      await page.waitForFunction(() => getComputedStyle(document.querySelector('h1')!).backgroundImage === 'none');
      assert.deepEqual(await geometry(), initial);
    }
  } finally {
    resume();
  }
  await page.locator('.painting .then[aria-hidden="false"]').waitFor();
  await page.waitForLoadState('domcontentloaded');
  assert.equal(await page.locator('html.loading, html.skeleton').count(), 0);
  assert(await page.locator('.art-controls button').isVisible());
  assert.deepEqual(await geometry(), initial, 'The first painting moved the page');
  await page.route('**/journey.js', route => route.abort());
  await page.reload();
  await checkStills(page);
}

async function renderAt(page: Page, id: string): Promise<void> {
  await page.evaluate(id => document.querySelector(id)!.scrollIntoView(), id);
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
}

async function review(page: Page, base: string, width: number, lang: Language): Promise<void> {
  await page.goto(`${base}/?lang=${lang}`);
  await page.locator('body.painting').waitFor();
  await metadata(page, lang, '/');
  const prefix = `proof-frames/site-${width}-${lang}`;
  const box = await page.locator('.actions').boundingBox();
  assert(box && box.y + box.height <= page.viewportSize()!.height, `Intro links offscreen at ${width} ${lang}`);
  await page.screenshot({path: `${prefix}.png`});
  const replay = page.locator('.art-controls button');
  await replay.press('Enter');
  await page.waitForFunction(() => {
    const value = document.querySelector<HTMLElement>('.landscape')!.style.getPropertyValue('--progress');
    return parseFloat(value) > .2 && parseFloat(value) < 12;
  });
  await replay.press('Escape');
  await page.locator('.art-controls button:not(.playing)').waitFor();
  await page.locator('.actions a[href="#work"]').press('Enter');
  await page.waitForURL(url => url.hash === '#work');
  await page.locator('.braunschweig.revealed').waitFor();
  assert.deepEqual(await page.locator('.portraits figcaption:visible').allTextContents(), ['2017']);
  assert.equal(await page.locator('.braunschweig').getAttribute('aria-hidden'), 'false');
  assert.equal(await page.locator('.now').getAttribute('aria-hidden'), 'true');
  assert.equal(await page.locator('.location').innerText(), 'Braunschweig');
  assert((await page.locator('#work').innerText()).includes('JITpay'));
  await page.screenshot({path: `${prefix}-work.png`});
  await renderAt(page, '#contact');
  assert.equal(await page.locator('.now').getAttribute('aria-hidden'), 'false');
  assert.equal(await page.locator('.now figcaption').innerText(), lang === 'de' ? 'Heute' : 'Now');
  assert.equal(await page.locator('.location').innerText(), 'Karlsruhe');
  assert(await page.locator('canvas').evaluate(node => {
    const box = node.getBoundingClientRect();
    return box.top >= 0 && box.bottom <= innerHeight;
  }), 'Canvas left the viewport');
  await page.screenshot({path: `${prefix}-contact.png`});
  await renderAt(page, '#work');
  assert.equal(await page.locator('.braunschweig').getAttribute('aria-hidden'), 'false');
  assert.equal(await page.locator('.now img').evaluate(node => getComputedStyle(node).clipPath), 'inset(100%)');
  await renderAt(page, '#experience');
  assert.equal(await page.locator('.timeline li').count(), 8);
  assert.equal(await page.locator('.then').getAttribute('aria-hidden'), 'false');
  assert.equal(await page.locator('.braunschweig img').evaluate(node => getComputedStyle(node).clipPath), 'inset(100%)');
  assert.equal(await page.locator('.location').innerText(), 'Rio de Janeiro');
  await layout(page);
  await renderAt(page, '#top');
  await page.locator('#theme').press('Enter');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.screenshot({path: `${prefix}-dark.png`});
  await page.locator('.actions .primary').click();
  await metadata(page, lang, '/cv/');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.screenshot({path: `${prefix}-cv.png`});
  await page.locator('#theme').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
}

await audit();
await mkdir('proof-frames', {recursive: true});
const server = preview().listen(0, '127.0.0.1');
await once(server, 'listening');
const socket = server.address();
assert(socket && typeof socket !== 'string');
const base = `http://127.0.0.1:${socket.port}`;
const browser = await launch();
const errors: string[] = [];
try {
  await testArchive(browser, base, version);
  for (const [width, height, lang] of [[390, 844, 'de'], [1440, 900, 'en'], [844, 390, 'en']] as const) {
    const startup = await browser.newPage({viewport: {width, height}, reducedMotion: 'no-preference'});
    startup.setDefaultTimeout(8000);
    await checkStartup(startup, base, lang);
    await startup.close();
  }
  console.log('Stable loading skeleton, delayed script, single portrait and static fallback OK');
  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900], [320, 568], [844, 390]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 900 });
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => errors.push(e.message));
    for (const lang of languages) await review(page, base, width, lang);
    console.log(width, 'px: EN/DE layout, contact, keyboard and portrait reversal OK');
    await page.close();
  }
  const page = await browser.newPage({colorScheme: 'dark'});
  page.setDefaultTimeout(8000);
  const manifest = await page.request.get(`${base}/version.json`);
  assert.deepEqual(await manifest.json(), version);
  await page.goto(`${base}/?ref=cv&lang=en#contact`);
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.locator('.now.revealed').waitFor();
  await page.locator('a[hreflang=de]').press('Enter');
  await page.waitForURL(`${base}/?ref=cv&lang=de#contact`);
  await page.locator('.now.revealed').waitFor();
  await page.reload();
  await page.locator('.now.revealed').waitFor();
  await page.locator('#contact .note a').click();
  await page.waitForURL(`${base}/stack/?ref=cv&lang=de`);
  await metadata(page, 'de', '/stack/');
  assert.equal(await page.locator('.comparison img[src^="/places/"]').count(), 3);
  await page.screenshot({path: 'proof-frames/stack-de.png'});
  await page.locator('footer a').first().click();
  await page.waitForURL(`${base}/?ref=cv&lang=de`);
  await page.goBack();
  await metadata(page, 'de', '/stack/');
  await page.goBack();
  await page.locator('.now.revealed').waitFor();
  await page.locator('canvas').evaluate(node => (node as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await checkStills(page);
  await page.close();
  for (const mode of ['no-js', 'no-gl', 'reduced']) {
    const fallback = await browser.newPage({viewport: {width: 390, height: 844}, javaScriptEnabled: mode !== 'no-js', reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference'});
    fallback.setDefaultTimeout(8000);
    if (mode === 'no-gl') await fallback.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    for (const lang of languages) {
      await fallback.goto(base + address('/', lang));
      await metadata(fallback, lang, '/');
      await checkStills(fallback);
      await fallback.locator('.actions .primary').click();
      await metadata(fallback, lang, '/cv/');
      await fallback.locator('footer a').first().click();
      await metadata(fallback, lang, '/stack/');
      await fallback.locator('footer a').first().click();
      await metadata(fallback, lang, '/');
    }
    if (mode === 'no-js') {
      for (const path of routes) for (const [query, expected] of [
        ['lang=de&lang=en','de'], ['lang=DE','en'], ['lang=&lang=de','en'], ['lang=de','de'], ['lang=fr','en'], ['lang=en&lang=de','en'],
      ] as const) {
        await fallback.goto(`${base}${path}?${query}`);
        await metadata(fallback, expected, path);
      }
    }
    await fallback.close();
  }
  assert.deepEqual(errors, []);
  console.log('Language queries, links, history, metadata and all fallback modes OK');
} finally {
  await browser.close();
  server.close();
}
