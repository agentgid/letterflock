// npm test  (needs: npm i -D playwright && npx playwright install chromium)
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const page_url = 'file://' + resolve(here, 'page.html');
const lib = resolve(here, '../dist/letterflock.min.js');
// software WebGL, so the test runs on machines without a graphics card
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
let failed = 0;

// pixels that differ by more than 16 of 255 in any channel
async function differ(browser, a, b) {
  const page = await browser.newPage();
  const n = await page.evaluate(async (urls) => {
    const [x, y] = await Promise.all(urls.map(async (u) => {
      const bmp = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d');
      c.drawImage(bmp, 0, 0); return c.getImageData(0, 0, bmp.width, bmp.height).data;
    }));
    let k = 0;
    for (let i = 0; i < x.length; i += 4) if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) > 16) k++;
    return k;
  }, [a, b].map((s) => 'data:image/png;base64,' + s.toString('base64')));
  await page.close();
  return n;
}

async function run(name, { motion = 'no-preference', chrome = args, before = () => {}, quiet = true }) {
  const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + name + ': ' + msg); if (!cond) failed++; };
  const browser = await chromium.launch({ args: chrome });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 }, reducedMotion: motion });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (/LetterFlock/.test(m.text())) errors.push(m.text()); });
  const shot = () => page.screenshot({ caret: 'initial' });   // the default hides carets by editing style attributes
  await page.goto(page_url);
  await page.evaluate(before);
  await page.addScriptTag({ path: lib });
  const html = await page.evaluate(() => document.documentElement.outerHTML);
  const first = await shot();
  const started = await page.evaluate(async () => {
    window.__run = LetterFlock.play({ manual: true, seed: 3, text: 'Happy|2027' });
    return __run.controller.ready;
  });
  ok(started, 'starts in manual mode');
  if (!quiet) {
    await page.evaluate(() => __run.controller.step(0.0001));
    const off = await differ(browser, first, await shot());
    ok(off < 20, 'the canvas takes over without a visible change (' + off + ' pixels off)');
  }
  const up = await page.evaluate((n) => { for (let i = 0; i < n; i++) __run.controller.step(0.1); return { canvas: !!document.querySelector('canvas'), quiet: !document.querySelector('canvas') || !(window.CSS && CSS.highlights && CSS.highlights.has('letterflock-hide')) }; }, quiet ? 15 : 80);
  ok(up.canvas, 'canvas is up during the show');
  ok(up.quiet === quiet, quiet ? 'the calm version is used' : 'the letters fly');
  const frames = await page.evaluate(() => { let n = 0; while (__run.controller.step(0.1) && n < 900) n++; return n; });
  ok(frames < 900, 'the show ends on its own');
  ok((await page.evaluate(() => __run)) === true, 'the promise resolves to true');
  ok(await page.evaluate(() => !LetterFlock.isPlaying() && !(window.CSS && CSS.highlights && CSS.highlights.has('letterflock-hide'))), 'highlight is removed afterwards');
  ok((await page.evaluate(() => document.documentElement.outerHTML)) === html, 'the DOM is byte for byte the same');
  ok(Buffer.compare(first, await shot()) === 0, 'the page looks exactly as before');
  ok(errors.length === 0, 'no page errors ' + errors.join('; '));
  await browser.close();
}

await Promise.all([
  run('flight', { quiet: false }),
  run('reduced motion', { motion: 'reduce' }),
  run('no Highlight API', { before: () => { delete window.Highlight; } }),
  run('no WebGL', { chrome: ['--disable-3d-apis'] }),
]);
if (failed) { console.log(failed + ' failed'); process.exit(1); }
console.log('all passed');
