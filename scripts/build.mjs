// npm run build  ->  dist/letterflock.js (UMD), dist/letterflock.min.js, dist/letterflock.mjs (ESM), docs/letterflock.min.js
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { minify } from 'terser';

// the parts share one scope: src/1-core.js opens the wrapper, src/8-triggers.js closes it
const font = readFileSync('fonts/lf-display.woff2').toString('base64');
const chars = JSON.parse(readFileSync('fonts/characters.json', 'utf8'));
const src = readdirSync('src').filter((f) => /^\d-.*\.js$/.test(f)).sort()
  .map((f) => readFileSync('src/' + f, 'utf8')).join('\n').replace("'%FONT%'", () => "'" + font + "'")
  // which Chinese characters the two CJK files hold, see fonts/subset.py
  .replace(/%(HANS|JPAN)%/g, (_, k) => chars[k.toLowerCase()].replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16)));
if (!src.includes(font)) throw new Error('no place for the font');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/letterflock.js', src);

// shaders are strings to a JS minifier, so comments and line breaks in them are removed here
const glsl = (s) => s.split('\n').map((l) => l.replace(/\/\/.*$/, '').trim()).filter(Boolean)
  .map((l) => (l[0] === '#' ? '\n' + l + '\n' : l)).join(' ').replace(/ *\n */g, '\n').replace(/ *([-+*/=<>?:;,{}()&|]) */g, '$1').replace(/^\n/, '');
const slim = src.replace(/`([^`]*)`/g, (_, s) => '`' + glsl(s).replace(/^(#version 300 es)\n?/, '$1\n') + '`');
const min = await minify(slim, { ecma: 2017, compress: { passes: 2 }, mangle: true, format: { comments: /^!/, ascii_only: true } });
writeFileSync('dist/letterflock.min.js', min.code + '\n');
writeFileSync('docs/letterflock.min.js', min.code + '\n');
copyFileSync('fonts/lf-display.woff2', 'docs/lf-display.woff2');
for (const dir of ['dist/fonts', 'docs/fonts']) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync('fonts')) if (/^lf-(?!display).*\.woff2$|^OFL\.txt$/.test(f)) copyFileSync('fonts/' + f, dir + '/' + f);
}
const sri = 'sha384-' + createHash('sha384').update(min.code + '\n').digest('base64');
writeFileSync('dist/letterflock.min.js.sri', sri + '\n');
// keep the snippets on the demo page and in the README in step with the file
writeFileSync('docs/index.html', readFileSync('docs/index.html', 'utf8').replace(/var SRI = '[^']*';/, "var SRI = '" + sri + "';"));
writeFileSync('README.md', readFileSync('README.md', 'utf8').replace(/integrity="sha384-[^"]*"/g, 'integrity="' + sri + '"'));

// ESM: same factory, no global, no script-tag triggers (a module has no document.currentScript)
const open = /\(function \(root, factory\) \{[\s\S]*?\}\)\(typeof window !== 'undefined' \? window : this, function \(w\) \{\n/;
const m = src.match(open);
if (!m) throw new Error('UMD wrapper not found');
const banner = src.slice(0, m.index);
const body = src.slice(m.index + m[0].length).replace(/\n\}\);\s*$/, '\n');
writeFileSync('dist/letterflock.mjs', banner +
  'const factory = function (w) {\n' + body + '};\n\n' +
  "const LetterFlock = factory(typeof window !== 'undefined' ? window : undefined);\n" +
  'export default LetterFlock;\n' +
  'export const play = LetterFlock.play;\n' +
  'export const stop = LetterFlock.stop;\n' +
  'export const isPlaying = LetterFlock.isPlaying;\n' +
  'export const defaultText = LetterFlock.defaultText;\n' +
  'export const languages = LetterFlock.languages;\n' +
  'export const fontFor = LetterFlock.fontFor;\n' +
  'export const version = LetterFlock.version;\n');

const kb = (n) => (n / 1024).toFixed(1) + ' KB';
console.log('min.js', kb(min.code.length), '· gzip', kb(gzipSync(min.code).length), '·', sri);
