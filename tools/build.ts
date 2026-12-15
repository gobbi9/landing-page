import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { discovery, languages, page, routes } from './pages.ts';
import { archiveLanguages, archivePage, archivePath } from './old.ts';
import { revision } from './revision.ts';
import { build } from 'esbuild';
import { launch } from './browser.ts';
import type { painting } from '../src/painting.ts';
import { finished, lionComplete, rioComplete } from '../src/art/session.ts';

declare const art: { painting: typeof painting };

const proof = process.argv.includes('--proof');
const output = proof ? 'proof-frames/proof' : 'dist';
await mkdir(output, { recursive: true });
if (proof) {
  await Promise.all([
    copyFile('src/index.html', `${output}/index.html`),
    copyFile('src/proof.css', `${output}/proof.css`),
    build({ entryPoints: ['src/proof.ts'], outdir: output, bundle: true, minify: true }),
  ]);
} else {
  await build({ entryPoints: ['src/journey.ts', 'src/language.ts', 'src/theme.ts', 'src/site.css'], outdir: output, bundle: true, minify: true });
  await copyFile('src/favicon.svg', `${output}/favicon.svg`);
  await mkdir(`${output}/places`, { recursive: true });
  for (const city of ['rio', 'braunschweig', 'karlsruhe']) await copyFile(`src/places/${city}.webp`, `${output}/places/${city}.webp`);
  await mkdir(`${output}/portraits`, { recursive: true });
  for (const file of ['then', 'then-small', 'braunschweig', 'braunschweig-small', 'now', 'now-small']) {
    await copyFile(`src/portraits/${file}.webp`, `${output}/portraits/${file}.webp`);
  }
  const version = revision();
  await build({
    entryPoints: ['src/old/old.ts', 'src/old/old.css'], outdir: output + '/old',
    bundle: true, minify: true, loader: { '.woff2': 'file' }, assetNames: '[name]',
  });
  for (const file of ['portrait.webp', 'cg.webp', 'cg-detail.webp', 'cv.webp', 'cv-detail.webp', 'itbi.webp', 'itbi-detail.webp', 'fonts.txt']) {
    await copyFile(`src/old/${file}`, `${output}/old/${file}`);
  }
  for (const lang of archiveLanguages) {
    const dir = output + archivePath(lang);
    await mkdir(dir, { recursive: true });
    await writeFile(`${dir}index.html`, archivePage(lang, version));
  }
  await writeFile(`${output}/version.json`, JSON.stringify(version) + '\n');
  for (const lang of languages) {
    for (const route of routes) {
      const dir = output + (lang === 'de' ? '/de' : '') + route;
      await mkdir(dir, { recursive: true });
      await writeFile(`${dir}index.html`, page(route, lang, version, process.env.PUBLIC_SOURCE_URL));
    }
  }
  for (const [file, contents] of Object.entries(discovery())) await writeFile(`${output}/${file}`, contents);
}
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
      const data = stops.map(progress => {
        scene.draw(progress);
        return canvas.toDataURL('image/webp', .94).split(',')[1];
      });
      scene.dispose();
      return data;
    }, { tall, stops: [rioComplete, lionComplete, finished] });
    for (const [i, city] of ['rio', 'braunschweig', 'karlsruhe'].entries()) {
      await writeFile(`${output}/${city}${tall ? '-tall' : ''}.webp`, Buffer.from(images[i], 'base64'));
    }
  }
} finally {
  await browser.close();
}
