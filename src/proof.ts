import { painting } from './painting.ts';
import { clamp } from './art/brush.ts';

const canvas = document.querySelector('canvas')!;
const range = document.querySelector('input')!;
const position = document.querySelector('output')!;
const place = document.querySelector<HTMLElement>('#place')!;
const hint = document.querySelector<HTMLElement>('#hint')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const distance = (): number => document.documentElement.scrollHeight - innerHeight;
let scene: ReturnType<typeof painting> | undefined;
let frame = 0;

function fallback(): void {
  cancelAnimationFrame(frame);
  frame = 0;
  scene?.dispose();
  scene = undefined;
  document.body.classList.remove('live');
  canvas.hidden = true;
}

function update(): void {
  frame = 0;
  if (document.hidden || canvas.hidden) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const scale = Math.min(devicePixelRatio, Math.sqrt(2_800_000 / (w * h)));
  const width = Math.round(w * scale), height = Math.round(h * scale);
  const p = clamp(scrollY / Math.max(distance(), 1));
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
  range.valueAsNumber = percent;
  range.style.setProperty('--travel', `${percent}%`);
  position.value = `${percent}%`;
  place.textContent = p < .42 ? 'Rio de Janeiro' : p < .61 ? 'Atlantic crossing' : 'Hohenschwangau, Bavaria';
  hint.textContent = p === 1 ? 'Return to Rio' : 'Scroll to travel';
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

range.addEventListener('input', () => scrollTo(0, distance() * range.valueAsNumber / 100));
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  fallback();
});
canvas.addEventListener('webglcontextrestored', start);
reduced.addEventListener('change', start);
new ResizeObserver(schedule).observe(canvas);
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
document.addEventListener('visibilitychange', schedule);
start();
