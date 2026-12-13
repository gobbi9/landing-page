export type Point = [x: number, y: number];
export type Path = Point[];
export type Sheet = CanvasRenderingContext2D;

export const paint = {
  paper: '#fbf6e9', ink: '#22232a', umber: '#60392c', slate: '#384559',
  sun: '#ffda85', tile: '#c4532c', cobalt: '#276694', pine: '#173e3d',
};
export const height = 900;
export const seed = 18473;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number): number => a + t * (b - a);
export function ease(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function random(seed: number): () => number {
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
}

export interface Frame {
  width: number;
  edge: number;
  palaceScale: number;
  streetScale: number;
  wallScale: number;
}

export function framing(width: number): Frame {
  return {
    width, edge: width / 2,
    palaceScale: Math.min(1.02, width / 975),
    streetScale: Math.min(1.1, width / 865),
    wallScale: Math.min(1.18, width / 840),
  };
}

function fill(ctx: Sheet, path: Path, color: string | CanvasGradient, alpha: number): void {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of path) ctx.lineTo(x, y);
  ctx.fill();
}

// Subdivide a brush edge, keeping the ends pinned to architectural corners.
function broken(path: Path, step: number, scatter: number, rng: () => number): Path {
  const points: Path = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1];
    const [u, v] = path[i];
    const n = Math.ceil(Math.hypot(u - x, v - y) / step);
    for (let j = 1; j < n; j++) points.push([
      mix(x, u, j / n) + scatter * (rng() - .5),
      mix(y, v, j / n) + scatter * (rng() - .5),
    ]);
    points.push(path[i]);
  }
  return points;
}

export class Brush {
  wash: Sheet;
  ink: Sheet;
  roll: () => number;
  private sheets: Sheet[];
  private clock?: Sheet;
  private undercoat?: Sheet;
  private timing = random(seed + 23);

  constructor(wash: Sheet, ink: Sheet, seed: number, clock?: Sheet, undercoat?: Sheet) {
    this.wash = wash;
    this.ink = ink;
    this.roll = random(seed);
    this.clock = clock;
    this.undercoat = undercoat;
    this.sheets = [wash, ink];
    if (clock) this.sheets.push(clock);
    if (undercoat) this.sheets.push(undercoat);
  }

  r(lo: number, hi: number): number { return mix(lo, hi, this.roll()); }
  pick<T>(items: T[]): T { return items[Math.floor(this.roll() * items.length)]; }

  place(x: number, y: number, scale: number, draw: () => void, slope = 0): void {
    for (const ctx of this.sheets) {
      ctx.save();
      ctx.transform(scale, slope * scale, 0, scale, x, y);
    }
    draw();
    for (const ctx of this.sheets) ctx.restore();
  }

  clip(path: Path, draw: () => void): void {
    for (const ctx of this.sheets) {
      ctx.save();
      ctx.beginPath();
      for (const [x, y] of path) ctx.lineTo(x, y);
      ctx.clip();
    }
    draw();
    for (const ctx of this.sheets) ctx.restore();
  }

  // Keep the large planes separately so they can be laid in before any
  // shutters, brickwork, balcony railings or cast shadows touch the paper.
  plane(path: Path, color: string, opacity = 1, bleed = 0): void {
    if (this.undercoat) fill(this.undercoat, path, color, opacity);
    this.tint(path, color, opacity, bleed);
  }

  tint(path: Path, color: string, opacity = 1, bleed = 0): void {
    const edge = bleed ? broken([...path, path[0]], Math.max(3, bleed * .78), bleed, this.roll) : path;
    fill(this.wash, edge, color, opacity);
    if (opacity === 1) {
      this.ink.globalCompositeOperation = 'destination-out';
      fill(this.ink, edge, color, 1);
      this.ink.globalCompositeOperation = 'source-over';
    }
  }

  box(x: number, y: number, w: number, h: number, color: string, opacity = 1): void {
    this.wash.globalAlpha = opacity;
    this.wash.fillStyle = color;
    this.wash.fillRect(x, y, w, h);
  }

  // A wet patch with irregular lobes. Successive patches leave tide lines where they overlap.
  dab(x: number, y: number, w: number, h: number, color: string, opacity: number, tilt = 0): void {
    const path: Path = [];
    const count = Math.min(62, Math.ceil(9 + w * .45));
    for (let i = 0; i < count; i++) {
      const a = i * Math.PI * 2 / count;
      const u = w * Math.cos(a) * this.r(.66, 1.13);
      path.push([x + u, y + h * Math.sin(a) * this.r(.62, 1.16) + u * tilt]);
    }
    this.tint(path, color, opacity);
  }

  // Draw both edges of the nib, varying pressure continuously, occasionally lifting it.
  line(path: Path, size = 1, color = paint.ink, alpha = .88): void {
    const points = broken(path, 5 + size, .54 + size * .38, this.roll);
    const front: Path = [], back: Path = [];
    if (points.length === 2) {
      const [[x, y], [u, v]] = points;
      points.splice(1, 0, [mix(x, u, .42), mix(y, v, .42)]);
    }
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      const [a, b] = points[Math.max(i - 1, 0)];
      const [c, d] = points[Math.min(i + 1, points.length - 1)];
      const lift = i === 0 || i === points.length - 1 || this.roll() < .055;
      const pressure = size * (lift ? .07 : this.r(.27, .81)) / (Math.hypot(c - a, d - b) || 1);
      const dx = (d - b) * pressure, dy = (a - c) * pressure;
      front.push([x + dx, y + dy]);
      back.push([x - dx, y - dy]);
    }
    const ribbon = front.concat(back.reverse());
    fill(this.ink, ribbon, color, alpha);
    if (this.clock) {
      // Encode the order along each finishing mark. The separate random stream
      // keeps the shape of the ink independent of the timing of the pen lifts.
      const [x, y] = path[0], [u, v] = path.at(-1)!;
      const wait = Math.floor(this.timing() * 168);
      const duration = Math.min(86, Math.hypot(u - x, v - y) * .7);
      const start = `rgb(${wait},0,0)`;
      if (duration > 6) {
        const clock = this.clock.createLinearGradient(x, y, u, v);
        clock.addColorStop(0, start);
        clock.addColorStop(1, `rgb(${wait + duration},0,0)`);
        fill(this.clock, ribbon, clock, 1);
      } else fill(this.clock, ribbon, start, 1);
    }
  }

  stroke(x: number, y: number, u: number, v: number, width = 1, ink = paint.ink, alpha = .9): void {
    this.line([[x, y], [u, v]], width, ink, alpha);
  }

  hatch(x: number, y: number, w: number, h: number, count: number, color = paint.ink, opacity = .65): void {
    for (let i = 0; i < count; i++) {
      const u = x + this.r(0, w);
      this.stroke(u, y + this.r(-1, 1), u - h * .43, y + h * this.r(.35, 1.2), this.r(.38, 1.65), color, opacity);
    }
  }
}
