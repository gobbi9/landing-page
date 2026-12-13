import { Brush, type Frame, type Path, paint } from './brush.ts';
import { bough, canopy, sky, tree, woodedRidge } from './air.ts';

const honey = '#f3bc60', gold = '#ffce72', cream = '#ffe6a8', shade = '#aa6a39';
const recess = '#363039';

export function highlands(b: Brush, f: Frame): void {
  sky(b, f, true);
  const e = f.edge + 20;
  woodedRidge(b, [[-e, 359], [-e * .91, 334], [-e * .76, 391], [-e * .52, 441], [0, 399], [e * .58, 474], [e * .77, 393], [e * .84, 402], [e, 352]], '#7e9fac', '#bdd3ca', 5);
  woodedRidge(b, [[-e, 464], [-e * .68, 528], [0, 638], [e * .73, 505], [e, 454]], '#44686a', '#69835f', 14);
}

export function masonry(b: Brush, x: number, y: number, w: number, h: number, density: number): void {
  for (let i = 0; i < density; i++) {
    const u = b.r(x, x + w), v = b.r(y, y + h);
    b.dab(u, v, b.r(2, 25), b.r(3, 18), b.pick([cream, '#c96826', '#88604c', paint.paper]), b.r(.03, .23));
    if (i % 4 === 0) b.line([[u - 11, v], [u + 5, v], [u + 4, v + 7], [u + 12, v + 7]], b.r(.48, 1.28), paint.umber, .45);
  }
}

function awning(b: Brush, x: number, y: number, w: number): void {
  b.tint([[x - 4, y], [x + w, y - 2], [x + w + 9, y + 24], [x + 3, y + 17]], paint.umber, .52);
  for (let i = 0; i < 10; i++) {
    const a = x + w * i / 10 - 2, d = w / 10 + .8;
    b.tint([[a, y], [a + d, y], [a + d - 2, y + 12], [a + d / 2 - 2, y + 15], [a - 2, y + 13]],
      i % 2 ? '#fff7df' : paint.cobalt);
  }
  b.line([[x - 4, y + 15], [x - 2, y - 1], [x + w, y - 1], [x + w - 2, y + 15]], 1.6);
  b.stroke(x - 5, y + 12, x + w, y + 12, .83);
}

function bay(b: Brush, x: number, y: number, w: number, h: number, canvas = false): void {
  const opening: Path = [[x, y + h], [x, y + 2], [x + 4, y - 2], [x + w - 5, y - 3], [x + w, y + 1], [x + w, y + h]];
  b.box(x - 5, y - 5, w + 10, h + 10, cream);
  b.tint(opening, recess);
  b.box(x + 4, y + h * .31, w - 7, h * .68, '#3b5664', .75);
  b.tint([[x + 4, y + 7], [x + w * .65, y + 7], [x + 4, y + h - 5]], '#afcbd2', .48);
  b.line(opening, 2.3);
  b.line([[x - 6, y + 6], [x - 5, y - 3], [x + 4, y - 8], [x + w - 3, y - 8], [x + w + 6, y - 4], [x + w + 7, y + 3]], 2.3, paint.umber);
  b.stroke(x + w * .49, y, x + w * .5, y + h, 2.2, cream);
  b.stroke(x + 2, y + h * .54, x + w, y + h * .54, 1.65, '#dba763');
  b.hatch(x, y - 3, w + 6, 8, 12);
  b.stroke(x - 6, y + h + 2, x + w + 7, y + h + 1, 3, paint.umber);
  b.stroke(x - 7, y + h + 5, x + w + 5, y + h + 4, 1.15);
  if (canvas) awning(b, x - 1, y - 3, w + 5);
}

function balcony(b: Brush, x: number, y: number, w: number): void {
  b.tint([[x, y], [x + w, y], [x + w + 17, y + 42], [x + 27, y + 24]], paint.umber, .54);
  for (let i = x + 4; i < x + w - 4; i += (w - 11) / 3) {
    b.tint([[i - 3, y + 1], [i + 11, y + 1], [i + 10, y + 23], [i + 6, y + 22], [i + 4, y + 12]], cream);
    b.line([[i - 3, y + 3], [i + 4, y + 14], [i + 6, y + 23], [i + 11, y + 23], [i + 11, y + 7]], 1.8);
  }
  b.box(x, y - 21, w, 26, cream);
  b.box(x + 2, y - 18, w - 4, 18, recess);
  for (let i = x + 3; i + 10 < x + w; i += 12) {
    b.line([[i, y - 16], [i + 10, y - 3], [i + 11, y - 16], [i, y - 2], [i, y - 16]], 2.5, cream);
  }
  b.line([[x - 3, y + 2], [x - 2, y - 21], [x + w + 1, y - 21], [x + w + 1, y + 6], [x - 4, y + 6]], 2.5);
  b.stroke(x - 3, y + 1, x + w + 3, y, 1.6);
  b.hatch(x + 4, y + 7, w - 5, 8, w / 3);
}

function crown(b: Brush, w: number, n: number, round: boolean): void {
  const bow = (u: number): number => round ? 13 * Math.pow(u / w * 2 - 1, 2) : 0;
  const step = w / n;
  b.box(0, 21, w, 48, gold);
  for (let j = 0; j < n; j++) {
    const x = j * step, y = bow(x), d = step * .6;
    b.tint([[x, y], [x + d, y - 1], [x + d, y + 21], [x + step, y + 22], [x + step, 46], [x, 46]], j === n - 1 && round ? '#cf914a' : gold);
    b.tint([[x + d - 5, y], [x + d + 1, y + 1], [x + d + 6, y + 23], [x + d - 4, y + 23]], paint.umber, .6);
    b.line([[x, y + 25], [x, y - 1], [x + d, y - 1], [x + d, y + 22], [x + step, y + 22]], 2.2);
    for (const [a, v, len] of [[x - 3, y, d + 5], [x + d, y + 22, step - d]]) {
      b.box(a, v - 4, len, 5, '#9c4226');
      b.stroke(a - 2, v - 4, a + len + 3, v - 5, 2);
      b.stroke(a - 2, v + 1, a + len + 1, v + 1, 1.75);
      for (let k = 1; k < len; k += 4) b.stroke(a + k, v - 5, a + k - 2, v + 1, 1.2, paint.sun);
    }
    if (!round) b.tint([[x + d, y + 3], [x + step - 4, 23], [x + step, 47], [x + d, 38]], shade, .54);
  }
  for (let i = 0; i < n * 2; i++) {
    const a = i * step * .5, y = bow(a) + 45, d = step * .5;
    b.tint([[a, y], [a + d, y], [a + d + 3, y + 20], [a + d * .4, y + 11], [a, y + 20]], shade, .83);
    b.line([[a, y + 15], [a + 1, y + 6], [a + 5, y], [a + d - 4, y], [a + d, y + 6], [a + d, y + 17]], 2.2, paint.umber);
    b.stroke(a + 2, y + 6, a + 3, y + 21, 3, cream);
  }
}

function tower(b: Brush, x: number, y: number, w: number, front = false): void {
  const h = 715 - y;
  b.place(x, y, 1, () => {
    const outline: Path = [[-6, h], [-5, h - 171], [2, h - 182], [3, 58], [-3, 50], [-4, 29], [w + 4, 31], [w + 3, 50], [w - 2, 59], [w - 1, h - 183], [w + 5, h - 174], [w + 7, h]];
    b.plane(outline, gold);
    b.clip(outline, () => {
      for (let i = 0; i < 5; i++) {
        b.box(w * (.51 + i * .087), 29, w, h, '#8c492e', .19);
        b.box(2, 46, w * b.r(.14, .51), h, '#fff1b6', .16);
      }
      masonry(b, 0, 34, w, h, 79);
      b.tint([[0, h - 178], [w, h - 178], [w, h - 130], [0, h - 158]], shade, .32, 3);
    });
    b.line(outline, 2.25);
    b.place(-5, 0, 1, () => crown(b, w + 10, 4, true));
    const level = h - 180;
    for (const offset of [-5, 1, 6]) b.line([[-8, level + 7 + offset], [w * .25, level + offset], [w * .72, level - 1 + offset], [w + 6, level + 5 + offset]], offset === 1 ? 4 : 1.55, offset === -5 ? cream : paint.umber);
    bay(b, w * .34, 94, 18, 25);
    if (front) {
      bay(b, 32, 168, 35, 56);
      balcony(b, 19, 226, 65);
      bay(b, 33, 281, 31, 52, true);
      bay(b, w * .37, level + 47, 16, 23);
    } else {
      bay(b, w * .32, 149, 25, 39, true);
      bay(b, w * .34, 211, 24, 40, true);
      bay(b, w * .34, level + 45, 17, 26);
    }
    b.hatch(w * .89, 80, w * .11, 39, 10, paint.umber);
    b.stroke(w - 5, 110, w - 5, level - 13, 1.5, paint.umber);
  });
}

function residence(b: Brush): void {
  b.plane([[-389, 330], [-97, 241], [374, 313], [377, 725], [-389, 715]], honey);
  b.plane([[-389, 330], [-105, 246], [-112, 715], [-388, 715]], cream, .67, 4);
  b.tint([[-74, 246], [-4, 261], [53, 430], [78, 700], [-68, 701]], paint.umber, .59, 6);
  masonry(b, -373, 345, 744, 340, 299);
  b.tint([[-131, 268], [-59, 218], [-1, 236], [2, 288], [97, 280], [206, 316]], '#504452');
  b.tint([[38, 291], [38, 255], [59, 242], [87, 252], [85, 287]], honey);
  b.line([[35, 256], [58, 241], [90, 252], [86, 289]], 3);
  b.stroke(55, 257, 55, 277, 5);
  b.stroke(66, 255, 65, 276, 5);
  b.place(-348, 320, 1, () => {
    crown(b, 253, 6, false);
    for (const x of [26, 78, 137, 190]) {
      bay(b, x + 4, 74, 16, 24);
      bay(b, x, 131, 26, 45, x < 90);
      bay(b, x, 222, 26, 49, true);
      bay(b, x + 5, 306, 15, 25);
    }
    b.stroke(3, 286, 209, 286, 2.7, paint.umber);
    balcony(b, 98, 281, 86);
  }, -.29);
  b.place(-62, 251, 1, () => {
    crown(b, 410, 10, false);
    for (const x of [39, 126, 164, 200, 266, 323]) bay(b, x, 78, 19, 24);
    for (const x of [31, 262, 321]) {
      bay(b, x, 140, 27, 46, true);
      bay(b, x, 229, 27, 48, true);
      bay(b, x, 326, 19, 28);
    }
    for (const x of [125, 158, 191]) {
      bay(b, x, 131, 27, 47, true);
      bay(b, x, 219, 29, 52, true);
    }
    b.line([[117, 136], [119, 122], [145, 113], [175, 111], [212, 117], [225, 130]], 4);
    b.line([[116, 131], [125, 117], [165, 104], [218, 116], [226, 133]], 1.8, paint.umber);
    b.tint([[110, 289], [246, 293], [265, 391], [157, 392]], paint.umber, .54);
    for (const x of [123, 175]) bay(b, x, 326, 39, 81);
    for (const x of [111, 165, 218]) {
      b.box(x, 291, 11, 122, cream);
      b.stroke(x, 293, x, 419, 1.5);
      b.stroke(x + 12, 300, x + 12, 416, 3, paint.umber);
    }
    balcony(b, 106, 289, 126);
  }, .167);
  tower(b, -413, 264, 105);
  tower(b, 301, 249, 111);
  tower(b, -151, 176, 116, true);
  b.stroke(-89, 179, -89, 85, 2.7);
  b.tint([[-90, 88], [-102, 115], [-123, 123], [-137, 153], [-115, 139], [-89, 108]], '#155a96');
  b.line([[-89, 89], [-102, 115], [-124, 124], [-136, 151]], 3.2, paint.paper);
  b.stroke(378, 252, 378, 197, 1.2);
}

export function forest(b: Brush, f: Frame): void {
  const s = f.palaceScale;
  for (const sign of [-1, 1]) {
    // The treetops are translucent. The deeper bank behind the garden wall
    // needs solid pigment to cover the last slivers of the hillside buildings.
    const inner = sign * 389 * s;
    b.tint([[inner, 603], [sign * f.edge, 563], [sign * f.edge, 750], [inner, 750]], canopy[0]);
    for (let u = 439 * s + 84; u < f.edge + 130; u += 122) {
      tree(b, sign * u, 781, b.r(305, 441));
    }
    tree(b, sign * (f.edge + 58), 760, sign > 0 ? 468 : 374);
  }
  for (const sign of [-1, 1]) {
    for (let u = 439 * s; u < f.edge + 65; u += 43) {
      bough(b, sign * u, b.r(650, 703), b.r(55, 87) * s);
    }
  }
}

export function hohenschwangau(b: Brush, f: Frame): void {
  const s = f.palaceScale;
  b.place(0, 704 * (1 - s), s, () => {
    b.tint([[-491, 586], [-330, 551], [-331, 731], [-491, 730]], honey);
    b.place(-493, 557, 1, () => crown(b, 165, 5, false), -.26);
    bay(b, -462, 636, 41, 86);
    residence(b);
    for (let u = -401; u < 426; u += 46) {
      bough(b, u, b.r(649, 688) + 24 * Math.sin(u * .016), b.r(43, 74));
    }
  });
}

export function garden(b: Brush, f: Frame): void {
  masonry(b, -f.edge, 736, f.width, 112, Math.round(f.width / 3));
  for (let x = -f.edge; x < f.edge; x += 17) {
    const y = 828 + 30 * Math.cos(x * .024) + b.r(-24, 31);
    b.dab(x, y + 59, 84, 118, canopy[0], .93);
    bough(b, x, y, b.r(36, 76), canopy, .86);
  }
  for (const sign of [-1, 1]) tree(b, sign * (f.edge - 35), 950, 272);
}
