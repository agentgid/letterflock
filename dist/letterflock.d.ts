export interface LetterFlockOptions {
  /** 'flock': the letters fly and write the message (default). 'party': they dance until somebody moves the mouse. */
  show?: 'flock' | 'party';
  /** Message to write. `|` starts a new line. Default: a New Year greeting in `lang` and the year (next year in December). */
  text?: string | null;
  /** Language of the greeting: 'ja', 'pt-BR'... or 'visitor' for each visitor's own. Default: the language of the page. */
  lang?: string | null;
  /** Folder with the lf-*.woff2 files for scripts other than Latin, or the files themselves as { cyrl: base64 }. Default: fonts/ next to the script. */
  fonts?: string | Record<string, string> | null;
  /** CSS font for the message, `$` stands for the size: '900 $ "My Brand"'. Default: the built-in display italic. */
  font?: string | null;
  /** Where to take letters from. Default: document.body */
  root?: Element;
  /** Stop scanning after this many characters. Default 12000. */
  scanLimit?: number;
  /** Synthesized wings, chord, fireworks and landing ticks (WebAudio). Default false. */
  sound?: boolean;
  /** Same seed, same show. */
  seed?: number;
  /** You drive the clock with `controller.step(dt)` (video capture). Default false. */
  manual?: boolean;
  /** Where dusk starts to spread, e.g. a click point. Default: bottom centre. */
  origin?: { x: number; y: number } | null;
  /** How dark the night over the page gets, 0..1. Default 0.94. */
  veil?: number;
  /** Seconds the message stays (default 2.6), or seconds of dancing if nobody moves (default 9). */
  hold?: number | null;
  /** Highest device pixel ratio to draw at. Default 2. */
  maxDpr?: number;
  /** Small "LetterFlock" link in the corner while the message is shown. Default true. */
  credit?: boolean;
  /** Render the sound into this (Offline)AudioContext instead of the speakers. */
  audioContext?: BaseAudioContext | null;
  /** Where show time 0 sits on that context's clock, in seconds. */
  audioOffset?: number;
  /** Called when every letter is back home. */
  onDone?: (() => void) | null;
}

export interface LetterFlockController {
  /** Resolves when the letters are read and the first frame is on the canvas. Wait for it before the first step. */
  readonly ready: Promise<boolean>;
  /** Advance the show by `dt` seconds and draw. Returns false once it is over. */
  step(dt: number): boolean;
  /** Fly everything home now. */
  skip(): void;
}

export interface LetterFlockPlay extends Promise<boolean> {
  /** Present when `manual: true`. */
  controller?: LetterFlockController;
}

export interface LetterFlockApi {
  play(options?: LetterFlockOptions): LetterFlockPlay;
  stop(): void;
  isPlaying(): boolean;
  /** The greeting and the year, for example 'С Новым годом|2027'. */
  defaultText(now?: Date | null, lang?: string | null): string;
  /** The language a greeting would use: 'visitor', a code, or nothing for the page's own. */
  defaultLang(lang?: string | null): string;
  /** The font file a message needs ('cyrl', 'hans', 'jpan', 'arab', 'deva'), or '' when the built-in letters are enough. */
  fontFor(text?: string | null, lang?: string | null): string;
  /** Codes of the languages with a built-in greeting. */
  readonly languages: string[];
  readonly version: string;
}

declare const LetterFlock: LetterFlockApi;
export default LetterFlock;
export declare const play: LetterFlockApi['play'];
export declare const stop: LetterFlockApi['stop'];
export declare const isPlaying: LetterFlockApi['isPlaying'];
export declare const defaultText: LetterFlockApi['defaultText'];
export declare const languages: LetterFlockApi['languages'];
export declare const fontFor: LetterFlockApi['fontFor'];
export declare const version: string;
