// npm test  (needs: npm i -D playwright && npx playwright install chromium)
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const url = (name) => 'file://' + resolve(here, name);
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

async function run(name, { motion = 'no-preference', chrome = args, before = () => {}, quiet = true, file = 'page.html', play = { text: 'Happy|2027' }, expect = null, slack = 20 }) {
  const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + name + ': ' + msg); if (!cond) failed++; };
  const browser = await chromium.launch({ args: chrome });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 }, reducedMotion: motion });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (/LetterFlock/.test(m.text())) errors.push(m.text()); });
  const shot = () => page.screenshot({ caret: 'initial' });   // the default hides carets by editing style attributes
  await page.goto(url(file));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(before);
  await page.addScriptTag({ path: lib });
  const html = await page.evaluate(() => document.documentElement.outerHTML);
  const first = await shot();
  const started = await page.evaluate(async ([o, fonts]) => {
    window.__run = LetterFlock.play({ manual: true, seed: 3, fonts, ...o });
    return __run.controller.ready;
  }, [play, url('../fonts/')]);
  ok(started, 'starts in manual mode');
  if (expect) {
    const got = await page.evaluate(() => { const s = __run.controller.show; return s.lines.join(' ') + ' ' + (s.script ? [...document.fonts].find((f) => f.family.replace(/"/g, '') === 'LF Display ' + s.script.id)?.status : 'built in'); });
    ok(got === expect, 'writes ' + expect + (got === expect ? '' : ', got ' + got));
  }
  if (!quiet) {
    await page.evaluate(() => __run.controller.step(0.0001));
    const off = await differ(browser, first, await shot());
    ok(off < slack, 'the canvas takes over without a visible change (' + off + ' pixels off)');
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

// a party in real time, with a page that changes meanwhile
async function comeBack(name, act) {
  const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + 'party ends on ' + name + ': ' + msg); if (!cond) failed++; };
  const browser = await chromium.launch({ args });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url('page.html'));
  await page.addScriptTag({ path: lib });
  await page.evaluate(() => { window.__end = 0; LetterFlock.play({ show: 'party', hold: 60, sound: false }).then(() => { __end = 1; }); });
  await page.waitForTimeout(4000);
  await page.evaluate(() => { document.querySelector('h1').textContent = 'Changed'; });
  await page.waitForTimeout(500);
  ok(await page.evaluate(() => LetterFlock.isPlaying()), 'the party is on');
  await act(page);
  const t = Date.now();
  await page.waitForFunction(() => __end, null, { timeout: 30000 }).catch(() => {});
  ok(await page.evaluate(() => __end === 1 && !document.querySelector('canvas') && !CSS.highlights.has('letterflock-hide')), 'everybody went home in ' + ((Date.now() - t) / 1000).toFixed(1) + ' s');
  ok(errors.length === 0, 'no page errors ' + errors.join('; '));
  await browser.close();
}

await Promise.all([
  run('flight', { quiet: false }),
  run('reduced motion', { motion: 'reduce' }),
  run('no Highlight API', { before: () => { delete window.Highlight; } }),
  run('no WebGL', { chrome: ['--disable-3d-apis'] }),
]);
// a page in ten scripts must take off and land without a visible change; greetings come in the right words and font
const year = new Date().getFullYear() + (new Date().getMonth() === 11);
await Promise.all([
  // right-to-left letters sit on finer sub-pixel positions than the quarter steps used here, hence a softer edge
  run('many scripts', { quiet: false, slack: 900, file: 'scripts.html', play: { lang: 'ar' }, expect: 'كل عام وأنتم بخير ' + year + ' loaded' }),
  run('hindi, calm', { motion: 'reduce', play: { lang: 'hi-IN' }, expect: 'नया साल मुबारक ' + year + ' loaded' }),
  run('ukrainian page', { motion: 'reduce', play: {}, before: () => { document.documentElement.lang = 'uk'; }, expect: 'З Новим роком ' + year + ' loaded' }),
  run('unknown language', { motion: 'reduce', play: { lang: 'xx' }, expect: 'Happy New Year ' + year + ' built in' }),
]);
// the party: same promises, and a visitor who comes back sends everybody home
await Promise.all([
  run('party', { quiet: false, play: { show: 'party', hold: 2 } }),
  run('party in many scripts', { quiet: false, slack: 900, file: 'scripts.html', play: { show: 'party', hold: 2, lang: 'ja' } }),
  run('party, reduced motion', { motion: 'reduce', play: { show: 'party' } }),
  comeBack('mouse', (page) => page.mouse.move(500, 400, { steps: 12 })),
  comeBack('escape', (page) => page.keyboard.press('Escape')),
]);
if (failed) { console.log(failed + ' failed'); process.exit(1); }
console.log('all passed');
