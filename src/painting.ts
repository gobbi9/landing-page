import { Brush, framing, height, seed, type Frame, type Sheet } from './art/brush.ts';
import { rio } from './art/rio.ts';
import { garden, highlands, hohenschwangau } from './art/bavaria.ts';
import { housesAtWall, wall } from './art/wall.ts';
import { vertex, paper, pigment, drawing } from './shaders.ts';

type GL = WebGL2RenderingContext;
type Size = [width: number, height: number];

function program(gl: GL, fragment: string): WebGLProgram {
  const result = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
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

interface Scene {
  draw: (progress: number) => void;
  dispose: () => void;
}

export function painting(gl: GL): Scene {
  const { drawingBufferWidth: w, drawingBufferHeight: h } = gl;
  const frame = framing(height * w / h);
  const screen: Size = [w, h];
  // Keep linework at display resolution even on small, low-core devices.
  const limit = navigator.hardwareConcurrency <= 4 ? 450_000 : 1_050_000;
  const ratio = Math.min(.8, Math.sqrt(limit / (w * h)));
  const wet: Size = [Math.ceil(w * ratio), Math.ceil(h * ratio)];
  const bottom = ([w, h]: Size): Size => [w, Math.ceil(h * .3)];
  const fibre = program(gl, paper), color = program(gl, pigment), pen = program(gl, drawing);
  const grain = texture(gl, 0, screen), wash = texture(gl, 1, wet);
  const landscapes = texture(gl, 2, wet, 3), foregrounds = texture(gl, 3, bottom(wet), 3);
  const contours = texture(gl, 4, screen, 2), details = texture(gl, 5, bottom(screen), 3);
  const target = gl.createFramebuffer();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  for (const pass of [fibre, color, pen]) {
    gl.useProgram(pass);
    gl.uniform2f(gl.getUniformLocation(pass, 'sheet'), frame.width, height);
    gl.uniform2f(gl.getUniformLocation(pass, 'mast'), .5 - 89 * frame.palaceScale / frame.width, (704 - 536 * frame.palaceScale) / height);
    for (const [name, unit] of Object.entries({ grain: 0, wash: 1, views: pass === color ? 2 : 4, fronts: pass === color ? 3 : 5, body: 3 })) {
      gl.uniform1i(gl.getUniformLocation(pass, name), unit);
    }
  }

  const locations = new Map([fibre, color, pen].map(pass => [pass, gl.getUniformLocation(pass, 'journey')]));
  function render(pass: WebGLProgram, size: Size, output: WebGLTexture | null, progress: number): void {
    gl.bindFramebuffer(gl.FRAMEBUFFER, output ? target : null);
    if (output) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, output, 0);
    gl.useProgram(pass);
    gl.uniform1f(locations.get(pass) ?? null, progress);
    gl.viewport(0, 0, ...size);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function upload(unit: number, layer: number, { canvas }: Sheet): void {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, canvas.width, canvas.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  }

  render(fibre, screen, grain, 0);
  const ground = sheet(wet, frame, false), ink = sheet(screen, frame, false);
  [rio, highlands, hohenschwangau].forEach((draw, layer) => {
    for (const ctx of [ground, ink]) ctx.clearRect(-frame.edge, 0, frame.width, height);
    draw(new Brush(ground, ink, seed + layer), frame);
    upload(2, layer, ground);
    if (draw !== highlands) upload(4, draw === rio ? 0 : 1, ink);
  });
  ground.canvas.width = ink.canvas.width = 0;
  const plaster = sheet(bottom(wet), frame, true), nib = sheet(bottom(screen), frame, true);
  function paintStrip(layer: number, progress: number): void {
    for (const ctx of [plaster, nib]) ctx.clearRect(-frame.edge, 630, frame.width, 270);
    const brush = new Brush(plaster, nib, seed + 11 + layer);
    [wall, housesAtWall, garden][layer](brush, frame, progress);
    upload(3, layer, plaster);
    upload(5, layer, nib);
  }
  paintStrip(1, 0);
  paintStrip(2, 1);
  let previous = -1;
  return {
    draw(progress) {
      const p = progress <= .2 ? 0 : progress >= .85 ? 1 : progress;
      if (p === previous) return;
      if (p < .75 || previous < .75) paintStrip(0, p);
      render(color, wet, wash, p);
      render(pen, screen, null, p);
      if (previous < 0 && (gl.isContextLost() || gl.getError() !== gl.NO_ERROR)) {
        throw new Error('WebGL drawing unavailable');
      }
      previous = p;
    },
    dispose() {
      for (const tex of [grain, wash, landscapes, foregrounds, contours, details]) gl.deleteTexture(tex);
      for (const pass of [fibre, color, pen]) gl.deleteProgram(pass);
      gl.deleteFramebuffer(target);
    },
  };
}
