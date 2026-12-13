import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { launch } from './browser.ts';
import type { painting } from '../src/painting.ts';
import { rioComplete, finished } from '../src/art/session.ts';

declare const art: { painting: typeof painting };

await mkdir('dist', { recursive: true });
await Promise.all([
  copyFile('src/index.html', 'dist/index.html'),
  copyFile('src/proof.css', 'dist/proof.css'),
  build({ entryPoints: ['src/proof.ts'], outfile: 'dist/proof.js', bundle: true, minify: true }),
]);
const source = await build({ entryPoints: ['src/painting.ts'], bundle: true, write: false, globalName: 'art' });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: source.outputFiles[0].text });
  for (const tall of [false, true]) {
    const images = await page.evaluate(({ tall, stops }) => {
      const canvas = document.createElement('canvas');
      canvas.width = tall ? 975 : 2160;
      canvas.height = tall ? 1560 : 1120;
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
      if (!gl) throw new Error('A WebGL 2 browser is required to export the watercolor stills.');
      const scene = art.painting(gl);
      const images = stops.map(progress => {
        scene.draw(progress);
        return canvas.toDataURL('image/webp', .94).split(',')[1];
      });
      scene.dispose();
      return images;
    }, { tall, stops: [rioComplete, finished] });
    for (const [index, name] of ['rio', 'bavaria'].entries()) {
      await writeFile(`dist/${name}${tall ? '-tall' : ''}.webp`, Buffer.from(images[index], 'base64'));
    }
  }
} finally {
  await browser.close();
}
