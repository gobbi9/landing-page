import { Brush, mix, paint, type Frame, type Path } from './brush.ts';
import { sky, tree } from './air.ts';
import type { Strokes } from './strokes.ts';

const timber = '#392e32', tile = '#cc623d', plaster = '#f9e6c7';
const bronze = '#203942', shadow = '#111e29', patina = '#67928e', glint = '#a6c1af';
const stone = '#e4c89d', stoneShade = '#997f68';

function roof(b: Brush, shape: Path): void {
  b.tint(shape, tile, 1, 3);
  b.clip(shape, () => {
    for (let i = 0; i < 76; i++) {
      b.dab(b.r(-920, 1120), b.r(142, 665), b.r(34, 171), b.r(14, 92), b.pick(['#ffb45e', '#a63626', '#65363a', '#fff1be']), b.r(.06, .31), -.15);
    }
    for (let j = 0; j < 40; j++) {
      const y = 96 + j * 16;
      for (let i = 0; i < 93; i++) {
        const x = -1160 + i * 26 - (j % 2) * 13, v = y - x * .104;
        if (b.roll() < .24) continue;
        b.line([[x, v], [x + 17, v - 1], [x + 22, v - 5], [x + 32, v - 5]], b.r(.72, 2), '#6c3227', b.r(.35, .85));
        if (b.roll() < .47) b.stroke(x + 3, v - 1, x + 9, v - 16, 1.65, paint.sun, .82);
      }
    }
  });
  b.line(shape, 3.5, timber);
  b.line(shape.map(([x, y]) => [x, y - 6]), 2.1, paint.slate);
}

function frameHouse(b: Brush, w: number): void {
  b.tint([[0, 0], [w, 0], [w, 615], [0, 615]], plaster);
  for (let j = 0; j < 4; j++) {
    const v = j * 142;
    b.box(0, v + 4, w, 27, '#705452', .41);
    b.box(0, v, w, 12, timber);
    const n = Math.max(2, Math.round(w / 76)), d = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * d;
      b.box(x - 5, v, 12, 142, timber);
      if ((i + 2 * j) % 5 === 0) {
        b.line([[x + 2, v + 12], [x + d - 4, v + 105]], 10, timber);
        b.line([[x + d - 4, v + 14], [x + 3, v + 106]], 11, timber);
      } else {
        b.box(x + 13, v + 16, d - 24, 86, b.pick([paint.slate, '#435c63', '#322e36']));
        b.tint([[x + 16, v + 20], [x + d - 16, v + 22], [x + 16, v + 82]], '#aececc', .37);
        b.line([[x + 12, v + 101], [x + 12, v + 15], [x + d - 10, v + 15], [x + d - 10, v + 101]], 2.6);
        b.stroke(x+d/2, v+15, x+d/2, v+102, 4.2, paint.paper);
        for (const y of [45, 73]) b.stroke(x + 12, v + y, x + d - 9, v + y, 3.7, paint.paper);
        b.hatch(x + 16, v + 16, d - 26, 13, 11);
      }
      b.box(x - 3, v + 113, d + 5, 18, timber);
      b.line([[x, v + 122], [x + d * .25, v + 116], [x + d * .75, v + 127], [x + d, v + 120]], 2, tile);
      b.box(x, v + 117, 7, 7, '#ef9d4a');
      b.stroke(x, v - 2, x + d, v, 3);
      b.stroke(x, v + 1, x - 2, v + 141, 2.5);
    }
    b.stroke(-6, v + 106, w + 5, v + 106, 6.5, timber);
    b.stroke(0, v + 109, w, v + 109, 2.8, '#b44c31');
  }
}

function gable(b: Brush): void {
  const triangle: Path = [[-212, 390], [0, 0], [211, 390]];
  b.tint(triangle, plaster);
  b.tint([[-205, 391], [-4, 8], [197, 390], [158, 389], [4, 81], [-146, 388]], '#755953', .37);
  b.line(triangle, 19, timber);
  b.line([[-217, 390], [-6, -15], [218, 391]], 4.6);
  for (const v of [154, 305, 362, 385]) {
    const w = v * .52;
    b.box(-w, v, 2 * w, 10, timber);
    b.stroke(-w - 8, v, w + 8, v, 3.5);
  }
  for (const side of [-1, 1]) b.stroke(66 * side, 141, 65 * side, 356, 15, timber);
  const arch: Path = [[-47, 304], [-47, 225], [-35, 203], [-15, 187], [0, 163], [16, 188], [38, 209], [46, 227], [46, 304]];
  b.tint(arch, '#597d76');
  b.line(arch, 12, timber);
  b.line(arch, 3, tile);
  b.stroke(0, 166, 0, 301, 3, timber);
  b.hatch(-39, 225, 79, 36, 21, timber, .4);
  b.box(-67, 316, 134, 43, timber);
  for (let i = -5; i <= 5; i++) b.stroke(i*10, 328, i*10 + b.r(-2, 5), 342, 2.4, paint.sun);
  b.place(-187, 394, 1, () => frameHouse(b, 374));
}

export function burgplatz(b: Brush, f: Frame): void {
  sky(b, f, true);
  const x = -Math.min(363, f.edge * .68), g = Math.min(1, f.width / 890);
  const e = f.edge + 60;
  b.place(-e, 666 + e * .056, 1, () => frameHouse(b, 2*e), -.056);
  roof(b, [[-e, 396], [x - 253, 328], [x + 18, 210], [e, 95], [e, 653 - e * .056], [-e, 653 + e * .056]]);
  for (let u = 355; u < e; u += 192) {
    const y = 428 - .13 * u;
    b.tint([[u, y], [u + 32, y - 54], [u + 129, y - 65], [u + 105, y + 35], [u - 9, y + 45]], '#8b4333');
    b.tint([[u, y], [u + 95, y - 11], [u + 94, y + 28], [u - 3, y + 37]], paint.slate);
    b.stroke(u - 9, y - 3, u + 106, y - 13, 6);
    b.hatch(u + 7, y, 92, 26, 27);
  }
  b.place(x, 616 - 384 * g, g, () => gable(b), -.065);
  if (e > 608) b.place(-e + 25, 367, .89, () => gable(b), -.06);
  if (e > 538) tree(b, e - 33, 988, 438, ['#3d3932', '#746039', '#b76726', '#d78a2a', '#ffc756']);
}

// The paws recede towards the right with the top of the plinth. Keep the
// belly, the two rear hocks and the open mouth distinct at phone scale.
const lion: Path = [
  [-216, 573], [-213, 548], [-201, 488], [-165, 426], [-155, 380], [-143, 338], [-124, 316],
  [-95, 304], [-43, 296], [10, 284], [37, 262], [62, 216], [79, 168], [88, 139], [83, 118],
  [90, 108], [102, 111], [115, 104], [143, 102], [160, 109], [182, 124], [204, 126], [218, 136],
  [221, 154], [216, 169], [202, 175], [175, 173], [166, 185], [169, 196], [192, 200], [207, 197],
  [211, 203], [201, 216], [183, 225], [169, 226], [170, 269], [179, 307], [173, 351], [156, 384],
  [128, 415], [111, 427], [99, 455], [98, 507], [116, 514], [117, 527], [73, 531], [70, 498],
  [69, 441], [57, 417], [26, 413], [8, 407], [-37, 409], [-73, 417], [-104, 423], [-137, 453],
  [-170, 494], [-185, 547], [-165, 556], [-160, 568], [-181, 575],
];
const plinth: Path = [[-274, 933], [-259, 681], [-277, 665], [-257, 621], [-223, 600], [-224, 569], [130, 512], [227, 548], [251, 663], [229, 688], [250, 933]];
const tablet: Path = [[88, 658], [87, 552], [96, 529], [114, 519], [128, 492], [145, 482], [166, 483], [184, 495], [194, 519], [218, 531], [227, 553], [226, 673]];

function pedestal(b: Brush): void {
  b.plane(plinth, stone);
  b.clip(plinth, () => {
    b.tint([[87, 541], [270, 587], [268, 945], [66, 940]], stoneShade, .94, 3);
    b.tint([[-242, 589], [80, 531], [85, 598], [-261, 654]], '#9d9e78', .78, 4);
    for (let i = 0; i < 137; i++) {
      const x = b.r(-277, 230), y = b.r(528, 926);
      b.dab(x, y, b.r(7, 42), b.r(12, 62), b.pick([paint.paper, stoneShade, '#739485', '#893f27']), b.r(.04,.19), -.16);
      if (i % 5 === 0) b.stroke(x, y, x - 2, y + b.r(7, 52), 1.3, paint.umber, .44);
    }
    for (let j = 0; j < 5; j++) {
      const v = 724 + j * 60;
      b.stroke(-280, v, 87, v - 59, 1.7, paint.umber, .66);
      for (let i = 0; i < 3; i++) {
        const x = i*132 - 227 + (j%2)*58;
        b.stroke(x, v - (x+280)*.16, x - 3, v + 60 - (x+280)*.16, 2, paint.umber, .56);
      }
    }
    b.tint([[-271, 668], [108, 604], [96, 679], [-272, 728]], '#593d2e', .5);
  });
  b.line(plinth, 3.7);
  for (const y of [585, 643, 661, 677]) b.stroke(-278, y, 86, y-61, y === 661 ? 8 : 2.3, paint.umber);
  b.stroke(-270, 648, 87, 586, 5, paint.paper);
  for (const x of [90, 183]) {
    b.box(x, 690, 37, 231, stone);
    b.line([[x - 9, 915], [x, 737], [x - 12, 702], [x + 43, 705], [x + 32, 735], [x + 36, 927]], 3, paint.umber);
    b.stroke(x + 6, 711, x + 6, 928, 8, paint.paper, .63);
  }
  b.tint(tablet, '#d3b990');
  b.line([...tablet, tablet[0]], 6, '#66503c');
  b.line(tablet.map(([x,y]) => [x + (x < 150 ? 6 : -6),y + 7]), 3.5, '#fff0c9');
  for (let j = 0; j < 11; j++) {
    for (let i = 0; i < 15; i++) {
      const x = 101 + i*7.4, y = 544 + j*10 + i*.86;
      if (b.roll() > .18) b.stroke(x,y,x + b.r(-2,2),y + b.r(3,7),1.35,'#685442',.72);
    }
  }
  for (const v of [665, 674, 688, 697]) b.stroke(78,v,238,v+17,4,paint.umber);
}

function sculpture(b: Brush): void {
  b.plane([[-124, 381], [-43, 401], [-99, 486], [-117, 545], [-94, 554], [-100, 564], [-146, 563], [-139, 475]], shadow);
  b.plane([[131, 373], [151, 361], [154, 503], [173, 511], [172, 524], [139, 526]], shadow);
  b.line([[-98, 339], [-149, 365], [-172, 453], [-206, 544], [-236, 553], [-250, 542]], 12, bronze);
  b.plane(lion, bronze);
  b.clip(lion, () => {
    b.tint([[-260, 574], [-158, 255], [88, 248], [18, 369], [-91, 345], [-168, 481]], '#537782', .99, 6);
    b.tint([[-153, 462], [-99, 357], [-24, 380], [42, 373], [86, 492]], shadow, .92, 5);
    for (let i = 0; i < 115; i++) b.dab(b.r(-190,194), b.r(107,510), b.r(3,35), b.r(6,51), b.pick([patina, shadow, '#496374', bronze]), b.r(.1,.42), -.8);
    // Cast locks in overlapping courses, with a glint along the windward edge.
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 8; i++) {
        const u = 66 - j*12 + i*23 + (j%2)*8, v = 159 + j*39 + Math.sin(i*.71)*14;
        const d = (i-4)*3;
        b.tint([[u,v],[u+15,v-9],[u+22+d,v+24],[u+10+d,v+58],[u-3+d,v+38]], b.pick([bronze,'#31545a',shadow]), .87);
        b.line([[u,v],[u-4+d,v+27],[u+9+d,v+55],[u+20+d,v+23]], 2.75, shadow);
        b.line([[u+1,v+6],[u+3+d,v+21],[u+8+d,v+37]], b.r(1.5,4.7), patina,.83);
      }
    }
    b.line([[-202,547],[-182,486],[-153,432],[-146,358],[-119,322],[-66,305],[8,287]], 9, glint);
    b.line([[-164,425],[-119,366],[-83,352],[-9,377]], 3.5, shadow);
    b.line([[73,531],[77,465],[66,419],[59,370]], 6, patina);
    b.tint([[87,132],[137,93],[236,131],[204,179],[170,171],[161,188],[210,210],[169,232],[123,216],[92,164]], '#42606a');
    b.tint([[101,119],[145,101],[176,134],[154,153],[129,144],[120,179]], patina,.79);
    b.tint([[151,171],[180,150],[221,155],[216,177],[174,180],[174,198],[211,206],[177,215],[152,206]], shadow);
  });
  b.line([...lion, lion[0]], 4.6, '#131f28');
  b.line([[25,287],[62,220],[87,142],[97,119],[138,102],[180,124]], 4.6, glint);
  b.line([[101,151],[88,127],[92,111],[108,122],[107,139]], 6, shadow);
  b.line([[122,147],[145,139],[163,145],[177,157]], 5, shadow);
  b.tint([[137,149],[155,143],[151,155],[140,155]], '#0e1a20');
  b.stroke(142,148,151,147,3.3, paint.sun);
  b.line([[192,128],[217,134],[211,148],[194,143],[193,132]], 6, shadow);
  b.stroke(193,127,214,132,3.5, glint);
  b.line([[158,186],[166,169],[189,161],[216,167]], 5, shadow);
  b.tint([[191,169],[200,169],[196,185]], patina);
  b.line([[164,204],[193,205],[210,201]], 4.4, glint);
  for (let i = 0; i < 4; i++) b.stroke(-209+i*10,552,-211+i*10,571,2.6,patina);
  b.hatch(-93,385,98,27,32,shadow,.77);
}

function scale(f: Frame): number { return Math.min(1.012, f.width / 592); }

export function brunswickLion(b: Brush, f: Frame): void {
  const s = scale(f);
  b.place(0, 648 * (1-s), s, () => { sculpture(b); pedestal(b); });
}

export function lionStudy(pen: Strokes, f: Frame): void {
  const s = scale(f);
  const local = (path: Path): Path => path.map(([x,y]) => [x*s, mix(648,y,s)]);
  pen.sketch([plinth, tablet, lion].map(local), .472, .519, 3.4, .94);
  pen.sketch([local([[-267,668],[89,599]]), local([[-130,541],[-117,472],[-57,387]]),
    local([[98,136],[124,197],[173,226]]), local([[141,146],[156,144],[170,156]])], .514, .532, 2.1, .85);
}
