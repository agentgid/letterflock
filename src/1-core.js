/*! letterflock v1.0.0 · MIT License
 *  The letters of your page take off like a flock of starlings,
 *  write your message in gold, and fly back home.
 *  Lettering: renamed subsets of open fonts, SIL Open Font License 1.1 (fonts/OFL.txt).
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
  var HOME = 'https://agentgid.github.io/letterflock/?via=credit';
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
  /* ------------------------------------------------------------------ languages */
  var HELLO = {
    en: 'Happy New Year', zh: '\u65b0\u5e74\u5feb\u4e50', 'zh-hant': '\u65b0\u5e74\u5feb\u6a02', es: 'Feliz A\u00f1o Nuevo',
    hi: '\u0928\u092f\u093e \u0938\u093e\u0932 \u092e\u0941\u092c\u093e\u0930\u0915', ar: '\u0643\u0644 \u0639\u0627\u0645 \u0648\u0623\u0646\u062a\u0645 \u0628\u062e\u064a\u0631',
    pt: 'Feliz Ano Novo', fr: 'Bonne ann\u00e9e', de: 'Frohes neues Jahr', ja: '\u3042\u3051\u307e\u3057\u3066\u304a\u3081\u3067\u3068\u3046',
    ru: '\u0421 \u041d\u043e\u0432\u044b\u043c \u0433\u043e\u0434\u043e\u043c', uk: '\u0417 \u041d\u043e\u0432\u0438\u043c \u0440\u043e\u043a\u043e\u043c'
  };
  // 'pt-BR' -> 'pt', 'zh-TW' -> 'zh-hant', anything without a greeting -> ''
  function known(tag) {
    tag = String(tag || '').toLowerCase().replace(/_/g, '-');
    if (/^zh\b.*(hant|tw|hk|mo)\b/.test(tag)) return 'zh-hant';
    tag = tag.split('-')[0];
    return HELLO[tag] ? tag : '';
  }
  // a code ('ja'), 'visitor' (each visitor's own language), or nothing: the language of the page
  function pickLang(lang) {
    var list = [], nav = w && w.navigator || {}, own = nav.languages && nav.languages.length ? nav.languages : [nav.language];
    if (lang && lang !== 'visitor') list = [lang];
    else if (!lang && d && d.documentElement.lang) list = [d.documentElement.lang];
    else list = own;
    for (var i = 0; i < list.length; i++) { var k = known(list[i]); if (k) return k; }
    return 'en';
  }
  function defaultText(now, lang) {
    now = now || new Date();
    var y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    lang = pickLang(lang);
    // in Japan the well-known greeting is for January; until then people wish each other a good end of the year
    return (lang === 'ja' && now.getMonth() === 11 ? '\u3088\u3044\u304a\u5e74\u3092' : HELLO[lang]) + '|' + y;
  }
