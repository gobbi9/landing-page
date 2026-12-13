import { mix, random, seed, type Frame, type Path, type Point } from './brush.ts';
import { nearRow, ridge, silhouette, summitRow, terraceRow } from './rio.ts';
import { spans } from './terraces.ts';
import { detailWash, groundWash, shapeWash, rioWash, Strokes, type Load } from './strokes.ts';
import { lionStudy } from './braunschweig.ts';
import { palaceStudy } from './karlsruhe.ts';

export const rioComplete = .365;
export const lionComplete = .632;
export const finished = .955;

// Group neighboring terraces around the pools of sunlight rather than visiting
// one storey at a time. Keep the same landmarks for both pen and brush.
function houses(f: Frame): { x: number; y: number; w: number; pigment: string }[] {
  const s = f.streetScale, r = random(seed + 191);
  const homes = spans(f).map(({ x, roof, width, plaster }) => ({ x, y: roof, w: width, pigment: plaster }));
  for (const row of [summitRow, terraceRow, nearRow]) {
    for (const [x, y, w, pigment] of row) homes.push({ x: x * s, y: 473 + (y - 473) * s, w: w * s, pigment });
    for (let x = 460 * s; x < f.edge; x += 105) {
      homes.push({ x, y: row[0][1] - 30 * r(), w: 111, pigment: row[0][3] });
      homes.push({ x: -x - 107, y: row[0][1] - 29 * r(), w: 109, pigment: row[1][3] });
    }
  }
  return homes.filter(({ x, w }) => x <= f.edge && x + w >= -f.edge)
    .sort((a, b) => Math.abs(a.x + a.w * .5) - Math.abs(b.x + b.w * .5));
}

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
  const roofs: Path[] = [], studies: Path[] = [];
  for (const { x, y, w } of houses(f)) {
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
  pen.sketch(roofs.slice(0, 12), .027, .042, 2.35, .84);
  pen.sketch(valleys, .042, .062, 1.52, .64);
  pen.sketch([outline.map(([x, y]) => [x - 4, y + r() * 12 - 4])], .062, .069, 1.25, .44);
  pen.sketch(roofs.slice(12), .069, .106, 2.35, .84);
  pen.sketch(studies, .106, .153, 1.76, .82);
  const wires: Path[] = [], s = f.streetScale;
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

// Work out from the light at the horizon, lifting and changing sides while
// the last patch is wet. Horizontal positions follow the width of the sheet.
function sky(brush: Strokes, e: number, load: Load, start: number, end: number): void {
  const edge = e + 180;
  const paths: Path[] = [
    [[edge, 271], [.68 * e, 317], [.31 * e, 343], [-160, 308]],
    [[-.24 * e, 390], [-.53 * e, 271], [-.72 * e, 264], [-edge, 324]],
    [[-edge, 187], [-.56 * e, 140], [.07 * e, 218], [.49 * e, 150]],
    [[edge, 104], [.54 * e, 144], [.26 * e, 91], [-.44 * e, 65]],
    [[-.47 * e, 283], [.11 * e, 228], [.68 * e, 240], [edge, 165]],
    [[-edge, -13], [-.76 * e, 59], [-.24 * e, 12], [.36 * e, 8]],
    [[edge, 17], [.5 * e, 15], [-.16 * e, 23], [-.61 * e, 122]],
    [[-.17 * e, 184], [-.5 * e, 206], [-edge, 79]],
  ];
  paths.forEach((path, i) => brush.run(path, mix(start, end, i / paths.length),
    mix(start, end, (i + 1) / paths.length), 262, load, .95));
}

function rioPainting(brush: Strokes, f: Frame): void {
  const e = f.edge, peak = -Math.min(282, e * .34);
  const warmth = (color: string): number => parseInt(color.slice(1, 3), 16) - parseInt(color.slice(5), 16);
  const homes = houses(f).sort((a, b) => warmth(b.pigment) - warmth(a.pigment));
  // Test the light on a few walls before carrying it into the sunset.
  homes.slice(0, 6).forEach(({ x, y, w }, i) => {
    const t = .144 + i * .002;
    brush.run([[x + 5, y + 79], [x + w * .45, y + 47], [x + w, y + 24]], t, t + .002, w * .74, rioWash, .52);
  });
  sky(brush, e, rioWash, .156, .191);
  brush.run([[e + 160, 323], [.67 * e, 414], [0, 461], [-.34 * e, 380]], .191, .196, 246, rioWash);
  brush.run([[-e - 160, 393], [peak - 127, 416], [peak - 61, 276], [peak + 31, 161]], .194, .202, 225, rioWash);
  brush.run([[peak - 290, 230], [peak, 204], [peak + 254, 338], [.48 * e, 370]], .202, .211, 211, rioWash);
  brush.run([[.36 * e, 489], [0, 430], [-.57 * e, 460], [-e - 156, 484]], .211, .22, 208, rioWash);

  // Load the same color once for several disconnected sunlit walls. Then link
  // the blocks with cool shadows, working from the alley floor back to the roofs.
  const step = .042 / homes.length;
  homes.forEach(({ x, y, w }, i) => {
    const path: Path = [[x + .32 * w, y + 132], [x + .57 * w, y + 58], [x + .48 * w, y - 32]];
    brush.run(i % 2 ? path : path.reverse(), .22 + i * step, .22 + (i + 1) * step, w * 1.12, rioWash, .86);
  });
  const n = Math.ceil(f.width / 78);
  for (let j = 0; j < n; j++) {
    const x = (j + .5) * f.width / n - e;
    const path: Path = [[x + 34, 1018], [x - 18, 752], [x + 15, 597], [x - 7, 353]];
    const order = j % 2 ? n - 1 - Math.floor(j / 2) : Math.floor(j / 2);
    const start = .262 + order * .042 / n;
    brush.run(order % 2 ? path.reverse() : path, start, start + .042 / n, 203, rioWash);
  }
  for (const side of [-1, 1]) {
    const x = side * (e + 152);
    const t = side < 0 ? .305 : .321;
    brush.run([[x, 878], [x * .47, 855], [-x * .27, 903]], t, t + .008, 198, rioWash);
    brush.run([[-x * .42, 722], [x * .39, 664], [x, 543]], t + .008, t + .016, 196, rioWash);
  }
}

// The square and garden are complete paintings of the space behind each
// subject. Their last strokes dry before the first construction line.
function ground(b: Strokes, f: Frame, start: number, end: number): void {
  const e = f.edge + 125;
  const wash: Path[] = [
    [[e, 374], [.38*e, 334], [0, 440], [-e, 376]],
    [[-e, 551], [-.7*e, 413], [-.24*e, 172], [.26*e, 89]],
    [[e, 45], [.67*e, 232], [.12*e, 328], [-e, 220]],
    [[-e, 75], [0, 63], [e, 4]],
    [[e, 165], [.39*e, 276], [-.05*e, 141], [-e, 174]],
    [[-.22*e, 903], [-.62*e, 726], [-e, 468]],
    [[e, 542], [.56*e, 735], [0, 693], [-e, 756]],
    [[-e, 553], [.36*e, 495], [e, 369]],
    [[e, 855], [.63*e, 890], [-.21*e, 840], [-e, 886]],
    [[-e, 632], [-.42*e, 652], [.38*e, 562], [e, 652]],
  ];
  const dt = (end - start) / wash.length;
  wash.forEach((path,i) => b.run(path, start + i*dt, start + (i+1)*dt, 293, groundWash));
}

function bronze(b: Strokes): void {
  b.run([[-256,910],[-149,655],[125,561],[217,722],[166,953]],.499,.514,223,shapeWash);
  b.run([[94,414],[124,311],[144,174],[208,153]],.514,.526,190,shapeWash);
  b.run([[164,311],[-122,362],[-211,569]],.526,.539,178,shapeWash);
  b.run([[-93,946],[-22,637],[109,398],[148,155]],.539,.554,245,shapeWash);
  b.run([[195,118],[117,166],[63,274],[146,358]],.552,.563,135,detailWash);
  b.run([[165,302],[61,345],[-136,392],[-220,570]],.564,.578,162,detailWash);
  b.run([[-267,704],[203,574],[124,905]],.578,.594,214,detailWash);
}

function gold(b: Strokes, f: Frame): void {
  const e = f.edge + 88;
  b.run([[-e,587],[-255,487],[0,538],[e,370]],.798,.815,270,shapeWash);
  b.run([[0,579],[-17,342],[14,183]],.815,.826,182,shapeWash);
  b.run([[e,671],[229,590],[-171,615],[-e,410]],.826,.844,245,shapeWash);
  b.run([[-e,289],[-198,410],[105,347],[e,428]],.844,.856,208,shapeWash);
  b.run([[-33,159],[31,307],[-8,558],[55,677]],.857,.871,182,detailWash);
  b.run([[0,573],[-236,454],[-e,615]],.871,.881,186,detailWash);
  b.run([[e,375],[299,557],[-109,491]],.881,.896,222,detailWash);
  b.run([[-e,621],[-198,588],[0,682],[e,578]],.896,.909,149,detailWash);
}

export function session(f: Frame): { washes: Strokes; study: Strokes }[] {
  const rio = new Strokes(), lion = new Strokes(), palace = new Strokes();
  const braunschweig = new Strokes(), karlsruhe = new Strokes();
  rioPainting(rio,f);
  ground(lion, f, .404, .457);
  lionStudy(braunschweig, f);
  bronze(lion);
  ground(palace, f, .696, .753);
  palaceStudy(karlsruhe, f);
  gold(palace,f);
  return [{ washes: rio, study: pencilRio(f) }, { washes: lion, study: braunschweig }, { washes: palace, study: karlsruhe }];
}
