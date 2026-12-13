import { Brush, type Frame, type Path, mix, paint } from './brush.ts';

export function sky(b: Brush, f: Frame, alpine: boolean): void {
  const e = f.edge + 25;
  b.box(-e, 0, 2 * e, 920, paint.paper);
  const blue = alpine ? '#2774aa' : '#6093a4';
  const light = alpine ? '#9acddd' : '#ffe1ad';
  const evening = alpine ? '#c2d9dc' : '#ed9974';
  for (let i = 0; i < 6; i++) {
    const y = 130 + i * 69;
    b.tint([[-e, -10], [e, -10], [e, y - 45], [e * .5, y - 70], [-e * .25, y + 70], [-e, y]],
      i < 3 ? blue : light, alpine ? .26 : .14, 24);
  }
  for (let i = 0; i < 88; i++) {
    const y = b.r(-10, 555), x = b.r(-e, e);
    const color = y < 185 ? blue : y < 315 ? light : evening;
    b.dab(x, y, b.r(92, 390), b.r(16, 135), color, b.r(.03, .17), b.r(-.33, .03));
  }
  // Broken cloud banks, with paper showing through the upper edges.
  for (const [cx, cy, size] of [[-.87, 272, 1], [.41, 215, 1.15], [.92, 143, .67], [.77, 335, .85], [-.52, 54, .6]]) {
    for (let i = 0; i < 37; i++) {
      const dx = b.r(-225, 220) * size;
      const y = cy + b.r(-58, 54) * size - dx * .19 + Math.abs(dx) * .13;
      b.dab(cx * e + dx, y, b.r(41, 170), b.r(7, 52) * size,
        y < cy + 23 ? paint.paper : b.pick([evening, light, '#97849c']), b.r(.08, .36), -.12);
    }
  }
  if (alpine) return;
  for (let i = 0; i < 52; i++) {
    const x = b.r(.02, 1.14) * e;
    b.dab(x, b.r(238, 463) - x * .16, b.r(34, 210), b.r(6, 33), b.pick(['#ffbf77', '#ffd891', '#fff8cf']), b.r(.08, .3), -.15);
  }
  for (const [x, y, span, dy] of [[.45, 193, 14, -3], [.56, 180, 10, 2], [.65, 205, 8, 0], [.34, 219, 7, -1], [.72, 197, 5, -2]]) {
    const u = e * x;
    b.line([[u - span, y - 3], [u - span * .35, y - 2], [u, y + 2], [u + span * .42, y + dy - 3], [u + span, y + dy - 5]], span * .17, paint.slate);
  }
}

export const canopy = ['#183934', '#285648', '#597341', '#a1a341', '#d3b448'];
export const jungle = ['#1d303e', '#274647', '#466551', '#828646', '#c2a34b'];

export function bough(b: Brush, x: number, y: number, radius: number, colors = canopy, density = 1): void {
  const n = Math.ceil(radius * density * 1.8);
  const branch = colors[0];
  b.dab(x, y, radius, radius * .86, colors[1], 1);
  for (let i = 0; i < n; i++) {
    const a = b.r(-Math.PI, Math.PI);
    const reach = Math.sqrt(b.roll()) * radius;
    const dx = Math.cos(a) * reach, dy = Math.sin(a) * reach * .87;
    const u = x + dx, v = y + dy;
    const value = (dx - dy) / radius + b.r(-.82, .82);
    const color = colors[value > 1.6 ? 4 : value > 1.03 ? 3 : value > .3 ? 2 : value > -.35 ? 1 : 0];
    const s = b.r(.08, .32) * radius;
    b.dab(u, v, s, s * .74, color, b.r(.34, .94), -.34);
    if (i % 4 === 0 && reach > .55 * radius) {
      b.line([[x + dx * .46, y + dy * .37 + 9], [u - dx * .23, v + 5], [u + 1, v - 4]], b.r(.55, 1.78), branch, .69);
    }
    if (i % 2 === 0) {
      const leaves: Path = [];
      for (let j = 0; j < 7; j++) leaves.push([u + j * 2 - 6 + b.r(-3, 3), v + b.r(-5, 4) - j * .6]);
      b.line(leaves, b.r(.45, 2.3), value > .92 ? b.pick([paint.sun, color, branch]) : branch, b.r(.44, .87));
      b.dab(u + b.r(-9, 9), v - 8, b.r(1, 4), b.r(1, 3), color, .93);
    }
  }
}

export function tree(b: Brush, x: number, y: number, h: number, colors = canopy): void {
  b.tint([[x - h * .044, y], [x + 3, y - h * .77], [x + h * .052, y]], '#473b2b', .94);
  for (let i = 0; i < 13; i++) {
    const dx = b.r(-.31, .31) * h;
    const v = y - h * b.r(.44, .95) + Math.abs(dx) * .3;
    b.line([[x, y + 4], [x + b.r(-7, 7), y - h * .31], [x + dx * .71, v + 37], [x + dx, v]], h * .014, colors[0]);
    bough(b, x + dx, v, b.r(.106, .22) * h, colors, .7);
  }
}

export function woodedRidge(b: Brush, profile: Path, color: string, light: string, size: number): void {
  b.tint([...profile, [profile.at(-1)![0], 925], [profile[0][0], 925]], color, 1, size * .55);
  for (let i = 1; i < profile.length; i++) {
    const [x, y] = profile[i - 1], [u, v] = profile[i];
    const count = Math.ceil(Math.hypot(x - u, y - v) / (size * .4));
    for (let j = 0; j < count; j++) {
      const a = mix(x, u, j / count), d = mix(y, v, j / count) + b.r(-.43, .45) * size;
      const s = b.r(.4, 1.3) * size;
      b.dab(a, d, s, s * .88, color, .91);
      b.dab(a + 4, d - s * .42, s * .6, s * .42, light, b.r(.1, .48));
      b.dab(a + b.r(-15, 15), d + b.r(8, 112), 2 * s, 1.23 * s, b.pick([light, paint.slate]), b.r(.08, .27), .4);
    }
  }
}
