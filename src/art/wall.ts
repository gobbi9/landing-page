import { Brush, type Frame, type Path, clamp, ease, mix, paint, random, seed } from './brush.ts';
import { street } from './rio.ts';

interface Span {
  x: number;
  width: number;
  roof: number;
  parapet: number;
  plaster: string;
}

export function spans(f: Frame): Span[] {
  const rhythm = [728, 690, 714, 672, 701, 734, 695];
  const fronts = ['#e9c292', '#c45d39', '#e7e4cf', '#f2ad4c', '#e5c9b5', '#89b6af', '#d9834a'];
  const width = 129 * f.wallScale;
  const n = Math.ceil(f.edge / width);
  return Array.from({ length: 2 * n + 1 }, (_, i) => {
    const x = (i - n - .5) * width, index = (i - n + 10) % 7;
    return {
      x, width, roof: rhythm[index], plaster: fronts[index],
      parapet: 675 + Math.abs(x - f.edge * .36) * .058,
    };
  });
}

export function housesAtWall(b: Brush, f: Frame): void {
  street(b, f, spans(f).map(s => [s.x, s.roof, s.width]));
}

// Sample by travelled distance within each matched run. Keeping each corner as an
// anchor prevents a battlement from turning into a ramp halfway through the crossing.
function sample(line: Path, count: number): Path {
  const lengths = [0];
  for (let i = 1; i < line.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  }
  let segment = 1;
  return Array.from({ length: count }, (_, i) => {
    const d = lengths.at(-1)! * i / (count - 1);
    while (lengths[segment] < d && segment < line.length - 1) segment++;
    const lo = lengths[segment - 1];
    const t = (d - lo) / (lengths[segment] - lo || 1);
    const [x, y] = line[segment - 1], [u, v] = line[segment];
    return [mix(x, u, t), mix(y, v, t)];
  });
}

function contour(span: Span, next: Span, t: number, scale: number): Path {
  const path: Path = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6, d = (i + 1) / 6;
    const x = span.x + span.width * a, u = span.x + span.width * d;
    const offset = i % 2 ? 17 * scale : 0;
    const y = mix(span.parapet, next.parapet, a) + offset;
    const v = mix(span.parapet, next.parapet, d) + offset;
    const roof = sample([[x, span.roof], [x + 3, span.roof - .9], [u, span.roof]], 6);
    const teeth = sample([[x, y], [u, v]], 6);
    roof.forEach(([rx, ry], j) => path.push([mix(rx, teeth[j][0], t), mix(ry, teeth[j][1], t)]));
  }
  return path;
}

export function wall(b: Brush, f: Frame, progress: number): void {
  const row = spans(f);
  let last: Path = [];
  for (const [i, span] of row.entries()) {
    // A growing vertical stroke must not change the random stream of the next house.
    b.roll = random(seed + 141 * (i + 1));
    const { x, width } = span;
    const across = clamp((x + width * .5 + f.edge) / f.width);
    const lag = .108 * across;
    const t = ease(.478 + lag, .592 + lag, progress);
    const light = ease(.4, .45, progress) * (1 - ease(.035, .105, Math.abs(progress - .443 - lag)));
    const top = contour(span, row[i + 1] ?? span, t, f.wallScale);
    const shape: Path = [...top, [x + width + 1, 914], [x - 1, 914]];
    b.tint(shape, span.plaster);
    b.tint(shape, '#ffd283', .91 * ease(.495 + lag, .605 + lag, progress));
    b.clip(shape, () => {
      for (let j = 0; j < 21; j++) b.dab(x + b.r(0, width), b.r(666, 858), 35, 21, b.pick([paint.paper, paint.umber, paint.tile]), b.r(.05, .17));
      b.tint([...top, [x + width, span.roof + 32], [x, span.roof + 91]], paint.sun, .62 * light);
      if (x < 0 && x + width > 0) {
        b.tint([[-104, 676], [78, 682], [34, 773], [-49, 797]], '#ffad35', .79, 7);
        b.dab(18, 729, 49, 47, '#ffde77', .68, -.3);
      }
    });
    for (let j = 0; j < 6; j++) {
      const [a, y] = top[j * 6], [d, v] = top[j * 6 + 5];
      b.tint([[a - 1, y - 4], [d + 1, v - 4], [d, v + 5], [a, y + 5]], paint.tile, .95);
      b.stroke(a - 2, y - 5, d + 2, v - 5, 2.1, paint.umber);
      b.stroke(a - 2, y - 3, d, v - 3, 1.65, paint.sun);
      for (let k = a + 2; k < d; k += 4) b.stroke(k, y - 3, k - 3, y + 2, 1.35, paint.umber);
      b.hatch(a + 1, y + 3, d - a, 8, 5, paint.umber, .65);
      b.stroke(a - 2, y - 2, d + 1, v - 2, 5.5, '#fff3b8', light);
    }
    b.line(top.map(([u, v]) => [u, v + 4]), 2.4);
    if (last.length) b.line([last.at(-1)!, top[0]], 2.6);
    last = top;
  }
}
