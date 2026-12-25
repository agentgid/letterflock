// Record LetterFlock on any page to an mp4 with sound, frame by frame.
// usage: node scripts/record.mjs URL OUT.mp4 [--text "Happy New Year|2027"] [--seed 7] [--width 1280 --height 720 --scale 1.5] [--scroll 0] [--fps 60]
// needs: npm i -D playwright (and a browser: npx playwright install chromium), ffmpeg on PATH
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const [url, out] = args;
if (!url || !out) { console.log('usage: node scripts/record.mjs URL OUT.mp4 [--text T] [--seed N] [--width W --height H --scale S] [--scroll Y]'); process.exit(1); }
const opt = (name, def) => { const i = args.indexOf('--' + name); return i > 0 ? args[i + 1] : def; };
const W = +opt('width', 1280), H = +opt('height', 720), DPR = +opt('scale', 1.5), FPS = +opt('fps', 60), PRE = 0.8, POST = 0.8;
const lib = resolve(dirname(fileURLToPath(import.meta.url)), '../dist/letterflock.min.js');

// a real display scale (not an emulated one) keeps text on the same pixels as the canvas; software WebGL works without a graphics card
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-device-scale-factor=' + DPR, `--window-size=${W},${H}`] });
const page = await (await browser.newContext({ viewport: null })).newPage();
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
if (+opt('scroll', 0)) await page.evaluate((y) => scrollTo(0, y), +opt('scroll', 0));
await page.waitForTimeout(1500);
await page.addScriptTag({ path: lib });

const video = out.replace(/\.mp4$/, '') + '.video.mp4', wav = out.replace(/\.mp4$/, '') + '.wav';
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', video], { stdio: ['pipe', 'inherit', 'inherit'] });
const put = (buf) => new Promise((r) => (ff.stdin.write(buf) ? r() : ff.stdin.once('drain', r)));
const shot = () => page.screenshot({ type: 'jpeg', quality: 94 });

let frames = 0;
const first = await shot();
for (let i = 0; i < PRE * FPS; i++, frames++) await put(first);
await page.evaluate(async ([text, seed, pre]) => {
  window.__audio = new OfflineAudioContext(2, 48000 * 40, 48000);
  window.__run = LetterFlock.play({ manual: true, seed, text: text || undefined, sound: true, audioContext: window.__audio, audioOffset: pre });
  await window.__run.controller.ready;
}, [opt('text', ''), +opt('seed', 7), PRE]);
let alive = true;
while (alive) { await put(await shot()); frames++; alive = await page.evaluate((dt) => __run.controller.step(dt), 1 / FPS); }
const last = await shot();
for (let i = 0; i < POST * FPS; i++, frames++) await put(last);
ff.stdin.end();
await new Promise((r) => ff.on('close', r));

const pcm = await page.evaluate(async () => {
  const buf = await __audio.startRendering();
  const L = buf.getChannelData(0), R = buf.getChannelData(1), out = new Int16Array(buf.length * 2);
  for (let i = 0; i < buf.length; i++) { out[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; out[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
  let s = ''; const u8 = new Uint8Array(out.buffer);
  for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
  return btoa(s);
});
const data = Buffer.from(pcm, 'base64'), head = Buffer.alloc(44);
head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVE', 8); head.write('fmt ', 12); head.writeUInt32LE(16, 16);
head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(48000, 24); head.writeUInt32LE(48000 * 4, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34);
head.write('data', 36); head.writeUInt32LE(data.length, 40);
writeFileSync(wav, Buffer.concat([head, data]));
await browser.close();

await new Promise((r) => spawn('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', wav, '-t', (frames / FPS).toFixed(3), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', r));
unlinkSync(video); unlinkSync(wav);
console.log(out, frames, 'frames');
