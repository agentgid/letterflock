export interface LetterFlockOptions {
  /** Message to spell. `|` starts a new line. Default: "HAPPY NEW YEAR|<next year>" in December, the current year otherwise. */
  text?: string;
  /** Where to take letters from. Default: document.body */
  root?: Element;
  /** Max letters in the flock. 0 = automatic by screen size and CPU. */
  maxLetters?: number;
  /** Stop scanning after this many characters. Default 9000. */
  scanLimit?: number;
  /** Synthesized flutter, chime and landing ticks (WebAudio). Default false. */
  sound?: boolean;
  /** Same seed, same flight. */
  seed?: number;
  /** You drive the clock with `controller.step(dt)` (video capture). Default false. */
  manual?: boolean;
  /** Where the flock lifts off from, e.g. a click point. */
  origin?: { x: number; y: number } | null;
  /** How much the page fades behind the message, 0..0.95. Default 0.78. */
  veil?: number;
  /** Seconds the message stays. Default 2.2. */
  hold?: number;
  /** How tightly the flock keeps together. Default 0.9. */
  pull?: number;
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
  defaultText(now?: Date): string;
  readonly version: string;
}

declare const LetterFlock: LetterFlockApi;
export default LetterFlock;
export declare const play: LetterFlockApi['play'];
export declare const stop: LetterFlockApi['stop'];
export declare const isPlaying: LetterFlockApi['isPlaying'];
export declare const defaultText: LetterFlockApi['defaultText'];
export declare const version: string;
