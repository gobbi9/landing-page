import { Brush, type Frame, type Path, clamp, ease, paint, random, seed } from './brush.ts';
import { street } from './rio.ts';

interface Span {
  x: number;
  width: number;
  roof: number;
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
    };
  });
}

export function terraceDetails(b: Brush, f: Frame): void {
  street(b, f, spans(f).map(s => [s.x, s.roof, s.width]));
}

export function terraceFronts(b: Brush, f: Frame, progress: number): void {
  const row = spans(f);
  let last: Path = [];
  for (const [i, span] of row.entries()) {
    // Isolate the ink variation of adjacent houses.
    b.roll = random(seed + 141 * (i + 1));
    const { x, width, roof } = span;
    const across = clamp((x + width * .5 + f.edge) / f.width);
    const light = ease(.4, .44, progress) * (1 - ease(.02, .07, Math.abs(progress - .417 - .072 * across)));
    const top: Path = Array.from({ length: 36 }, (_, j) => [x + width * (Math.floor(j / 6) + (j % 6) / 5) / 6, roof - (j % 6 === 1 ? .9 : 0)]);
    const shape: Path = [...top, [x + width + 1, 914], [x - 1, 914]];
    b.tint(shape, span.plaster);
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
