import { mix, random, seed, type Frame, type Path, type Point } from './brush.ts';
import { nearRow, ridge, silhouette, summitRow, terraceRow } from './rio.ts';
import { spans } from './wall.ts';
import { blueWash, leafWash, ochreWash, rioWash, Strokes, type Load } from './strokes.ts';

export const rioComplete = .365;
export const finished = .93;

function pencilRio(f: Frame): Strokes {
  const pen = new Strokes();
  const e = f.edge, peak = -Math.min(282, e * .34);
  const outline: Path = ridge.map(([x, y]): Point => [peak + x, 187 + y]).filter(([x]) => x > -e - 230 && x < e + 230);
  pen.sketch([outline, silhouette.map(([x, y]) => [peak + x, 187 + y]),
    [[peak - 17, 188], [peak + 13, 187], [peak + 52, 212]]], 0, .027, 2.85, .95);
  const valleys: Path[] = [
    [[e, 251], [.84 * e, 310], [.67 * e, 327], [.5 * e, 377]],
    [[-e, 309], [-.77 * e, 352], [-.67 * e, 345], [-.24 * e, 420], [.23 * e, 459]],
    [[.31 * e, 475], [.56 * e, 510], [.83 * e, 455], [e, 420]],
  ];
  const r = random(seed + 191);
  for (let i = 0; i < 29; i++) {
    const x = peak - 131 + i * 13, y = 225 + Math.abs(x - peak) * .57 + r() * 33;
    valleys.push([[x - 8, y], [x + 2, y + 11], [x + 9, y + r() * 38], [x + 13 + r() * 15, y + r() * 98]]);
  }
  pen.sketch(valleys, .027, .047, 1.52, .64);
  pen.sketch([outline.map(([x, y]) => [x - 4, y + r() * 12 - 4])], .034, .051, 1.25, .44);

  const roofs: Path[] = [], studies: Path[] = [];
  function house(x: number, y: number, w: number): void {
    if (x > e || x + w < -e) return;
    const h = .6 * w, side = .19 * w;
    roofs.push([[x - side, y + 43], [x - side, y + 8], [x, y], [x + w + 6, y - 3]],
      [[x - 2, y + h], [x, y - 6], [x + w, y - 7], [x + w, y + h]]);
    studies.push([[x - side - 8, y + 11], [x - 3, y + 2], [x + w + 4, y - 2]]);
    for (const a of [x + w * .16, x + w * .57]) {
      studies.push([[a, y + 14], [a + .23 * w, y + 12], [a + .24 * w, y + h * .7], [a, y + h * .7], [a - 1, y + 12]]);
    }
    if (r() > .5) studies.push([[x + 7, y], [x + 6, y - 19], [x + 31, y - 21], [x + 30, y - 2]]);
    for (let k = 0; k < 6; k++) studies.push([[x - k * 3, y + k], [x - k * 3 - 3, y + 12 + r() * 25]]);
  }
  const s = f.streetScale;
  for (const row of [summitRow, terraceRow, nearRow]) {
    for (const [x, y, w] of row) house(x * s, 473 + (y - 473) * s, w * s);
    for (let x = 460 * s; x < e; x += 105) {
      house(x, row[0][1] - 30 * r(), 111);
      house(-x - 107, row[0][1] - 29 * r(), 109);
    }
  }
  for (const span of spans(f)) house(span.x, span.roof, span.width);
  pen.sketch(roofs, .047, .106, 2.35, .84);
  pen.sketch(studies, .097, .153, 1.76, .82);
  const wires: Path[] = [];
  for (const [x, y, width] of [[-308, 550, 329], [350, 532, -298]]) {
    const v = 473 + (y - 473) * s;
    wires.push([[x * s, v - 12], [x * s + 3, v + 107]]);
    for (let i = 0; i < 3; i++) {
      wires.push(Array.from({ length: 23 }, (_, j) => [
        s * (x + i * 7 - 9 + width * j / 22),
        v + s * (3 + (36 + i * 6) * Math.sin(j / 22 * Math.PI) + j / 22 * (24 - i * 17)),
      ]));
    }
  }
  pen.sketch(wires, .153, .169, 1.94, .82);
  return pen;
}

function pencilCastle(f: Frame): Strokes {
  const pen = new Strokes(), s = f.palaceScale;
  const local = (path: Path): Path => path.map(([x, y]) => [x * s, 704 + (y - 704) * s]);
  const drafts: Path[] = [], corners: Path[] = [], bays: Path[] = [];
  for (const [x, y, w] of [[-413, 264, 105], [-151, 176, 116], [301, 249, 111]]) {
    drafts.push(local([[x + 9, 682], [x - 7, y + 34], [x + w, y + 6], [x + w + 11, 580]]));
    const profile: Path = [[x, 630], [x + 1, y + 70], [x - 5, y + 41]];
    for (let j = 0; j < 4; j++) {
      const u = x - 5 + j * (w + 10) / 4;
      profile.push([u, y + 2], [u + 17, y], [u + 17, y + 22], [u + 28, y + 21]);
    }
    profile.push([x + w + 4, y + 44], [x + w, y + 59], [x + w + 1, 654]);
    corners.push(local(profile));
    for (let i = 0; i < 4; i++) {
      const u = x + w * .36, v = y + 92 + i * 70;
      bays.push(local([[u, v + 37], [u, v], [u + 12, v - 5], [u + 25, v], [u + 25, v + 39], [u, v + 37]]));
    }
  }
  drafts.push(local([[-423, 367], [-111, 228], [372, 314]]), local([[-387, 486], [-132, 397], [391, 471]]));
  corners.push(local([[-307, 310], [-145, 261]]), local([[-35, 252], [315, 310]]));
  for (const x of [-276, -212, 74, 115, 154, 211, 266]) {
    for (const y of [392, 477]) {
      const v = y + Math.abs(x + 45) * .154;
      bays.push(local([[x - 4, v + 46], [x, v], [x + 26, v - 1], [x + 27, v + 49], [x, v + 47]]));
    }
  }
  pen.sketch(drafts, .483, .551, 2.8, .5);
  pen.sketch(corners, .536, .625, 3.1, .94);
  pen.sketch(bays, .621, .706, 2.05, .86);
  return pen;
}

// The painter changes direction between passes and lifts before reloading.
// Positions are in sheet units; each stroke has its own pressure and clock.
function sweeps(brush: Strokes, load: Load, e: number, y: number, bottom: number,
  count: number, from: number, to: number, tilt: number, water: number): void {
  const step = (bottom - y) / count;
  for (let i = 0; i < count; i++) {
    const path: Path = [];
    const bend = 12 * Math.sin(2.2 * i);
    for (let j = 0; j <= 12; j++) {
      const x = (j / 6 - 1) * (e + 100);
      const v = y + (i + .5) * step + tilt * (x / e) + bend * Math.sin(j * .38);
      path.push([x, v + (brush.roll() - .5) * 12]);
    }
    const start = mix(from, to, i / count);
    brush.run(i % 2 ? path.reverse() : path, start, start + (to - from) / count * .94, step * 2.48, load, water);
  }
}

function washes(f: Frame): Strokes {
  const brush = new Strokes();
  const e = f.edge, peak = -Math.min(282, e * .34);
  sweeps(brush, rioWash, e, -84, 352, 5, .143, .192, -69, .69);
  brush.run([[peak - 178, 396], [peak - 99, 207], [peak + 5, 194], [peak + 290, 356]], .19, .201, 105, rioWash);
  for (let j = 0; j < 9; j++) {
    const x = peak - 142 + j * 56;
    brush.run([[x - 6, 232 + j * 13], [x + 8, 321 + j * 8], [x + 40, 471 + j * 4]],
      .201 + j * .002, .204 + j * .002, 94, rioWash, .97);
  }
  sweeps(brush, rioWash, e, 263, 493, 4, .219, .243, 72, .81);
  // Vertical flats for plaster, a narrower point for each return to the roofs.
  const columns = Math.ceil(f.width / 77);
  for (let j = 0; j < columns; j++) {
    const x = f.width * (j + .5) / columns - e;
    const path: Path = [[x + 31, 388 + brush.roll() * 73], [x - 7, 535], [x + 6, 626], [x - 36, 701 + brush.roll() * 89]];
    const order = j % 2 ? Math.ceil(columns / 2) + Math.floor(j / 2) : j / 2;
    const start = .239 + order * .045 / columns;
    brush.run(j % 2 ? path.reverse() : path, start, start + .045 / columns, 133, rioWash, .84);
  }
  sweeps(brush, rioWash, e, 661, 938, 4, .284, .315, -21, .99);
  sweeps(brush, rioWash, e, -35, 940, 8, .315, .35, 13, .85);

  // Try the cooler sky on the right first. Leave the sunset shining through it.
  for (let i = 0; i < 16; i++) {
    const y = i * 7 + brush.roll() * 18;
    brush.run([[e * (.67 + brush.roll() * .32), 91 + y], [e * .45, 157 + y], [e * .08, 208 + y],
      [peak - 77 + brush.roll() * 157, 197 + y]], .404, .432, 8 + brush.roll() * 19, blueWash, .29);
  }
  brush.run([[peak - 71, 267], [peak + 96, 329], [e * .68, 252]], .432, .449, 89, blueWash, .65);
  sweeps(brush, blueWash, e, -76, 439, 5, .449, .519, -65, .93);
  brush.run([[peak - 186, 395], [peak - 96, 213], [peak + 3, 135], [peak + 242, 164]], .511, .534, 165, blueWash);
  sweeps(brush, blueWash, e, 295, 737, 5, .52, .602, 29, 1);
  const s = f.palaceScale;
  const local = (path: Path): Path => path.map(([x, y]) => [x * s, 704 + (y - 704) * s]);
  // First tentative ochre, then resolve one architectural mass at a time.
  brush.run(local([[-364, 605], [-372, 383], [-354, 310]]), .539, .566, 99 * s, ochreWash, .46);
  for (let i = 0; i < 9; i++) {
    const y = i * 14;
    brush.run(local([[-365 + brush.roll() * 65, 399 + y], [-141, 313 + y], [183 + brush.roll() * 94, 359 + y]]),
      .565, .591, (16 + brush.roll() * 15) * s, ochreWash, .36);
  }
  for (const [x, y, t] of [[-369, 224, .596], [354, 207, .648], [-94, 128, .695]]) {
    brush.run(local([[x, 695], [x - 5, 583], [x + 6, 401], [x, y]]), t, t + .022, 151 * s, ochreWash);
    brush.run(local([[x + 22, y], [x + 3, 421], [x + 49, 667]]), t + .022, t + .034, 116 * s, ochreWash);
  }
  for (const [x, v, t] of [[-240, 284, .617], [58, 238, .66], [215, 275, .678]]) {
    for (let i = 0; i < 4; i++) {
      const u = x - 73 + 50 * i;
      const path = local([[u, v - 28], [u + 7, 479], [u - 4, 703]]);
      brush.run(i % 2 ? path.reverse() : path, t + i * .006, t + (i + 1) * .006, 112 * s, ochreWash);
    }
  }
  // Stipple the forest from the outside in, keeping the wall and warm centre clear.
  for (const sign of [-1, 1]) {
    const n = Math.ceil((e - 364 * s) / 51);
    for (let i = 0; i < n; i++) {
      const x = sign * (e - i * 51), t = .697 + (sign + 1) * .023 + i * .046 / n;
      const path: Path = [];
      for (let j = 0; j <= 12; j++) path.push([x + brush.roll() * 45 - 22, 704 - j * 39]);
      brush.run(path, t, t + .013, 146, ochreWash, .94);
    }
  }
  sweeps(brush, ochreWash, e, 704 - 549 * s, 737, 8, .76, .826, 10, 1);
  sweeps(brush, leafWash, e, 672, 937, 5, .768, .858, 17, .97);
  brush.run(local([[-70, 171], [-87, 90], [-158, 129]]), .878, .91, 94 * s, ochreWash);
  return brush;
}

export function session(f: Frame): { washes: Strokes; rio: Strokes; castle: Strokes } {
  return { washes: washes(f), rio: pencilRio(f), castle: pencilCastle(f) };
}
