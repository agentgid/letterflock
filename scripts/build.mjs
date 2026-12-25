// npm run build  ->  dist/letterflock.js (UMD), dist/letterflock.min.js, dist/letterflock.mjs (ESM), docs/letterflock.min.js
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { minify } from 'terser';

const src = readFileSync('src/letterflock.js', 'utf8');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/letterflock.js', src);

const min = await minify(src, { compress: { passes: 2 }, mangle: true, format: { comments: /^!/ } });
writeFileSync('dist/letterflock.min.js', min.code + '\n');
writeFileSync('docs/letterflock.min.js', min.code + '\n');
const sri = 'sha384-' + createHash('sha384').update(min.code + '\n').digest('base64');
writeFileSync('dist/letterflock.min.js.sri', sri + '\n');
// keep the snippet generator on the demo page in step with the file
const docs = readFileSync('docs/index.html', 'utf8').replace(/var SRI = '[^']*';/, "var SRI = '" + sri + "';");
writeFileSync('docs/index.html', docs);
const readme = readFileSync('README.md', 'utf8').replace(/integrity="sha384-[^"]*"/g, 'integrity="' + sri + '"');
writeFileSync('README.md', readme);

// ESM: same factory, no global, no script-tag triggers (a module has no document.currentScript)
const open = /\(function \(root, factory\) \{[\s\S]*?\}\)\(typeof window !== 'undefined' \? window : this, function \(w\) \{\n/;
const m = src.match(open);
if (!m) throw new Error('UMD wrapper not found');
const banner = src.slice(0, m.index);
let body = src.slice(m.index + m[0].length).replace(/\n\}\);\s*$/, '\n');
const esm = banner +
  'const factory = function (w) {\n' + body + '};\n\n' +
  "const LetterFlock = factory(typeof window !== 'undefined' ? window : undefined);\n" +
  'export default LetterFlock;\n' +
  'export const play = LetterFlock.play;\n' +
  'export const stop = LetterFlock.stop;\n' +
  'export const isPlaying = LetterFlock.isPlaying;\n' +
  'export const defaultText = LetterFlock.defaultText;\n' +
  'export const version = LetterFlock.version;\n';
writeFileSync('dist/letterflock.mjs', esm);

const kb = (n) => (n / 1024).toFixed(1) + ' KB';
console.log('min.js', kb(min.code.length), '· gzip', kb(gzipSync(min.code).length), '·', sri);
