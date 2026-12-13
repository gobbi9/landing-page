import { mix, random, seed, type Frame, type Path, type Point } from './brush.ts';
import { nearRow, ridge, silhouette, summitRow, terraceRow } from './rio.ts';
import { spans } from './wall.ts';
import { blueWash, leafWash, ochreWash, rioWash, Strokes, type Load } from './strokes.ts';

export const rioComplete = .365;
export const finished = .93;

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
  pen.sketch(drafts, .562, .587, 2.8, .5);
  pen.sketch(corners, .587, .632, 3.1, .94);
  pen.sketch(bays, .632, .706, 2.05, .86);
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

function bavarianGround(brush: Strokes, f: Frame): void {
  const e = f.edge, peak = -Math.min(282, e * .34);
  for (let i = 0; i < 16; i++) {
    const y = i * 7 + brush.roll() * 18;
    brush.run([[e * (.67 + brush.roll() * .32), 91 + y], [e * .45, 157 + y], [e * .08, 208 + y],
      [peak - 77 + brush.roll() * 157, 197 + y]], .404, .432, 8 + brush.roll() * 19, blueWash, .29);
  }
  brush.run([[peak - 71, 267], [peak + 96, 329], [e * .68, 252]], .432, .441, 89, blueWash, .65);
  brush.run([[e, 900], [e * .87, 763], [e * .73, 552], [e * .91, 321]], .441, .45, 163, leafWash, .72);
  brush.run([[-e, 475], [-e * .81, 611], [-e * .92, 791], [-e * .33, 873]], .45, .459, 199, leafWash, .72);
  sky(brush, e, blueWash, .459, .485);
  brush.run([[peak - 199, 476], [peak - 67, 221], [peak + 3, 135], [peak + 242, 164]], .485, .49, 203, blueWash);
  brush.run([[-e - 170, 359], [-.54 * e, 416], [.02 * e, 382], [e + 170, 429]], .49, .498, 262, blueWash);
  brush.run([[e + 175, 492], [.58 * e, 536], [-.31 * e, 518], [-e - 177, 445]], .498, .506, 244, blueWash);

  // Build the two framing canopies and carry the green into the garden before
  // touching the ochre. Leave the centre open for the surviving Rio terraces.
  const inner = Math.max(0, 421 * f.palaceScale - 192);
  const n = Math.ceil((e - inner) / 58) + 1;
  for (let i = 0; i < n; i++) {
    for (const side of [-1, 1]) {
      const x = side * (e - i * 58);
      const t = .506 + (2 * i + (side > 0 ? 1 : 0)) * .03 / (2 * n);
      const path: Path = [];
      for (let j = 0; j <= 12; j++) path.push([x + brush.roll() * 40 - 20, 827 - j * 56]);
      brush.run(i % 2 ? path.reverse() : path, t, t + .004, 191, leafWash);
    }
  }
  for (const side of [1, -1]) {
    const x = side * (e + 160), t = side > 0 ? .536 : .548;
    brush.run([[x, 896], [x * .62, 842], [x * .21, 867], [-x * .48, 824]], t, t + .006, 226, leafWash);
    brush.run([[-x * .42, 759], [x * .33, 723], [x, 664]], t + .006, t + .012, 179, leafWash);
  }
}

function castle(brush: Strokes, f: Frame): void {
  const s = f.palaceScale;
  const local = (path: Path): Path => path.map(([x, y]) => [x * s, 704 + (y - 704) * s]);
  brush.run(local([[-364, 605], [-372, 383], [-354, 310]]), .576, .594, 99 * s, ochreWash, .46);
  for (let i = 0; i < 9; i++) {
    const y = i * 14;
    brush.run(local([[-365 + brush.roll() * 65, 399 + y], [-141, 313 + y], [183 + brush.roll() * 94, 359 + y]]),
      .594, .611, (16 + brush.roll() * 15) * s, ochreWash, .36);
  }
  for (const [x, y, t] of [[-369, 224, .612], [354, 207, .649], [-94, 128, .695]]) {
    brush.run(local([[x, 730], [x - 5, 583], [x + 6, 401], [x, y]]), t, t + .022, 151 * s, ochreWash);
    brush.run(local([[x + 22, y], [x + 3, 421], [x + 49, 749]]), t + .022, t + .034, 116 * s, ochreWash);
  }
  for (const [x, v, t] of [[-240, 284, .626], [58, 238, .66], [215, 275, .678]]) {
    for (let i = 0; i < 4; i++) {
      const u = x - 73 + 50 * i;
      const path = local([[u, v - 28], [u + 7, 479], [u - 4, 742]]);
      brush.run(i % 2 ? path.reverse() : path, t + i * .006, t + (i + 1) * .006, 112 * s, ochreWash);
    }
  }
  // Pick up the shadowed returns and parapets, staying within the architecture.
  for (const [x, y, t] of [[-393, 238, .73], [354, 224, .743], [-76, 149, .756]]) {
    brush.run(local([[x - 11, 792], [x, 489], [x, y - 82]]), t, t + .013, 261 * s, ochreWash);
  }
  brush.run(local([[-655, 638], [-315, 601], [7, 653], [615, 627]]), .769, .783, 253 * s, ochreWash);
  brush.run(local([[538, 379], [120, 359], [-89, 269], [-537, 396]]), .783, .804, 267 * s, ochreWash);
  brush.run(local([[-70, 171], [-87, 90], [-158, 129]]), .878, .91, 94 * s, ochreWash);
}

export function session(f: Frame): { washes: Strokes; rio: Strokes; castle: Strokes } {
  const washes = new Strokes();
  rioPainting(washes, f);
  bavarianGround(washes, f);
  castle(washes, f);
  return { washes, rio: pencilRio(f), castle: pencilCastle(f) };
}
