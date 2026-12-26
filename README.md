<div align="center">

# ✦ LetterFlock by AgentGid

**The letters of your web page take off like a flock of starlings,<br>write your message in gold, go off as fireworks, and fly back home.**

<img src="media/github.webp" width="800" alt="Dusk falls over a GitHub page, its letters fly up and fold like a murmuration, write Happy New Year 2027 in gold, burst into fireworks and land back in place">

**Send one to a friend:** type a name on the [demo page](https://agentgid.github.io/letterflock/), copy the link, and the letters of the page write it for whoever opens it.

One script tag · no dependencies · two shows · 11 languages · 53 KB gzipped · MIT

[**Live demo**](https://agentgid.github.io/letterflock/) · [Try it on any site](https://agentgid.github.io/letterflock/#bookmarklet) · [Add it to your site](#quick-start) · [@agentgid on X](https://x.com/agentgid)

</div>

## Quick start

```html
<script src="https://cdn.jsdelivr.net/gh/agentgid/letterflock@1.0.0/dist/letterflock.min.js"
        integrity="sha384-U5+geL0mN32do7VBFR6U4B51POcd/X0BjFMEaHjr0iqiYh0QxZtcAQ1aHTzFtHTs" crossorigin="anonymous"
        defer data-when="midnight" data-until="2027-01-10"></script>
```

At 00:00 on January 1, everyone who has your page open watches the sun go down over it, its letters lift off and write **Happy New Year 2027**. People who open the page on January 1 or 2 see it once a day when it loads. After `data-until` the script does nothing, so it can stay on the page.

Want it right now? Use `data-when="click"` and give any element a message:

```html
<script src="https://cdn.jsdelivr.net/gh/agentgid/letterflock@1.0.0/dist/letterflock.min.js"
        integrity="sha384-U5+geL0mN32do7VBFR6U4B51POcd/X0BjFMEaHjr0iqiYh0QxZtcAQ1aHTzFtHTs" crossorigin="anonymous" defer data-when="click"></script>

<button data-letterflock="Happy New Year|2027">🎆 Celebrate</button>
```

## The office party

There is a second show. While nobody is looking, the letters open their eyes, grow legs, roll out a dance floor and celebrate. The biggest word of the page leads the conga line. **The moment somebody moves the mouse they freeze, run back to their places and act natural.** One of them is always late.

<img src="media/party.webp" width="800" alt="The letters of a GitHub page dance on a disco floor under a Happy New Year banner, the mouse moves, everyone freezes and runs home">

```html
<script src="https://cdn.jsdelivr.net/gh/agentgid/letterflock@1.0.0/dist/letterflock.min.js"
        integrity="sha384-U5+geL0mN32do7VBFR6U4B51POcd/X0BjFMEaHjr0iqiYh0QxZtcAQ1aHTzFtHTs" crossorigin="anonymous"
        defer data-show="party" data-when="idle" data-idle="20"></script>
```

This one starts by itself when nobody has touched the page for 20 seconds. `LetterFlock.play({ show: 'party' })` starts it from your code: it waits until the mouse is still.

## Profile Party: turn your friend into a singing banana

Not everybody has a website, but everybody has a friend. [**Profile Party**](https://agentgid.github.io/letterflock/profile-party/) takes a screenshot of a profile page. The avatar jumps out, puts on a costume and plays a scene with the photos and letters of the page. The video ends with a gold New Year card with the friend's name.

[<img src="docs/media/profile-party-demo.jpg" width="320" alt="A corgi's avatar in a banana costume sings on a stage under a screen that says Biscuit. Photos from the profile, with legs and party hats, dance behind it.">](https://agentgid.github.io/letterflock/profile-party/)

| Scene | What happens |
| --- | --- |
| Boy band | A real song with karaoke: "You're the mayo in my salad" |
| TV shopping | The friend is for sale. Runs on pizza, no refunds |
| Wildlife film | A narrator whispers about a very rare creature until it hears music |
| Soap opera | "I have to tell you the truth!" Fainting included |
| Party | The photos and letters dance on the page itself, then act natural |

Nine costumes: a hat, a banana, a shrimp, a goat, a chicken, a tree, a karaoke king, a ballerina and a burrito. Every scene is spoken or sung in 11 languages.

- **The screenshot stays on your device.** The page finds the letters, the avatar and the photo grid in the browser and makes the video there. There is no server, no login, and nothing is loaded from the social network.
- The people in the photos are never redrawn. Costumes, hats and legs are put around the pictures.
- Saves an MP4 where the browser has WebCodecs. Other browsers record the show while it plays.
- The source is in [`apps/profile-party`](apps/profile-party), built with `node apps/profile-party/build.mjs`. A costume is one entry in `4-wardrobe.js`, a scene is one entry in `6-stages.js`.

<sub>Biscuit the corgi and his photos are made up. Not affiliated with Instagram. Send it to people who will laugh.</sub>

## 11 languages

<img src="media/languages.webp" width="800" alt="The greeting in gold in eleven languages">

| | | | |
|---|---|---|---|
| English | Happy New Year | Deutsch | Frohes neues Jahr |
| 中文 | 新年快乐 | 日本語 | あけましておめでとう (よいお年を before January 1) |
| Español | Feliz Año Nuevo | Русский | С Новым годом |
| हिन्दी | नया साल मुबारक | Українська | З Новим роком |
| العربية | كل عام وأنتم بخير | Português | Feliz Ano Novo |
| Français | Bonne année | | |

The greeting follows the language of your page (`<html lang>`). Set `data-lang="ja"` to choose one, or `data-lang="visitor"` to greet every visitor in their own language. Traditional Chinese is used for `zh-TW`, `zh-HK` and `zh-Hant`.

Your own message can be in any of these scripts too. Letters with accents, Arabic joined writing from right to left and Hindi vowel signs stay whole, both in the message and when they fly off your page. The Latin letters travel inside the script; Cyrillic, Chinese, Japanese, Arabic and Devanagari are one small file each (11 to 38 KB), fetched only when a message needs it. The Chinese and Japanese files hold the characters of common greetings; a message with any other character is set in the visitor's system font.

Hosting the script yourself? Copy `dist/fonts/` next to it, or point `data-fonts` at the folder.

## On real pages

We injected the script into a few public pages on our own machine. Every letter you see is the page's own text in its own font, down to the band that turns around the message: you can read the page in it.

<img src="media/sites.webp" width="800" alt="LetterFlock on Hacker News, Wikipedia and MDN">

<sub>Recorded locally for this demo. Not affiliated with GitHub, Hacker News, Wikipedia or MDN.</sub>

## Triggers

| `data-when` | When it plays |
|---|---|
| `midnight` | At 00:00 on January 1 in the visitor's time zone (if the page is open), and once on load on January 1–2. Silent. |
| `load` | Once per visitor per day, `data-delay` ms after the page loads (default 1200). Silent. |
| `click` | When someone clicks any element with `data-letterflock`. Its value is the message. The flock lifts off from the click. |
| `konami` | ↑ ↑ ↓ ↓ ← → ← → B A |
| `idle` | When nobody has touched the page for `data-idle` seconds (default 20). Silent unless `data-sound="on"`. |
| `word:2027` | When someone types the word anywhere outside form fields. Pick your own word. |

Combine them with spaces: `data-when="midnight konami"`.

### Script tag options

| Attribute | Default | What it does |
|---|---|---|
| `data-show` | `flock` | `flock`: the letters fly and write the message. `party`: they dance until somebody moves the mouse. |
| `data-text` | a greeting and the year | The message. `\|` starts a new line. |
| `data-lang` | the page's language | Language of the greeting: `en`, `zh`, `es`, `hi`, `ar`, `pt`, `fr`, `de`, `ja`, `ru`, `uk`, or `visitor`. |
| `data-fonts` | `fonts/` next to the script | Folder with the `lf-*.woff2` files. |
| `data-font` | built-in | A CSS font for the message, `$` stands for the size: `900 $ "My Brand"`. |
| `data-hold` | `2.6` | Seconds the message stays. For the party: seconds of dancing if nobody moves, default 9. |
| `data-veil` | `0.94` | How dark the night over the page gets, 0 to 1. |
| `data-idle` | `20` | For `idle`: seconds without anyone touching the page. |
| `data-delay` | `1200` | For `load`: milliseconds to wait. |
| `data-sound` | on | `off` mutes the click, Konami and word triggers. Load and midnight are always silent. |
| `data-until` | none | `YYYY-MM-DD`. After this date the script does nothing. |
| `data-credit` | on | `off` hides the small "✦ LetterFlock by AgentGid" link shown in the corner while the message is up. |

## JavaScript

```bash
npm install github:agentgid/letterflock
```

```js
import LetterFlock from 'letterflock';

LetterFlock.play({
  text: 'Ship it|2027',   // | = new line
  sound: true,            // call it from a click, browsers only allow audio after a gesture
  hold: 3,
}).then(() => console.log('every letter is home'));
```

| Option | Default | |
|---|---|---|
| `show` | `'flock'` | `'flock'` or `'party'`. |
| `text` | a greeting and the year | The message. In December the year is next year. |
| `lang` | the page's language | A code like `'ja'` or `'pt-BR'`, or `'visitor'`. |
| `fonts` | `fonts/` next to the script | Folder with the `lf-*.woff2` files. |
| `font` | built-in | CSS font for the message, `$` = size: `'900 $ "My Brand"'`. The font has to be loaded on the page. |
| `root` | `document.body` | Take letters only from this element. |
| `sound` | `false` | Wings, a rising shimmer, a chord, fireworks and landing ticks. Synthesized with WebAudio, no files. |
| `hold` | `2.6`, party `9` | Seconds the message stays, or seconds of dancing if nobody moves. |
| `veil` | `0.94` | How dark the night over the page gets. |
| `origin` | bottom centre | `{x, y}` in viewport pixels where dusk starts to spread. |
| `scanLimit` | `12000` | Characters read from the page. |
| `maxDpr` | `2` | Highest pixel ratio to draw at. |
| `seed` | random | Same seed, same show. |
| `credit` | `true` | Small corner link while the message is shown. |
| `onDone` | | Called when the last letter has landed. |
| `manual` | `false` | You drive the clock yourself, see [Recording a video](#recording-a-video). |

Also: `LetterFlock.stop()` lands everything now, `LetterFlock.isPlaying()`, `LetterFlock.defaultText(date, lang)`, `LetterFlock.languages`, `LetterFlock.version`. TypeScript types are included.

### React

```jsx
import { useEffect } from 'react';
import LetterFlock from 'letterflock';

export function NewYearEgg() {
  useEffect(() => {
    const next = new Date(new Date().getFullYear() + 1, 0, 1);
    const ms = next - Date.now();
    if (ms > 7 * 864e5) return;            // only in the last week of the year
    const id = setTimeout(() => LetterFlock.play(), ms);
    return () => clearTimeout(id);
  }, []);
  return null;
}
```

The ESM build has no side effects and does nothing on the server, so it is safe to import in Next.js and other SSR setups.

### Recording a video

With `manual: true` nothing moves until you call `step`, so a headless browser can capture every frame. The sound can be rendered into an `OfflineAudioContext` on the same clock.

```js
const audio = new OfflineAudioContext(2, 48000 * 20, 48000);
const run = LetterFlock.play({ manual: true, seed: 7, sound: true, audioContext: audio });
await run.controller.ready;
while (run.controller.step(1 / 60)) {
  // take a screenshot here
}
const soundtrack = await audio.startRendering();
```

All demo videos in this repo were made this way. [`scripts/record.mjs`](scripts/record.mjs) does it for any URL with Playwright and ffmpeg:

```bash
node scripts/record.mjs https://example.com example.mp4 --text "Happy New Year|2027"
```

## How it works

1. **Find every visible glyph.** A tree walk over text nodes, open shadow roots included, and one `Range` per character give each letter's box, font and colour.
2. **Hide the originals without touching them.** The [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API) paints those ranges transparent. No wrapping spans, no class changes, nothing for your framework to notice.
3. **Draw them again, exactly there.** Every look of every letter goes into one texture in its own font, at its own sub-pixel position. The first frame on the canvas matches the page, so nobody sees the switch.
4. **Fly on the graphics card.** Position, wing beat and lighting of every letter are a function of time in the vertex shader, so the page's main thread has almost nothing to do. The flock is a few soft sheets folding in 3D: where they fold, letters pile up, and that is what makes a murmuration look like one.
5. **Turn ink into metal.** Letters reflect a small procedural sky: grey text turns gold, links keep their colour. They also draw into a second, half-size light buffer that fades slowly and is blurred four times. That gives the trails and the glow.
6. **Write the message.** An exact distance transform of the lettering tells where the strokes are and which way they run. Letters are packed along them like sequins, on top of a bevelled gold edge drawn from the same distance field.
7. **Fireworks, dawn, home.** Each character bursts in its own colour, the night leaves the way it came, and every letter flies back to its own spot. Then the canvas, the style tag and the credit link are removed.

## Good to know

- The work of setting up the show is cut into slices of a few milliseconds, so scrolling and animations on the page keep running until it starts.
- The library sends nothing anywhere. The only file it may load is a small font from its own folder, when a message needs one. (The demo pages count visits and clicks, without cookies.)
- Your text nodes are never modified. During the show LetterFlock adds one `<canvas>`, one `<style>` and the credit link, and removes all three at the end.
- Visitors with `prefers-reduced-motion` get a calm fade-in of the message instead of the flight. Browsers without the Highlight API or WebGL2, and pages with almost no text, get the same calm version.
- If a graphics card can't keep up, the show draws fewer pixels in mid-air and goes back to full resolution for the landing.
- The party is drawn on a plain 2D canvas and needs no WebGL. On a dark page the lights and the outlines switch sides.
- Scrolling is paused during the show. `Esc`, a click or tap, resizing the window or switching tabs lands everything at once.
- Special glyph shapes (`font-feature-settings`, ligatures, underlines) are drawn plain while a letter is away from its place. The original comes back with the landing.
- Text in inputs, textareas, `contenteditable`, SVG, canvas, iframes and anything inside `data-letterflock-ignore` stays where it is.
- The CSS Custom Highlight API is marked Baseline 2025 (newly available) on MDN.

## Development

```bash
npm install
npm run build   # dist/, docs/letterflock.min.js and the integrity hashes from src/ and fonts/
npm test        # needs Playwright: npm i -D playwright
```

## License

The code is MIT. The lettering fonts are renamed subsets under the [SIL Open Font License 1.1](fonts/OFL.txt): Playfair Display (Latin, Cyrillic), Ma Shan Zheng (Chinese), Shippori Mincho B1 (Japanese), Rakkas (Arabic) and Rozha One (Devanagari). [`fonts/subset.py`](fonts/subset.py) shows how they were made. The party band plays Jingle Bells by J. L. Pierpont (1857).

Profile Party writes its MP4 files with [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) by Vanilagy ([MIT](apps/profile-party/mp4-muxer.LICENSE)). Its voices, songs and sounds were made with ElevenLabs, the demo photos with an image model.

Made by [AgentGid](https://agentgid.com). New things like this one: [@agentgid on X](https://x.com/agentgid).
