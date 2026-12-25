// node apps/profile-party/build.mjs  ->  docs/profile-party/party.js: the dancing engine of LetterFlock plus the profile parts, in one closure
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { minify } from 'terser';
const at = new URL('.', import.meta.url).pathname, root = at + '../../';
const chars = JSON.parse(readFileSync(root + 'fonts/characters.json', 'utf8')), font = readFileSync(root + 'fonts/lf-display.woff2').toString('base64');
const need = /^[124678]-.*\.js$/;                                         // no shaders, no page takeover
let src = readdirSync(root + 'src').filter((f) => need.test(f)).sort().map((f) => readFileSync(root + 'src/' + f, 'utf8')).join('\n');
src = src.replace(/root\.LetterFlock/g, 'root.ProfileParty').replace("'%FONT%'", () => "'" + font + "'").replace(/%(HANS|JPAN)%/g, (_, k) => chars[k.toLowerCase()].replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16)));
src += '\n' + readdirSync(at).filter((f) => /^\d-.*\.js$/.test(f)).sort().map((f) => readFileSync(at + f, 'utf8')).join('\n');
const out = root + 'docs/profile-party/', table = readFileSync(at + 'voices/table.json', 'utf8');
src = src.replace("VOICES = '%VOICES%', TABLE = '%TABLE%'", () => 'TABLE = ' + table);
const heard = JSON.parse(readFileSync(at + 'sounds/table.json', 'utf8'));
src = src.replace("'%VOICE%'", () => JSON.stringify(heard)).replace("'%LINES%'", () => JSON.stringify(JSON.parse(readFileSync(at + 'lines.json', 'utf8'))));
mkdirSync(out + 'voices', { recursive: true }); mkdirSync(out + 'sounds', { recursive: true });
for (const f of readdirSync(at + 'sounds').filter((f) => f.endsWith('.mp3'))) writeFileSync(out + 'sounds/' + f.replace('.mp3', '.js'), 'ProfileParty.pack(' + JSON.stringify('/' + f.slice(0, -4)) + ',"' + readFileSync(at + 'sounds/' + f).toString('base64') + '");\n');
for (const l of Object.keys(JSON.parse(table))) writeFileSync(out + 'voices/' + l + '.js', 'ProfileParty.pack(' + JSON.stringify(l) + ',"' + readFileSync(at + 'voices/' + l + '.mp3').toString('base64') + '");\n');
writeFileSync(out + 'biscuit.js', 'window.PP_BISCUIT="' + readFileSync(at + 'biscuit.jpg').toString('base64') + '";\n');
const mux = await minify(readFileSync(at + 'mp4-muxer.js', 'utf8'), { ecma: 2020, format: { ascii_only: true } });
writeFileSync(out + 'mp4-muxer.js', '/*! mp4-muxer 5.2.2, Copyright (c) 2023 Vanilagy, MIT License */\n' + mux.code + '\n');
writeFileSync(at + 'party.dev.js', src);
const min = await minify(src, { ecma: 2017, compress: { passes: 2 }, mangle: true, format: { comments: /^!/, ascii_only: true } });
writeFileSync(root + 'docs/profile-party/party.js', min.code + '\n'); console.log((min.code.length / 1024).toFixed(1) + ' KB');
