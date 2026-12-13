import { Brush, ease, framing, height, seed, type Frame, type Sheet } from './art/brush.ts';
import { rio } from './art/rio.ts';

import { terraceDetails, terraceFronts } from './art/terraces.ts';
import { burgplatz, brunswickLion } from './art/braunschweig.ts';
import { schlossgarten, karlsruhePalace } from './art/karlsruhe.ts';
import { finished, lionComplete, rioComplete, session } from './art/session.ts';
import type { Strokes } from './art/strokes.ts';
import { vertex, paper, pigment, drawing, strokeVertex, stroke } from './shaders.ts';

type GL = WebGL2RenderingContext;
type Size = [width: number, height: number];

function program(gl: GL, fragment: string, positions = vertex): WebGLProgram {
  const result = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, positions], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(result, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(result);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
    const log = gl.getAttachedShaders(result)?.map(s => gl.getShaderInfoLog(s));
    throw new Error(`${gl.getProgramInfoLog(result)} ${log?.join(' ')}`);
  }
  return result;
}

function texture(gl: GL, unit: number, [w, h]: Size, layers = 1): WebGLTexture {
  const tex = gl.createTexture()!;
  const target = layers === 1 ? gl.TEXTURE_2D : gl.TEXTURE_2D_ARRAY;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, tex);
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (layers === 1) gl.texStorage2D(target, 1, gl.RGBA8, w, h);
  else gl.texStorage3D(target, 1, gl.RGBA8, w, h, layers);
  return tex;
}

function sheet([w, h]: Size, frame: Frame, strip: boolean): Sheet {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(w / frame.width, h / (strip ? 270 : height));
  ctx.translate(frame.edge, strip ? -630 : 0);
  return ctx;
}

function ribbons(gl: GL, marks: Strokes): { draw: (first?: number, end?: number) => void; dispose: () => void } {
  const vao = gl.createVertexArray(), buffer = gl.createBuffer();
  const count = marks.vertices.length / 10;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(marks.vertices), gl.STATIC_DRAW);
  for (const [index, offset, size] of [[0, 0, 2], [1, 2, 4], [2, 6, 4]]) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, 40, offset * 4);
  }
  gl.bindVertexArray(null);
  return {
    draw(first = 0, end = count) {
      if (first >= end) return;
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, first, end - first);
      gl.bindVertexArray(null);
    },
    dispose() {
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(buffer);
    },
  };
}

interface Scene {
  draw: (progress: number, dark?: boolean) => void;
  dispose: () => void;
}

export function painting(gl: GL): Scene {
  const { drawingBufferWidth: w, drawingBufferHeight: h } = gl;
  const frame = framing(height * w / h);
  const screen: Size = [w, h];
  // Keep linework at display resolution even on small, low-core devices.
  const limit = navigator.hardwareConcurrency <= 4 ? 425_000 : 850_000;
  const ratio = Math.min(.75, Math.sqrt(limit / (w * h)));
  const wet: Size = [Math.ceil(w * ratio), Math.ceil(h * ratio)];
  const bottom = ([w, h]: Size): Size => [w, Math.ceil(h * .3)];
  const fibre = program(gl, paper), color = program(gl, pigment), pen = program(gl, drawing);
  const grain = texture(gl, 0, screen), wash = texture(gl, 1, wet);
  const landscapes = texture(gl, 2, wet, 8), foregrounds = texture(gl, 3, bottom(wet), 2);
  const contours = texture(gl, 4, screen, 8), details = texture(gl, 5, bottom(screen), 2);
  const deposits = texture(gl, 6, wet), dry = texture(gl, 7, wet);
  const brushwork = program(gl, stroke, strokeVertex);
  const chapters = session(frame).map(({ washes, study }) => ({
    runs: washes.runs, end: washes.vertices.length / 10,
    brush: ribbons(gl, washes), pen: ribbons(gl, study),
  }));
  let chapter = 0;
  const pencil = gl.getUniformLocation(brushwork, 'pencil');
  const pressure = gl.getUniformLocation(brushwork, 'pressure');
  const target = gl.createFramebuffer();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const passes = [fibre, color, pen, brushwork];
  for (const pass of passes) {
    gl.useProgram(pass);
    gl.uniform2f(gl.getUniformLocation(pass, 'sheet'), frame.width, height);

    for (const [name, unit] of Object.entries({ grain: 0, wash: 1, views: pass === color ? 2 : 4, fronts: pass === color ? 3 : 5, body: 3, deposits: 6, colorLayers: 2 })) {
      gl.uniform1i(gl.getUniformLocation(pass, name), unit);
    }
  }

  const locations = new Map(passes.map(pass => [pass, gl.getUniformLocation(pass, 'journey')]));
  function begin(pass: WebGLProgram, size: Size, output: WebGLTexture | null, progress: number): void {
    gl.bindFramebuffer(gl.FRAMEBUFFER, output ? target : null);
    if (output) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, output, 0);
    gl.useProgram(pass);
    gl.uniform1f(locations.get(pass) ?? null, progress);
    gl.viewport(0, 0, ...size);
  }

  // Only freeze a contiguous prefix: alternating the order of two translucent
  // dabs can change rounding. On reversal, leave a short runway for scrubbing.
  let settled = 0, dryAt = -1;
  function paint(progress: number): void {
    const next = progress <= .4 ? 0 : progress <= .69 ? 1 : 2;
    if (next !== chapter) {
      settled = 0;
      chapter = next;
    }
    const { runs, end, brush } = chapters[chapter];
    begin(brushwork, wet, dry, progress);
    gl.uniform1i(pencil, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    const rewind = dryAt > progress;
    if (rewind || !settled) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      settled = 0;
      dryAt = -1;
    }
    const first = runs[settled]?.first ?? end;
    const cutoff = progress < previous ? progress - .065 : progress;
    while (settled < runs.length && runs[settled].dry <= cutoff) {
      dryAt = Math.max(dryAt, runs[settled++].dry);
    }
    const active = runs[settled]?.first ?? end;
    brush.draw(first, active);
    gl.activeTexture(gl.TEXTURE6);
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, ...wet);
    begin(brushwork, wet, deposits, progress);
    let last = runs.length;
    while (last > settled && runs[last - 1].start > progress) last--;
    brush.draw(active, runs[last]?.first ?? end);
    gl.disable(gl.BLEND);
  }

  function sketch(progress: number): void {
    begin(brushwork, screen, null, progress);
    gl.uniform1i(pencil, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const fade = [ease(.15, .35, progress) * .91, ease(.533, lionComplete, progress), ease(.818, finished, progress)];
    gl.uniform1f(pressure, 1 - fade[chapter]);
    chapters[chapter].pen.draw();
    gl.disable(gl.BLEND);
  }

  function upload(unit: number, layer: number, { canvas }: Sheet): void {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, canvas.width, canvas.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  }

  begin(fibre, screen, grain, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const ground = sheet(wet, frame, false), base = sheet(wet, frame, false);
  const ink = sheet(screen, frame, false), clock = sheet(screen, frame, false);
  rio(new Brush(ground, ink, seed, clock, base), frame);
  upload(2, 0, ground);
  upload(2, 1, base);
  upload(4, 0, ink);
  upload(4, 1, clock);
  // Each city has its own background, transparent landmark and flat undercoat.
  // Cache separate layers so late strokes cannot repaint the scenery behind them.
  for (const [slot, scenery, subject] of [[2, burgplatz, brunswickLion], [5, schlossgarten, karlsruhePalace]] as const) {
    for (const ctx of [ground, base, ink, clock]) ctx.clearRect(-frame.edge, 0, frame.width, height);
    scenery(new Brush(ground, ink, seed + slot), frame);
    upload(2, slot, ground);
    upload(4, slot, ink);
    for (const ctx of [ground, ink]) ctx.clearRect(-frame.edge, 0, frame.width, height);
    subject(new Brush(ground, ink, seed + slot + 1, clock, base), frame);
    upload(2, slot + 1, ground);
    upload(2, slot + 2, base);
    upload(4, slot + 1, ink);
    upload(4, slot + 2, clock);
  }
  ground.canvas.width = base.canvas.width = ink.canvas.width = clock.canvas.width = 0;
  const plaster = sheet(bottom(wet), frame, true), nib = sheet(bottom(screen), frame, true);
  function paintStrip(layer: number, progress: number): void {
    for (const ctx of [plaster, nib]) ctx.clearRect(-frame.edge, 630, frame.width, 270);
    const brush = new Brush(plaster, nib, seed + 11 + layer);
    [terraceFronts, terraceDetails][layer](brush, frame, progress);
    upload(3, layer, plaster);
    upload(5, layer, nib);
  }
  paintStrip(1, 0);
  let previous = -1, night = false;
  return {
    draw(progress, dark = false) {
      let p = Math.min(progress, finished);
      if (p >= rioComplete && p <= .4) p = rioComplete;
      if (p >= lionComplete && p <= .69) p = lionComplete;
      if (p === previous && night === dark) return;
      if (dark !== night) {
        for (const pass of [pen, brushwork]) {
          gl.useProgram(pass);
          gl.uniform1i(gl.getUniformLocation(pass, 'dark'), Number(dark));
        }
        night = dark;
      }
      paint(p);
      if (previous < 0 || (p < .47 && (p > .4 || previous > .4))) paintStrip(0, p);
      begin(color, wet, wash, p);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      begin(pen, screen, null, p);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      sketch(p);
      if (previous < 0 && (gl.isContextLost() || gl.getError() !== gl.NO_ERROR)) {
        throw new Error('WebGL drawing unavailable');
      }
      previous = p;
    },
    dispose() {
      for (const tex of [grain, wash, landscapes, foregrounds, contours, details, deposits, dry]) gl.deleteTexture(tex);
      for (const pass of passes) gl.deleteProgram(pass);
      for (const batch of chapters) {
        batch.brush.dispose();
        batch.pen.dispose();
      }
      gl.deleteFramebuffer(target);
    },
  };
}
