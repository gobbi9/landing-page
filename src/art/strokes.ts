import { clamp, mix, random, seed, type Path, type Point } from './brush.ts';

// Four independent loads on the brush: Rio, fresh blue, ochre and leaf green.
export type Load = [number, number, number, number];
export const rioWash: Load = [1, 0, 0, 0];
export const blueWash: Load = [0, 1, 0, 0];
export const ochreWash: Load = [0, 0, 1, 0];
export const leafWash: Load = [0, 0, 0, 1];

function length(path: Path): number {
  let distance = 0;
  for (let i = 1; i < path.length; i++) {
    distance += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  }
  return distance;
}

// Two vertices per pressure sample. A timestamp on each pair lets the nib
// stop anywhere along a curve, including on the way back through a stroke.
export class Strokes {
  vertices: number[] = [];
  runs: { first: number; start: number; dry: number }[] = [];
  roll = random(seed + 67);

  run(path: Path, from: number, to: number, width: number, load: Load, strength = 1): void {
    const pen = width < 6;
    const distance = length(path);
    if (!distance) return;
    // Include the frayed tip and the time it takes for water to spread. Once
    // dry, the stroke has exactly the same footprint at every later progress.
    const tip = width * (to - from) / distance;
    this.runs.push({ first: this.vertices.length / 10, start: from - tip * .5, dry: to + .013 + tip });
    const points: Point[] = [path[0]];
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1], [u, v] = path[i];
      const n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / (pen ? 4 : 11)));
      for (let j = 1; j <= n; j++) points.push([mix(x, u, j / n), mix(y, v, j / n)]);
    }
    const color = load.map(value => value * strength);
    let travelled = 0;
    const phase = this.roll() * 31;
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      const [a, b] = points[Math.max(0, i - 1)];
      const [c, d] = points[Math.min(points.length - 1, i + 1)];
      travelled += Math.hypot(x - a, y - b);
      const t = clamp(travelled / distance);
      const tangent = Math.hypot(c - a, d - b) || 1;
      const pressure = .91 + .095 * Math.sin(phase + t * 8) + (this.roll() - .5) * (pen ? .68 : .13);
      const taper = Math.min(1, Math.min(t, 1 - t) * distance / width);
      const half = width * .5 * pressure * (pen ? mix(.16, 1, taper) : mix(.09, 1, Math.sqrt(taper)));
      const drift = (this.roll() - .5) * (pen ? 1.75 : 4.8);
      for (const side of [-1, 1]) {
        const offset = (drift + half * side) / tangent;
        const vertex = [x + (d - b) * offset, y - (c - a) * offset,
          side, travelled, mix(from, to, t), tip, ...color];
        // Degenerate triangles lift the brush between runs in one triangle strip.
        if (i === 0 && side === -1 && this.vertices.length) this.vertices.push(...this.vertices.slice(-10), ...vertex);
        this.vertices.push(...vertex);
      }
    }
  }

  // Schedule a series of distinct pen lifts, not a wipe across their bounding box.
  sketch(paths: Path[], start: number, finish: number, width: number, darkness: number): void {
    const lengths = paths.map(path => length(path) + 26);
    const speed = (finish - start) / lengths.reduce((a, b) => a + b, 0);
    let time = start;
    paths.forEach((path, i) => {
      const end = time + lengths[i] * speed;
      this.run(path, time, end - 12 * speed, width, [1, 0, 0, 0], darkness);
      time = end;
    });
  }
}
