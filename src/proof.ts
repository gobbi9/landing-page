import { painting } from './painting.ts';
import { clamp } from './art/brush.ts';

const canvas = document.querySelector('canvas')!;
const range = document.querySelector('input')!;
const position = document.querySelector('output')!;
const place = document.querySelector<HTMLElement>('#place')!;
const hint = document.querySelector<HTMLElement>('#hint')!;
const play = document.querySelector('button')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const distance = (): number => document.documentElement.scrollHeight - innerHeight;
let scene: ReturnType<typeof painting> | undefined;
let frame = 0;
let playingSince: number | undefined;
const duration = 38_000;

function pause(): void {
  if (playingSince === undefined) return;
  playingSince = undefined;
  schedule();
}

function fallback(): void {
  pause();
  cancelAnimationFrame(frame);
  frame = 0;
  scene?.dispose();
  scene = undefined;
  document.body.classList.remove('live', 'start', 'return', 'playing');
  canvas.hidden = true;
}

function update(now: number): void {
  frame = 0;
  if (document.hidden || canvas.hidden) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const scale = Math.min(devicePixelRatio, Math.sqrt(2_800_000 / (w * h)));
  const width = Math.round(w * scale), height = Math.round(h * scale);
  const length = Math.max(distance(), 1);
  if (playingSince !== undefined) {
    const playback = clamp((now - playingSince) / duration);
    scrollTo(0, length * playback);
    if (playback === 1) playingSince = undefined;
    else schedule();
  }
  const p = clamp(scrollY / length);
  try {
    if (!scene || canvas.width !== width || canvas.height !== height) {
      scene?.dispose();
      canvas.width = width;
      canvas.height = height;
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
      if (!gl) return fallback();
      scene = painting(gl);
    }
    scene.draw(p);
  } catch (error) {
    console.warn('Using the still illustrations', error);
    return fallback();
  }
  const percent = Math.round(p * 100);
  range.valueAsNumber = p * 100;
  range.style.setProperty('--travel', `${p * 100}%`);
  if (position.value !== `${percent}%`) position.value = `${percent}%`;
  place.textContent = p < .404 ? 'Rio de Janeiro' : p < .54 ? 'Atlantic crossing' : p < .8 ? 'Braunschweig' : 'Karlsruhe';
  const playing = playingSince !== undefined;
  const start = p === 0 && !playing;
  play.textContent = playing ? 'Pause' : start ? 'Play painting' : p === 1 ? 'Replay' : 'Play';
  hint.textContent = p === 1 ? 'Return to Rio' : 'Scroll to paint';
  document.body.classList.toggle('start', start);
  document.body.classList.toggle('playing', playing);
  document.body.classList.toggle('return', p === 1);
}

function schedule(): void {
  if (!frame && !canvas.hidden && !document.hidden) frame = requestAnimationFrame(update);
}

function start(): void {
  if (reduced.matches) return fallback();
  document.body.classList.add('live');
  canvas.hidden = false;
  schedule();
}

play.addEventListener('click', () => {
  if (playingSince !== undefined) return pause();
  const p = clamp(scrollY / Math.max(distance(), 1));
  playingSince = performance.now() - (p === 1 ? 0 : p * duration);
  schedule();
});
range.addEventListener('input', () => {
  pause();
  scrollTo(0, distance() * range.valueAsNumber / 100);
});
addEventListener('wheel', pause, { passive: true });
addEventListener('pointerdown', event => { if (event.target !== play) pause(); });
addEventListener('keydown', event => {
  if (event.target !== play || !['Enter', ' '].includes(event.key)) pause();
});
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  fallback();
});
canvas.addEventListener('webglcontextrestored', start);
reduced.addEventListener('change', start);
new ResizeObserver(schedule).observe(canvas);
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else schedule();
});
start();
