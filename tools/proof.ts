import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from 'playwright';
import { launch } from './browser.ts';

const url = pathToFileURL(resolve('proof-frames/proof/index.html')).href;
const browser = await launch();
const errors: string[] = [];
const sizes = [[390, 844], [768, 1024], [1440, 900]];
const stops = [0, 6, 14, 16, 18, 25, 37, 44, 47, 50, 56, 59, 65, 75, 77, 84, 90, 100];
await mkdir('proof-frames', { recursive: true });

async function move(page: Page, percent: number): Promise<void> {
  await page.evaluate(value => {
    scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * value / 100);
  }, percent);
  await page.waitForFunction(p => document.querySelector('output')?.value === `${p}%`, percent);
}

async function stills(page: Page): Promise<void> {
  await page.locator('canvas').waitFor({ state: 'hidden' });
  await page.locator('img').first().waitFor();
  assert(await page.evaluate(async () => {
    const images = Array.from(document.images);
    await Promise.all(images.map(i => i.decode()));
    return images.length === 3 && images.every(i => i.naturalWidth && i.clientWidth);
  }));
}

async function checkDryBackground(page: Page, start: number, end: number, x: number, y: number): Promise<void> {
  const sheet = await page.locator('canvas').boundingBox();
  assert(sheet);
  const clip = { x: sheet.x + sheet.width*x, y: sheet.y + sheet.height*y,
    width: sheet.width*.115, height: sheet.height*.058 };
  await move(page, start);
  const before = await page.screenshot({ clip });
  await move(page, end);
  assert(before.equals(await page.screenshot({ clip })), `Background repainted at ${start}–${end}%`);
}

async function scrollBothWays(page: Page, mobile: boolean): Promise<void> {
  const session = await page.context().newCDPSession(page);
  for (const direction of [1, -1]) {
    const before = await page.evaluate(() => scrollY);
    if (mobile) {
      const touch = (y: number): { x: number; y: number } => ({ x: 190, y });
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch(410)] });
      for (let step = 1; step <= 6; step++) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [touch(410 - direction * step * 43)] });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.mouse.wheel(0, direction * 250);
    }
    await page.waitForFunction(([y, sign]) => (scrollY - y) * sign > 80, [before, direction]);
    await page.evaluate(() => new Promise<void>(done => {
      let last = scrollY;
      function settle(): void {
        if (last === scrollY) return done();
        last = scrollY;
        requestAnimationFrame(settle);
      }
      requestAnimationFrame(settle);
    }));
  }
  await session.detach();
}

async function review(width: number, height: number): Promise<void> {
  const mobile = width === 390;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error' || msg.text().includes('Using the still')) errors.push(msg.text()); });
  await page.goto(url);
  const canvas = page.locator('canvas');
  await canvas.waitFor();
  const images = new Map<number, Buffer>();
  for (const p of stops) {
    await move(page, p);
    images.set(p, await page.screenshot({ path: `proof-frames/${width}-${p}.png` }));
  }
  for (const p of stops.slice(0, -1).reverse()) {
    await move(page, p);
    assert((await page.screenshot()).equals(images.get(p)!), `Reversal changed ${width} at ${p}%`);
  }
  // Roof and lawn samples outside the foreground outlines must already be dry.
  await checkDryBackground(page, 47, 65, .09, .31);
  await checkDryBackground(page, 77, 100, .62, .852);
  await move(page, 0);
  const play = page.getByRole('button');
  await play.click();
  await page.waitForFunction(() => document.querySelector('input')!.valueAsNumber >= 2);
  await play.click();
  await page.locator('body:not(.playing)').waitFor();
  const paused = await page.evaluate(() => scrollY);
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  assert.equal(await page.evaluate(() => scrollY), paused);
  await move(page, 50);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('output')?.value === '50%');
  assert((await page.screenshot()).equals(images.get(50)!), `Reload changed ${width} midpoint`);
  await play.click();
  await page.locator('body.playing').waitFor();
  await scrollBothWays(page, mobile);
  assert.equal(await page.locator('body.playing').count(), 0, 'Manual scroll did not interrupt playback');
  await page.locator('input').press('End');
  await page.waitForFunction(() => document.querySelector('output')?.value === '100%');
  await page.locator('input').press('Home');
  await page.waitForFunction(() => !scrollY);
  const times = await page.evaluate(async () => {
    const ticks: number[] = [];
    for (let i = 0; i < 22; i++) {
      scrollTo(0, (.24 + i / 40) * (document.documentElement.scrollHeight - innerHeight));
      await new Promise(requestAnimationFrame);
      ticks.push(performance.now());
    }
    return ticks.slice(2).map((t, i) => t - ticks[i + 1]).sort((a, b) => a - b);
  });
  console.log(width, 'px: reversible, play/pause, manual scroll, reload and keyboard OK; median frame interval (ms)', times[10].toFixed(1));
  await canvas.evaluate(node => (node as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await stills(page);
  await page.close();
}

try {
  for (const [width, height] of sizes) await review(width, height);
  for (const mode of ['no-js', 'reduced', 'no-gl']) {
    const page = await browser.newPage({ javaScriptEnabled: mode !== 'no-js', reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
    if (mode === 'no-gl') await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(url);
    await stills(page);
    await page.close();
    console.log(mode, 'all three stills visible');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
