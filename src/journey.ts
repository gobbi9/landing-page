import { painting } from './painting.ts';
import { clamp, mix, random, seed } from './art/brush.ts';


const landscape = document.querySelector<HTMLElement>('.landscape')!;
const canvas = landscape.querySelector('canvas')!;
const play = landscape.querySelector('button')!;
const place = landscape.querySelector<HTMLElement>('.location')!;
const sections = [...document.querySelectorAll<HTMLElement>('[data-paint]')];
const portraits = [...document.querySelectorAll<HTMLElement>('.portraits figure')];
const waterline = document.querySelector<HTMLElement>('.waterline')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const noise = random(seed);
const fibres = Array.from({ length: 51 }, () => (noise() - .5) * 5);
let scene: ReturnType<typeof painting> | undefined;

let frame = 0;
let anchors: { y: number; p: number }[] = [];
let playingSince: number | undefined;
let paused: number | undefined;
let previousPortrait = -1;
const duration = 38_000;

function portrait(p: number): void {
  // The two washes never overlap. Derive every layer from the timeline so
  // reverse scrolling and jumping straight to a city give the same result.
  const position = clamp((p - .404) / .152) + clamp((p - .724) / .152);
  if (position === previousPortrait) return;
  const edge = position % 1;
  const active = Math.round(position);
  if (active !== Math.round(previousPortrait)) {
    for (const [index, photo] of portraits.entries()) {
      photo.classList.toggle('revealed', index === active);
      photo.setAttribute('aria-hidden', String(index !== active));
    }
  }
  previousPortrait = position;
  for (let i = 1; i < portraits.length; i++) {
    if (i <= position) portraits[i].style.setProperty('--edge', 'none');
    else if (i >= position + 1) portraits[i].style.removeProperty('--edge');
  }
  if (edge === 0) {
    waterline.style.removeProperty('--edge');
    return;
  }
  const contour = fibres.map((offset, i) => -6 + 132 * edge - i * .4 + offset);
  const bank = (shift: number) => contour.map((x, i) => `${x + shift}% ${i * 2}%`);
  portraits[Math.ceil(position)].style.setProperty('--edge', `polygon(0% 0%,${bank(0)},0% 100%)`);
  waterline.style.setProperty('--edge', `polygon(${bank(1.7)},${bank(-2).reverse()})`);
}

function measure(): void {
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const limit = document.documentElement.scrollHeight - innerHeight;
  anchors = sections.map((section, i) => ({
    y: i ? Math.min(limit, Math.round(section.getBoundingClientRect().top + scrollY - padding)) : 0,
    p: Number(section.dataset.paint),
  }));
  schedule();
}

// Use the same pairs in both directions so playback and a direct chapter link
// land on the same brushstroke even when German text wraps differently.
function interpolate(value: number, from: 'p' | 'y', to: 'p' | 'y'): number {
  for (let i = 1; i < anchors.length; i++) {
    const a = anchors[i - 1], b = anchors[i];
    if (value <= b[from]) return mix(a[to], b[to], clamp((value - a[from]) / (b[from] - a[from] || 1)));
  }
  return anchors.at(-1)![to];
}

function manual(): void {
  playingSince = paused = undefined;
  schedule();
}

function fallback(): void {
  cancelAnimationFrame(frame);
  frame = 0;
  playingSince = paused = scene = undefined;
  previousPortrait = -1;
  landscape.hidden = true;
  document.body.classList.remove('painting');
  document.documentElement.classList.remove('loading');
  for (const photo of portraits) {
    photo.removeAttribute('aria-hidden');
    photo.classList.remove('revealed');
    photo.style.removeProperty('--edge');
  }
  waterline.style.removeProperty('--edge');
}

function update(time: number): void {
  frame = 0;
  if (document.hidden || landscape.hidden) return;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(devicePixelRatio, Math.sqrt(2_800_000 / (width * height)));
  let p = paused ?? interpolate(scrollY, 'y', 'p');
  if (playingSince !== undefined) {
    p = clamp((time - playingSince) / duration);
    scrollTo(0, interpolate(p, 'p', 'y'));
    if (p === 1) playingSince = undefined;
    else schedule();
  }
  try {
    if (!scene || canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
      scene?.dispose();
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
      if (!gl) return fallback();
      scene = painting(gl);
      document.documentElement.classList.remove('loading');
    }
    scene.draw(p, document.documentElement.dataset.theme === 'dark');
  } catch (error) {
    console.warn('Using the still illustrations', error);
    fallback();
    return;
  }
  portrait(p);
  const caption = p < .404 ? 'Rio de Janeiro' : p < .54 ? place.dataset.crossing : p < .8 ? 'Braunschweig' : 'Karlsruhe';
  if (place.textContent !== caption) place.textContent = caption!;
  landscape.style.setProperty('--progress', `${100 * p}%`);
  const playing = playingSince !== undefined;
  const label = playing ? play.dataset.pause : paused !== undefined ? play.dataset.resume : play.dataset.play;
  if (play.textContent !== label) play.textContent = label!;
  play.classList.toggle('playing', playing);
}

function schedule(): void {
  if (!frame && !landscape.hidden && !document.hidden) frame = requestAnimationFrame(update);
}

function start(): void {
  if (reduced.matches) {
    scene?.dispose();
    return fallback();
  }
  landscape.hidden = false;
  document.body.classList.add('painting');
  measure();
}

function pause(): void {
  if (playingSince === undefined) return;
  paused = clamp((performance.now() - playingSince) / duration);
  playingSince = undefined;
  schedule();
}

play.addEventListener('click', () => {
  if (playingSince !== undefined) return pause();
  playingSince = performance.now() - (paused ?? 0) * duration;
  paused = undefined;
  schedule();
});
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  fallback();
});
canvas.addEventListener('webglcontextrestored', start);
addEventListener('scroll', schedule, { passive: true });
addEventListener('wheel', manual, { passive: true });
addEventListener('pointerdown', event => { if (event.target !== play) manual(); });
addEventListener('keydown', event => {
  if (event.key === 'Escape') pause();
  else if (event.target !== play || !['Enter', ' '].includes(event.key)) manual();
});
addEventListener('hashchange', manual);
addEventListener('pageshow', measure);
addEventListener('resize', measure);
document.addEventListener('visibilitychange', () => document.hidden ? pause() : schedule());
reduced.addEventListener('change', start);
const observer = new ResizeObserver(measure);
for (const node of [canvas, ...sections]) observer.observe(node);
addEventListener('themechange', schedule);
start();
