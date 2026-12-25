/*! letterflock v1.0.0 · MIT License
 *  The letters of your page take off like a flock of starlings,
 *  write your message in gold, and fly back home.
 *  Lettering: a subset of Playfair Display Black Italic, SIL Open Font License 1.1 (fonts/OFL.txt).
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LetterFlock = api;
})(typeof window !== 'undefined' ? window : this, function (w) {
  'use strict';

  var VERSION = '1.0.0';
  var d = w && w.document;
  var currentScript = d && d.currentScript;        // captured while this file executes
  var HL = 'letterflock-hide';
  var HOME = 'https://github.com/agentgid/letterflock';
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, TEMPLATE: 1,
    IFRAME: 1, CANVAS: 1, VIDEO: 1, AUDIO: 1, svg: 1, SVG: 1, MATH: 1, math: 1, OBJECT: 1, EMBED: 1 };

  /* ------------------------------------------------------------------ helpers */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function smooth(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function parseColor(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return null;
    var p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function defaultText(now) {
    now = now || new Date();
    var y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    return 'Happy New Year|' + y;
  }
