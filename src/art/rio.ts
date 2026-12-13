import { Brush, type Frame, type Path, paint } from './brush.ts';
import { bough, jungle, sky, tree, woodedRidge } from './air.ts';

export const silhouette: Path = [
    [-11, 1], [-10, -10], [-6, -11], [-5, -30], [-7, -43], [-19, -48], [-24, -54],
    [-27, -55], [-28, -58], [-22, -57], [-17, -57], [-4, -60], [-3, -63], [-4, -67],
    [-3, -71], [1, -72], [4, -70], [4, -65], [3, -62], [5, -60], [21, -56], [28, -58],
    [27, -55], [24, -53], [21, -47], [9, -45], [6, -41], [5, -25], [7, -11], [11, -10], [11, 1],
];

function redeemer(b: Brush): void {
  b.tint(silhouette, '#464452');
  b.line(silhouette, 1.8, '#343645');
  b.tint([[1, -60], [4, -42], [6, -12], [2, -12], [-2, -46]], '#bba191', .83);
  b.line([[0, -71], [4, -69], [3, -62], [6, -60], [19, -57], [26, -58]], 1.55, paint.sun);
  b.line([[24, -54], [9, -54], [6, -51], [4, -40], [6, -11]], 1.65, '#ffdda2');
  b.stroke(-7, -12, 10, -11, 1.8, '#ecaf78');
  b.stroke(-2, -49, -2, -11, 1.3);
}

export const ridge: Path = [
  [-1680, 346], [-420, 210], [-263, 172], [-208, 166], [-180, 141], [-159, 68], [-134, 53],
  [-121, 17], [-107, 4], [-70, -1], [2, 0], [25, 6], [72, 41], [108, 45], [137, 61],
  [178, 89], [243, 105], [281, 131], [309, 127], [382, 164], [464, 179], [532, 211],
  [586, 219], [679, 264], [810, 286], [905, 343], [1670, 357],
];

function corcovado(b: Brush, f: Frame): void {
  const e = f.edge, x = -Math.min(282, e * .34);
  woodedRidge(b, [[-e - 12, 365], [-e * .33, 425], [e * .34, 405], [e * .68, 326], [e * .84, 313], [e + 10, 247]], '#b29a98', '#ffd597', 8);
  woodedRidge(b, [[-e - 12, 351], [-e * .73, 325], [0, 535], [e * .55, 461], [e * .85, 376], [e + 10, 360]], '#737787', '#c6a28a', 11);
  b.place(x, 187, 1, () => {

    woodedRidge(b, ridge, '#4d5667', '#94946b', 7);
    const granite: Path = [[-175, 181], [-146, 84], [-107, 59], [-81, 27], [-41, 32], [-3, 21], [58, 55], [97, 89], [106, 129], [163, 119], [207, 158], [273, 193], [304, 264], [202, 252], [133, 209], [56, 228], [-31, 159], [-78, 187]];
    b.tint(granite, '#967878', .73, 12);
    b.clip(granite, () => {
      for (let i = 0; i < 185; i++) {
        const u = b.r(-163, 274), v = b.r(-39, 203) + u * .39;
        const w = b.r(3, 54), h = b.r(28, 172);
        const color = b.pick(['#454456', '#373f57', '#736378', '#e59974', '#c6917b', '#ffd195']);
        b.tint([[u - w * .5, v + h * .08], [u, v], [u + w * .5, v + 8], [u + h * .26, v + h], [u + w * -.4, v + h * .74]], color, b.r(.09, .46), 6);
        b.line([[u - 2, v], [u + 6, v + 17], [u + h * .16, v + h * .51], [u + h * .19, v + h]], b.r(.5, 2.1), color, .53);
      }
    });
    for (let i = 0; i < 720; i++) {
      const u = b.r(-347, 752), v = b.r(2, 384) + Math.max(0, u * .42);
      if (u < -120 && v < 176 || u > -120 && v < 30 || u > 0 && v < u * .43 + 17) continue;
      if (v < 165 + u * .35 && u > -158 && u < 271 && i % 14 !== 0) continue;
      b.dab(u, v, b.r(10, 47), b.r(5, 28), b.pick(['#3b4358', '#334655', '#273f48', '#607165', '#8b8169']), b.r(.17, .7), .21);
    }
    b.tint([[76, 44], [76, 34], [91, 34], [92, 45]], '#785952');
    b.stroke(90, 33, 91, 45, 2, paint.sun);
    b.line([[-153, 97], [-142, 64], [-126, 56], [-120, 29], [-103, 9], [-68, 1], [-17, 1]], 1.65, '#373747', .68);
    redeemer(b);
  });
  woodedRidge(b, [[-e - 15, 302], [-e * .78, 355], [-e * .67, 347], [-e * .16, 433], [e * .14, 452], [e * .51, 514], [e * .84, 456], [e + 15, 423]], '#283f48', '#807c52', 14);
  for (let u = -e; u < e + 40; u += b.r(19, 43)) {
    bough(b, u, 490 + Math.sin(u * .017) * 28 + b.r(-32, 11), b.r(27, 64), jungle, .56);
  }
}

const lime = '#ffe5b9', rose = '#ed9a77', chalk = '#f4e8d7', brick = '#ca6541', blue = '#80b5b0', ochre = '#ecac51';
const plaster = [lime, rose, chalk, brick, blue, ochre, '#eac196', '#bcc3c4'];

function tank(b: Brush, x: number, y: number): void {
  const color = b.pick(['#285276', '#23364c', '#934637']);
  b.tint([[x, y - 19], [x + 27, y - 20], [x + 24, y], [x + 3, y]], color);
  b.tint([[x + 19, y - 18], [x + 26, y - 19], [x + 23, y - 1], [x + 17, y]], '#93bbbe', .49);
  for (const v of [-20, -16, -7, -2]) b.line([[x - 2, y + v], [x + 11, y + v + 1], [x + 29, y + v - 1]], v === -20 ? 3.4 : 1.55);
  b.line([[x, y - 19], [x + 3, y], [x + 31, y], [x + 31, y + 10]], 1.75);
  b.stroke(x + 17, y - 22, x + 29, y - 21, 2.8, paint.sun);
}

function windowBay(b: Brush, x: number, y: number, w: number, h: number): void {
  const frame = b.pick([lime, paint.paper, '#578185', '#a34930']);
  b.box(x - 2, y - 2, w + 4, h + 5, frame);
  b.tint([[x, y], [x + w, y - 1], [x + w, y + h], [x - 1, y + h]], b.pick(['#1d2432', '#232b32', '#422d35', '#364152']));
  b.line([[x - 2, y + h], [x - 1, y - 3], [x + w + 2, y - 2], [x + w + 1, y + h + 3]], 1.45);
  b.hatch(x + 3, y, w - 1, 6, 8);
  if (b.roll() > .31) {
    b.box(x + 2, y + 4, w * .38, h - 6, '#92babf', .42);
    b.stroke(x + w * .48, y, x + w * .47, y + h, 2.25, frame);
    b.stroke(x + 2, y + h * .55, x + w - 1, y + h * .51, 1.3, frame);
  } else if (b.roll() > .5) {
    b.box(x + w * .62, y + 2, w * .33, h - 3, '#e1ab81');
  }
  b.stroke(x - 4, y + h + 2, x + w + 6, y + h + 3, 2.5);
  b.stroke(x + 1, y + h, x + w + 3, y + h, 1.5, paint.paper);
}

export function laundry(b: Brush, x: number, y: number, width: number): void {
  b.line([[x, y - 18], [x, y + 14]], 2);
  b.stroke(x + width, y - 19, x + width, y + 14, 2);
  const line: Path = [];
  for (let i = 0; i <= 16; i++) line.push([x + i * width / 16, y - 12 + Math.sin(Math.PI * i / 16) * 7]);
  b.line(line, 1.2);
  for (let j = 1; j <= 12; j += 3) {
    const [u, v] = line[j], [a, d] = line[j + 2];
    const h = b.r(11, 20);
    b.tint([[u, v], [a, d], [a - 1, d + h], [u - 3, v + h - 2]], b.pick([paint.paper, '#d83e21', '#167d9a', '#ffba39']));
    b.line([[u, v - 1], [u - 3, v + h - 2], [a, d + h]], 1.15);
    b.stroke(a - 2, d - 2, a - 4, d + h - 3, 1.5, paint.paper);
  }
}

function brickwork(b: Brush, x: number, y: number): void {
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 4; i++) {
      if (b.roll() < .31) continue;
      const u = x + i * 10 + (row % 2) * 4, v = y + row * 5;
      b.box(u, v, 9, 4, b.pick([brick, '#974332', '#a75841']), .76);
      b.stroke(u, v + 5, u + 11, v + 5, .7, '#833726');
    }
  }
}

function railing(b: Brush, x: number, y: number, w: number): void {
  b.box(x, y + 2, w, 8, paint.slate, .84);
  for (let a = x; a < x + w; a += 7) b.stroke(a, y - 15, a, y + 4, b.r(.8, 2.1));
  b.stroke(x - 4, y - 14, x + w + 2, y - 14, 1.7);
  b.stroke(x - 4, y + 2, x + w + 6, y + 3, 3.4);
  b.stroke(x - 2, y, x + w + 3, y - 1, 2.3, paint.sun);
  b.hatch(x + 5, y + 4, w - 4, 11, Math.floor(w / 4));
}

type Home = [x: number, y: number, width: number, color: string, roof?: 'tank' | 'clothes' | 'porch' | 'aerial'];

function house(b: Brush, w: number, color: string, roof: Home[4]): void {
  const side = b.r(16, 43), rise = b.r(4, 17);
  b.plane([[-side, rise], [0, 0], [3, 184], [-side, 188]], b.pick(['#56404a', '#334058', '#785258', '#354858']));
  b.plane([[0, 0], [w, 0], [w, 186], [0, 188]], color, 1, 1.8);
  for (let i = 0; i < 11; i++) b.dab(b.r(8, w - 8), b.r(4, 137), b.r(3, 22), b.r(3, 21), b.pick([paint.paper, brick, paint.slate]), b.r(.04, .25));
  b.tint([[0, 0], [w, 1], [w, 8], [w * .28, 12], [0, 55]], paint.slate, .42, 2);
  b.hatch(1, 4, w - 5, b.r(5, 13), w / 4);
  b.stroke(-side, rise, -side + 1, 158, 2);
  b.stroke(-1, -4, 0, 170, 2.5);
  b.stroke(w, -3, w, 129, 1.6);
  if (side > 24) {
    b.box(-side + 5, 25, 12, 26, '#1c2230');
    b.stroke(-side + 3, 27, -side + 18, 22, 1.5, '#c29573');
    b.hatch(-side + 4, rise, side - 6, 10, 12);
  }
  if (roof === 'tank') tank(b, w * .48, 0);
  if (roof === 'clothes') laundry(b, 1, -7, w - 9);
  if (roof === 'aerial') {
    b.stroke(w - 17, -49, w - 16, 12, 1.65);
    b.stroke(w - 35, -43, w + 1, -39, 1.6);
    for (let i = 0; i < 5; i++) b.stroke(w - 30 + i * 6, -48 + i, w - 35 + i * 6, -38 + i, 1);
  }
  const count = Math.max(1, Math.floor(w / 41));
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < count; i++) {
      const x = (i + .19) * w / count, y = 19 + row * 63;
      if (i === 0 && b.roll() < .23) brickwork(b, 3, y);
      else windowBay(b, x, y + b.r(-2, 2), w / count * b.r(.38, .66), b.r(21, 33));
    }
  }
  if (roof === 'porch' || b.roll() < .23) railing(b, -3, 55, w + 7);
  if (b.roll() < .16) laundry(b, 8, 62, w - 14);
  b.tint([[-side - 6, rise], [-3, -5], [w + 7, -5], [w + 5, 2], [0, 4]], b.pick([paint.umber, '#2a303c', '#823f34']));
  b.line([[-side - 9, rise + 3], [-1, 2], [w + 10, 0]], 3.15);
  b.stroke(-7, -5, w + 9, -6, 2.5, paint.sun);
  b.stroke(-4, 5, w + 3, 4, 1.2);
  for (let u = 0; u < w; u += b.r(4, 9)) b.stroke(u, -7, u - 2, 0, 1.2);
  if (b.roll() < .52) b.line([[w - 6, 2], [w - 5, 29], [w - 9, 39], [w - 9, 136]], 1.65, paint.umber);
}

function cables(b: Brush, x: number, y: number, span: number): void {
  b.stroke(x, y - 12, x + 3, y + 175, 4.5);
  b.stroke(x - 14, y + 8, x + 16, y + 8, 3);
  for (const v of [-9, 0, 11]) b.stroke(x + v, y - 1, x + v + 2, y + 14, 2.6);
  for (let j = 0; j < 3; j++) {
    const line: Path = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      line.push([x + j * 7 - 9 + span * t, y + 3 + (36 + j * 6) * Math.sin(t * Math.PI) + t * (24 - j * 17)]);
    }
    b.line(line, j === 0 ? 1.9 : 1.03);
  }
}

export const summitRow: Home[] = [
  [-427, 556, 86, rose], [-354, 505, 105, chalk, 'tank'], [-256, 477, 94, blue, 'aerial'],
  [-148, 493, 99, brick], [-51, 463, 105, lime, 'tank'], [68, 498, 74, ochre, 'porch'],
  [156, 526, 113, chalk, 'clothes'], [268, 550, 93, brick, 'tank'], [374, 568, 83, lime],
];
export const terraceRow: Home[] = [
  [-431, 642, 98, blue], [-317, 595, 92, ochre, 'porch'], [-210, 547, 116, chalk, 'clothes'],
  [-92, 581, 80, rose], [5, 535, 101, brick, 'porch'], [125, 592, 122, blue, 'tank'],
  [254, 615, 93, lime, 'aerial'], [361, 643, 117, rose, 'clothes'],
];
export const nearRow: Home[] = [
  [-411, 685, 139, rose, 'aerial'], [-257, 634, 134, lime, 'tank'], [-99, 653, 155, blue, 'porch'],
  [73, 625, 112, chalk, 'clothes'], [199, 669, 145, ochre, 'porch'], [358, 689, 134, brick],
];

function row(b: Brush, homes: Home[], edge: number): void {
  const draw = ([x, y, width, color, roof]: Home): void => {
    b.place(x, y, 1, () => house(b, width, color, roof), b.r(-.08, .053));
  };
  homes.forEach(draw);
  for (const sign of [-1, 1]) {
    for (let x = 455; x < edge + 120; x += 93) {
      draw([sign * x - (sign === -1 ? 94 : 0), homes[0][1] + b.r(-68, 19), b.r(78, 119), b.pick(plaster), b.pick(['porch', 'tank', 'clothes', undefined])]);
    }
  }
}

export function rio(b: Brush, f: Frame): void {
  sky(b, f, false);
  corcovado(b, f);
  const s = f.streetScale;
  b.place(0, 473 * (1 - s), s, () => {
    row(b, summitRow, f.edge / s);
    row(b, terraceRow, f.edge / s);
    cables(b, -308, 550, 329);
    cables(b, 350, 532, -298);
    row(b, nearRow, f.edge / s);
  });
  if (s < 1) b.place(0, 664, s, () => row(b, [[-422, 7, 124, chalk], [-277, -13, 131, brick, 'porch'], [-132, 11, 126, lime], [7, -24, 141, rose, 'tank'], [168, -9, 93, brick], [279, 5, 159, chalk]], f.edge / s));
  if (f.edge > 555) tree(b, -f.edge + 37, 789, 388, jungle);
}

export function street(b: Brush, f: Frame, roofs: number[][]): void {
  for (const [x, y, width] of roofs) {
    b.place(x, y, f.wallScale, () => {
      const w = width / f.wallScale;
      b.tint([[1, 3], [w, 3], [w, 12], [21, 18], [0, 57]], paint.slate, .48, 3);
      b.hatch(6, 6, w - 6, 14, w / 4);
      b.stroke(1, 1, 1, 129, 2.9);
      for (let i = 11; i < w - 28; i += 46) windowBay(b, i, 23, 27, b.r(28, 42));
      if (b.roll() < .43) brickwork(b, 5, 61);
      else railing(b, 1, 69, w - 3);
      if (f.wallScale < .9) {
        for (const u of [10, 47, 91]) windowBay(b, u, 94, 24, 32);
        b.hatch(5, 139, w - 8, 15, 17, paint.umber);
      }
    });
  }
  b.place(0, 831, f.wallScale, () => {
    row(b, [[-486, 15, 159, lime], [-304, -32, 145, brick, 'clothes'], [-143, 13, 190, chalk, 'tank'], [66, -13, 123, rose], [211, 17, 145, blue, 'tank'], [379, -32, 127, lime]], f.edge / f.wallScale);
    cables(b, 235, -48, -466);
    cables(b, -358, -92, 193);
  });
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) bough(b, sign * (f.edge - b.r(0, 93)), b.r(762, 924), b.r(49, 94), jungle);
  }
}
