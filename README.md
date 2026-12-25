<div align="center">

# ✦ LetterFlock

**The letters of your web page take off like a flock of starlings,<br>spell your message, and fly back home.**

<img src="media/hero.gif" width="800" alt="The letters of a web page fly up, swirl like a murmuration, spell HAPPY NEW YEAR 2027 in their own fonts and colours, then land back in place">

One script tag · no dependencies · about 11 KB gzipped · MIT

[**Live demo**](https://agentgid.github.io/letterflock/) · [Try it on any site](https://agentgid.github.io/letterflock/#bookmarklet) · [Add it to your site](#quick-start)

</div>

## Quick start

```html
<script src="https://cdn.jsdelivr.net/gh/agentgid/letterflock@1.0.0/dist/letterflock.min.js"
        integrity="sha384-8DubjiMiWOg56yWIFOIKxdC4BaN8kvil7CXO0bJpwkq45F5SF/qhw8eXFWyrzuwk" crossorigin="anonymous"
        defer data-when="midnight" data-until="2027-01-10"></script>
```

At 00:00 on January 1, everyone who has your page open watches its letters lift off and spell **HAPPY NEW YEAR 2027**. People who open the page on January 1 or 2 see it once a day when it loads. After `data-until` the script does nothing, so it can stay on the page.

Want it right now? Use `data-when="click"` and give any element a message:

```html
<script src="https://cdn.jsdelivr.net/gh/agentgid/letterflock@1.0.0/dist/letterflock.min.js"
        integrity="sha384-8DubjiMiWOg56yWIFOIKxdC4BaN8kvil7CXO0bJpwkq45F5SF/qhw8eXFWyrzuwk" crossorigin="anonymous" defer data-when="click"></script>

<button data-letterflock="HAPPY NEW YEAR|2027">🎆 Celebrate</button>
```

## On real pages

We injected the script into a few public pages on our own machine. Every letter you see flying is the page's own text, in its own font and colour.

<img src="media/github.gif" width="800" alt="LetterFlock on a GitHub repository page">

<img src="media/sites.gif" width="800" alt="LetterFlock on Hacker News, Wikipedia, MDN and react.dev">

<sub>Recorded locally for this demo. Not affiliated with GitHub, Hacker News, Wikipedia, MDN or React.</sub>

## Triggers

| `data-when` | When it plays |
|---|---|
| `midnight` | At 00:00 on January 1 in the visitor's time zone (if the page is open), and once on load on January 1–2. Silent. |
| `load` | Once per visitor per day, `data-delay` ms after the page loads (default 1200). Silent. |
| `click` | When someone clicks any element with `data-letterflock`. Its value is the message. The flock lifts off from the click. |
| `konami` | ↑ ↑ ↓ ↓ ← → ← → B A |
| `word:2027` | When someone types the word anywhere outside form fields. Pick your own word. |

Combine them with spaces: `data-when="midnight konami"`.

### Script tag options

| Attribute | Default | What it does |
|---|---|---|
| `data-text` | `HAPPY NEW YEAR\|<year>` | The message. `\|` starts a new line. |
| `data-hold` | `2.2` | Seconds the message stays. |
| `data-veil` | `0.78` | How much the page fades behind the message, 0 to 0.95. |
| `data-delay` | `1200` | For `load`: milliseconds to wait. |
| `data-sound` | on | `off` mutes the click, Konami and word triggers. Load and midnight are always silent. |
| `data-until` | none | `YYYY-MM-DD`. After this date the script does nothing. |
| `data-credit` | on | `off` hides the small "✦ LetterFlock" link shown in the corner while the message is up. |

## JavaScript

```bash
npm install github:agentgid/letterflock
```

```js
import LetterFlock from 'letterflock';

LetterFlock.play({
  text: 'SHIP IT|2027',   // | = new line
  sound: true,            // call it from a click, browsers only allow audio after a gesture
  hold: 2.5,
}).then(() => console.log('every letter is home'));
```

| Option | Default | |
|---|---|---|
| `text` | `HAPPY NEW YEAR\|<year>` | The message. In December the year is next year. |
| `root` | `document.body` | Take letters only from this element. |
| `sound` | `false` | Synthesized wing flutter, a bell chime and landing ticks (WebAudio, no files). |
| `hold` | `2.2` | Seconds the message stays. |
| `veil` | `0.78` | Page fade behind the message. |
| `origin` | top centre | `{x, y}` in viewport pixels where the flock lifts off. |
| `maxLetters` | auto | 0 = by screen size and CPU, up to 3200 letters. |
| `seed` | random | Same seed, same flight. |
| `credit` | `true` | Small corner link while the message is shown. |
| `onDone` | | Called when the last letter has landed. |
| `manual` | `false` | You drive the clock yourself, see [Recording a video](#recording-a-video). |

Also: `LetterFlock.stop()` lands everything now, `LetterFlock.isPlaying()`, `LetterFlock.defaultText()`, `LetterFlock.version`. TypeScript types are included.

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
while (run.controller.step(1 / 30)) {
  // take a screenshot here
}
const soundtrack = await audio.startRendering();
```

All demo videos in this repo were made this way. [`scripts/record.mjs`](scripts/record.mjs) does it for any URL with Playwright and ffmpeg:

```bash
node scripts/record.mjs https://example.com example.mp4 --text "HAPPY NEW YEAR|2027"
```

## How it works

1. **Find every visible glyph.** A tree walk over text nodes, open shadow roots included, and one `Range` per character give each letter's box, font and colour.
2. **Hide the originals without touching them.** The [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API) paints the chosen ranges transparent. No wrapping spans, no class changes, nothing for your framework to notice.
3. **Draw them on one canvas.** Each letter is a cached sprite in its own font at its sub-pixel position, so take-off and landing are seamless.
4. **Fly like starlings.** A drifting attractor and a curl-noise field turn a few thousand letters into one murmuration that stretches, splits and folds.
5. **Spell the message with what is there.** The flock picks letters that exist on the page, keeps their typefaces and colours, and grows them into your words.
6. **Land on the exact pixel.** Each letter flies home and its highlight is removed as it lands. When the last one is back, the canvas, the style tag and the credit link are removed.

## Good to know

- Your text nodes are never modified. During the show LetterFlock adds one `<canvas>`, one `<style>` and the credit link, and removes all three at the end.
- Visitors with `prefers-reduced-motion` get a calm fade-in of the message instead of the flight. Browsers without the Highlight API get the same calm version.
- Scrolling is paused during the show. `Esc`, a click or tap, resizing the window or switching tabs lands everything at once.
- Text in inputs, textareas, `contenteditable`, SVG, canvas, iframes and anything inside `data-letterflock-ignore` stays where it is.
- The CSS Custom Highlight API is marked Baseline 2025 (newly available) on MDN.

## Development

```bash
npm install
npm run build   # dist/, docs/letterflock.min.js and the integrity hashes from src/letterflock.js
npm test        # needs Playwright: npm i -D playwright
```

## License

MIT. Made by [AgentGid](https://agentgid.com).
