// npm test  (needs: npm i -D playwright && npx playwright install chromium)
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const page_url = 'file://' + resolve(here, 'page.html');
const lib = resolve(here, '../dist/letterflock.min.js');
let failed = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) failed++; };

const browser = await chromium.launch();
for (const motion of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 }, reducedMotion: motion });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(page_url);
  await page.addScriptTag({ path: lib });
  const before = await page.screenshot();
  const started = await page.evaluate(() => {
    const run = LetterFlock.play({ manual: true, seed: 3, text: 'HAPPY|2027' });
    window.__run = run;
    return !!run.controller && LetterFlock.isPlaying();
  });
  ok(started, `${motion}: play() starts in manual mode`);
  const midway = await page.evaluate((n) => { for (let i = 0; i < n; i++) __run.controller.step(1 / 30); return !!document.querySelector('canvas'); }, motion === 'reduce' ? 30 : 200);
  ok(midway, `${motion}: canvas is up during the show`);
  const frames = await page.evaluate(() => { let n = 0; while (__run.controller.step(1 / 30) && n < 3000) n++; return n; });
  ok(frames < 3000, `${motion}: the show ends on its own`);
  const resolved = await page.evaluate(() => __run);
  ok(resolved === true, `${motion}: the promise resolves to true`);
  const clean = await page.evaluate(() => !document.querySelector('canvas') && !CSS.highlights.has('letterflock-hide') && !LetterFlock.isPlaying());
  ok(clean, `${motion}: canvas and highlight are removed afterwards`);
  const after = await page.screenshot();
  ok(Buffer.compare(before, after) === 0, `${motion}: the page looks exactly as before`);
  ok(errors.length === 0, `${motion}: no page errors ${errors.join('; ')}`);
  await page.close();
}
await browser.close();
if (failed) { console.log(failed + ' failed'); process.exit(1); }
console.log('all passed');
