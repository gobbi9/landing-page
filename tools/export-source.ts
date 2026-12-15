// Optional source-only export. Reject unexpected files even if they were force-added.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { revision } from './revision.ts';
import { join } from 'node:path';

const source = revision();
if (source.dirty) throw Error('Review and commit local changes before assembling public source');
const root = [
  '.gitattributes', '.gitignore', '.local/bin/terraform', '.terraform.lock.hcl',
  'INFRASTRUCTURE.md', 'README.md', 'main.tf', 'mise.toml', 'overlay.nu', 'package-lock.json',
  'package.json', 'tsconfig.json', 'variables.tf', 'versions.tf', 'wrangler.jsonc',
  'scripts/deploy.nu', 'scripts/shared.nu',
];
const folders = [
  /^src\/(?:art\/)?[a-z-]+\.(?:css|ts|html|svg)$/,
  /^src\/portraits\/(?:then|braunschweig|now)(?:-small)?\.webp$/,
  /^src\/places\/(?:rio|braunschweig|karlsruhe)\.webp$/,
  /^src\/old\/(?:old\.(?:ts|css)|fonts\.txt|(?:icons|roboto(?:-light|-medium)?)\.woff2)$/,
  /^src\/old\/(?:portrait|(?:itbi|cg|cv)(?:-detail)?)\.webp$/,
  /^tools\/old\/(?:en|de|pt)\.json$/,
  /^tools\/(?:browser|build|career|inventory|old|old-test|pages|preflight|preview|proof|release-test|revision|site-test)\.ts$/,
];
const exporter = 'tools/export-source.ts';
const git = (...args: string[]): string => execFileSync('git',['--no-pager',...args],{encoding:'utf8'});
const files = git('ls-tree','-r','-z','--name-only',source.commit).split('\0').filter(Boolean);
const approved: string[] = [];
function check(text: string, name: string): void {
  const privateData = /https?:\/\/jobs\.|Gobbi [a-z]{2,3} [A-Z]\w+|op:\/\/(?!test\/|['"])|\/Users\/[a-z0-9_-]+|~\/projects|BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9_-]{28,}|ghp_[A-Za-z0-9]{30,}|glpat-[\w-]{16,}/i;
  const addresses = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? [];
  if (privateData.test(text) || addresses.some(email => email !== 'g@gobbi.info')) throw Error(`Review ${name} privately before export`);
}
for (const file of files) {
  if (file === exporter) continue;
  if (!root.includes(file) && !folders.some(pattern => pattern.test(file))) throw Error('Unreviewed tracked path. Update the source allowlist first.');
  if (!git('ls-tree',source.commit,'--',file).startsWith('100')) throw Error('Non-regular source file');
  if (!/\.(?:webp|woff2)$/.test(file)) check(git('show',source.commit + ':' + file),file);
  approved.push(file);
}
for (const file of readdirSync('dist',{recursive:true,withFileTypes:true})) {
  if (file.isFile() && !/\.(?:webp|woff2)$/.test(file.name)) check(readFileSync(join(file.parentPath,file.name),'utf8'),file.name);
}
const built = JSON.parse(readFileSync('dist/version.json','utf8'));
if (built.commit !== source.commit || built.dirty) throw Error('Rebuild the site from the clean source before exporting');
mkdirSync('.release',{recursive:true,mode:0o700});
const output = `.release/public-source-${source.commit.slice(0,12)}.tar`;
git('archive','--format=tar',`--output=${output}`,source.commit+'^{tree}','--',...approved);
const packed = execFileSync('tar',['-tf',output],{encoding:'utf8'}).split('\n').filter(p=>p && !p.endsWith('/'));
if (packed.sort().join('\n') !== approved.sort().join('\n')) throw Error('Archive file list mismatch');
console.log(`${output}: ${packed.length} reviewed files without history or private project notes`);
