/*! letterflock v1.0.0 · MIT License
 *  The letters of your page take off like a flock of starlings,
 *  write your message in gold, and fly back home.
 *  Lettering: renamed subsets of open fonts, SIL Open Font License 1.1 (fonts/OFL.txt).
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ProfileParty = api;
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

  /* ------------------------------------------------------------------ page reading */
  // on tall screens a long line is split when that makes the letters clearly bigger
  var WIDE = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
  function cut(s, lang) {                      // the best place to split: the space, or the word border, nearest to the middle
    var mid = s.length / 2, at = -1, ends = [], k;
    for (k = 3; k < s.length - 3; k++) if (s[k] === ' ') ends.push(k);      // short words stay with their neighbour
    if (!ends.length && s.length > 3 && WIDE.test(s)) {
      if (w.Intl && Intl.Segmenter) Array.from(new Intl.Segmenter(lang, { granularity: 'word' }).segment(s)).forEach(function (p) { if (p.index) ends.push(p.index); });
      if (!ends.length) ends.push(Math.round(mid));
    }
    ends.forEach(function (e) { if (at < 0 || Math.abs(e - mid) < Math.abs(at - mid)) at = e; });
    return at;
  }
  function wrapForScreen(lines, vw, vh, lang) {
    function long(l) { for (var n = 0, i = 0; i < l.length; i++) n += WIDE.test(l[i]) ? 1.5 : 1; return n; }
    function size(ls) {
      return Math.min(vw * 0.84 / (Math.max.apply(null, ls.map(long)) * 0.7), vh * 0.46 / (ls.length * 1.08));
    }
    var cur = lines.slice();
    for (var guard = 0; guard < 3; guard++) {
      var bi = -1, bl = 0;
      cur.forEach(function (l, i) { if (long(l) > bl && cut(l, lang) > 0) { bl = long(l); bi = i; } });
      if (bi < 0) break;
      var l = cur[bi], at = cut(l, lang);
      var next = cur.slice(0, bi).concat([l.slice(0, at).trim(), l.slice(at).trim()], cur.slice(bi + 1));
      if (size(next) > size(cur) * 1.3) cur = next; else break;
    }
    return cur;
  }

  // Arabic and Indic letters change shape next to each other, so there a whole word is one "letter"
  var JOINED = /^[\u0600-\u074f\u0750-\u077f\u08a0-\u0dff\u200c\u200d\ufb50-\ufdff\ufe70-\ufefc]+/;
  var MARK = /[\u0300-\u036f\u0483-\u0489\u0591-\u05c7\u0e31-\u1fff\u200d\u20d0-\u20ff\u3099\u309a\ufe00-\ufe0f\ud83c]/;
  // a letter and everything that sits on it: accents, vowel signs, emoji sequences
  var CLUSTER = /^(?:[\u{1f1e6}-\u{1f1ff}]{2}|[\s\S](?:[\p{M}\ufe0f\u{1f3fb}-\u{1f3ff}]|\u200d[\s\S])*)/u;
  var measureCtx = null;
  function* harvestGen(rootEl, opt) {
    var vw = w.innerWidth, vh = w.innerHeight;
    var styleCache = new Map();
    var letters = [];
    var range = d.createRange();
    var node, scanned = 0, shadows = [];
    // text nodes in page order, including open shadow roots (web components)
    var texts = [];
    (function walk(r) {
      var tw = d.createTreeWalker(r, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
      while ((n = tw.nextNode())) {
        if (n.nodeType === 3) texts.push(n);
        else if (n.shadowRoot && texts.length < 60000) { shadows.push(n.shadowRoot); walk(n.shadowRoot); }
      }
    })(rootEl);
    var ti = 0;

    function styleOf(el) {
      var s = styleCache.get(el);
      if (s !== undefined) return s;
      var ok = true, cs = getComputedStyle(el);
      for (var p = el; p && p !== d.documentElement; p = p.parentElement || (p.getRootNode && p.getRootNode().host) || null) {
        if (SKIP_TAGS[p.tagName] || p.isContentEditable || (p.hasAttribute && p.hasAttribute('data-letterflock-ignore'))) { ok = false; break; }
      }
      // closed <details>, content-visibility and see-through ancestors
      if (ok && el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) ok = false;
      if (ok && (cs.visibility !== 'visible' || parseFloat(cs.opacity) === 0 || cs.writingMode !== 'horizontal-tb')) ok = false;
      var color = parseColor(cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color ? cs.webkitTextFillColor : cs.color);
      if (!color || color.a < 0.35) ok = false;
      var size = parseFloat(cs.fontSize);
      if (!(size >= 7)) ok = false;
      if (ok && cs.backgroundClip === 'text') ok = false;
      s = ok ? {
        size: size,
        font: [cs.fontStyle, cs.fontVariant === 'small-caps' ? 'small-caps' : '', cs.fontWeight, size + 'px', cs.fontFamily].join(' ').replace(/\s+/g, ' ').trim(),
        family: cs.fontFamily, weight: cs.fontWeight, style: cs.fontStyle,
        color: 'rgba(' + color.r + ',' + color.g + ',' + color.b + ',' + color.a + ')', rgb: color,
        transform: cs.textTransform
      } : null;
      styleCache.set(el, s);
      return s;
    }

    // the visible box of an element: ancestors with overflow or clip cut it (screen-reader-only text, ellipsis)
    var clipCache = new Map();
    function parentOf(e) { return e.assignedSlot || e.parentElement || (e.getRootNode && e.getRootNode().host) || null; }   // the parent on the screen: a slot can sit in a clipped box
    function clipOf(el) {
      if (!el || el === d.documentElement || el === d.body) return null;
      if (clipCache.has(el)) return clipCache.get(el);
      var cs = getComputedStyle(el), own = null;
      var cuts = cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || (cs.clip && cs.clip !== 'auto') || (cs.clipPath && cs.clipPath !== 'none');
      if (cuts) { var r = el.getBoundingClientRect(); own = { l: r.left, t: r.top, r: r.right, b: r.bottom, e: 1e9 }; }
      // letters behind a "…" are not on the screen
      if (own && cs.textOverflow === 'ellipsis' && cs.direction !== 'rtl' && el.scrollWidth > el.clientWidth) {
        var m = measureCtx || (measureCtx = d.createElement('canvas').getContext('2d')); m.font = [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily].join(' ');
        own.e = r.left + el.clientLeft + el.clientWidth - parseFloat(cs.paddingRight) - m.measureText('\u2026').width + 0.5;
      }
      var up = cs.position === 'fixed' ? null : clipOf(parentOf(el));
      var res = own && up ? { l: Math.max(own.l, up.l), t: Math.max(own.t, up.t), r: Math.min(own.r, up.r), b: Math.min(own.b, up.b), e: Math.min(own.e, up.e) } : (own || up);
      clipCache.set(el, res);
      return res;
    }

    while ((node = texts[ti++])) {
      var text = node.data;
      if (!text || !/\S/.test(text)) continue;
      var el = node.parentElement || (node.parentNode && node.parentNode.host) || null;
      if (!el) continue;
      var st = styleOf(el);
      if (!st) continue;
      range.selectNodeContents(node);
      var nr = range.getBoundingClientRect();
      if (nr.width === 0 && nr.height === 0) continue;
      var inView = !(nr.bottom < 0 || nr.top > vh || nr.right < 0 || nr.left > vw);
      if (!inView) continue;
      var clip = clipOf(node.assignedSlot || el);
      if (clip && (clip.r - clip.l < 2 || clip.b - clip.t < 2)) continue;
      var prevSpace = true;
      for (var i = 0; i < text.length; i++) {
        var code = text.charCodeAt(i), ch = text[i];
        if (/\s/.test(ch)) { prevSpace = true; continue; }
        if (code === 0x200b || code === 0x200e || code === 0x200f) continue;
        if (code >= 0x600 && code < 0xe00 || code >= 0xfb50 && code < 0xff00) { var jm = JOINED.exec(text.substr(i, 80)); if (jm) ch = jm[0]; }
        if (ch.length === 1 && (code >= 0xd800 && code < 0xe000 || MARK.test(text[i + 1]))) ch = CLUSTER.exec(text.substr(i, 24))[0];
        var len = ch.length;
        range.setStart(node, i); range.setEnd(node, i + len);
        var rects = range.getClientRects();
        var r = rects[0];
        var startSpace = prevSpace; prevSpace = false;
        i += len - 1;
        if (!r || r.width < 0.5 || r.height < 3 || len > 1 && rects.length > 1 && rects[rects.length - 1].top > r.bottom - 1) continue;
        if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
        if (clip) {
          var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
          if (cx < clip.l || cx > clip.r || cy < clip.t || cy > clip.b || r.right > clip.e) continue;
        }
        var disp = ch;
        if (st.transform === 'uppercase') disp = ch.toUpperCase();
        else if (st.transform === 'lowercase') disp = ch.toLowerCase();
        else if (st.transform === 'capitalize' && startSpace) disp = ch.toUpperCase();
        letters.push({ node: node, off: i - len + 1, len: len, ch: ch, disp: disp, st: st,
          x: r.left, y: r.top, w: r.width, h: r.height });
        if (++scanned > opt.scanLimit) break;
        if (scanned % 400 === 0) yield;
      }
      if (scanned > opt.scanLimit) break;
    }
    return { letters: letters, shadows: shadows };
  }

  /* ------------------------------------------------------------------ the lettering */
  // Latin letters travel inside the script (fonts/lf-display.woff2, put here by the build). Every other script has
  // one small file in fonts/, fetched only when a message needs it. Without it the message uses the visitor's own fonts.
  var FONT = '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';
  var CDN = 'https://cdn.jsdelivr.net/gh/agentgid/letterflock@' + VERSION + '/dist/fonts/';
  var SCRIPTS = [
    { id: 'Arab', re: /[\u0600-\u06ff]/, sys: '"Geeza Pro","Noto Naskh Arabic","Traditional Arabic"' },
    { id: 'Deva', re: /[\u0900-\u097f]/, sys: '"Kohinoor Devanagari","Noto Serif Devanagari","Nirmala UI"' },
    { id: 'Jpan', re: /[\u3040-\u30ff]/, sys: '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP"', has: '\u660e\u65b0\u5e74\u8cc0\u6b63\u6625\u8b39\u606d\u8fce\u4ee4\u548c\u795d\u798f\u5e78\u672c\u4eca\u6628\u65e7\u65e5\u5143\u65e6\u521d\u5922\u7b11\u9580\u6765\u7686\u69d8\u826f\u4e16\u8a71\u611f\u8b1d\u8a95\u751f\u6708\u958b\u904b\u5927\u5409' },
    { id: 'Hans', re: /[\u3400-\u9fff]/, sys: '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Noto Serif CJK SC"', has: '\u65b0\u5e74\u5feb\u4e50\u6a02\u606d\u559c\u53d1\u767c\u8d22\u8ca1\u798f\u6625\u8282\u7bc0\u9f99\u9f8d\u9a6c\u99ac\u7f8a\u7334\u9e21\u96de\u72d7\u732a\u8c6c\u9f20\u725b\u864e\u5154\u86c7\u5927\u5409\u5229\u4e07\u842c\u4e8b\u5982\u610f\u5fc3\u60f3\u6210\u795d\u8d3a\u8cc0\u5c81\u6b72\u5e73\u5b89\u5065\u5eb7\u5e78\u8fd0\u904b\u597d\u60a8\u4f60\u6211\u4eec\u5011\u5bb6\u5143\u65e6\u5723\u8056\u8bde\u8a95\u751f\u65e5\u6109\u4e2d\u56fd\u570b\u4eba\u56e2\u5706\u5718\u5713\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341\u767e\u5343' },
    { id: 'Cyrl', re: /[\u0400-\u045f\u0490\u0491]/, sys: '', slant: 1 }
  ];
  var FACE = 'LF Display', faces = {};
  function scriptOf(text, lang) {
    for (var i = 0; i < SCRIPTS.length; i++) {
      var S = SCRIPTS[i];
      if (!S.re.test(text)) continue;
      if (S.id === 'Hans' && lang === 'ja') S = SCRIPTS[i - 1];
      // Chinese and Japanese files hold the characters of greetings; a text with any other character is set in a system font as a whole
      var full = !S.has || Array.from(text).every(function (c) { return !/[\u3400-\u9fff]/.test(c) || S.has.indexOf(c) >= 0; });
      return { id: S.id, sys: S.sys, slant: S.slant, file: full };
    }
    return null;
  }
  // every face is registered as black, so the browser never fakes a bold or a slant on top of it
  function face(name, src, slant, features) {
    if (!faces[name]) faces[name] = new Promise(function (res) {
      try {
        var f = new FontFace(name, src, { weight: '900', style: slant ? 'italic' : 'normal', featureSettings: features || 'normal' });
        f.load().then(function () { d.fonts.add(f); res(true); }, function () { delete faces[name]; res(false); });
      } catch (e) { res(false); }
    });
    return faces[name];
  }
  function bytes(b64) {
    var bin = atob(b64), u8 = new Uint8Array(bin.length), i;
    for (i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8.buffer;
  }
  function loadFont(script, base) {
    var all = [face(FACE, bytes(FONT), true, '"lnum"')], own = currentScript && currentScript.src, id = script && script.file && script.id.toLowerCase();
    // a bookmarklet brings the file along as { cyrl: base64 }, because many sites do not allow fonts from elsewhere
    if (id && base && base[id]) all.push(face(FACE + ' ' + script.id, bytes(base[id]), script.slant));
    else if (id) {
      if (typeof base !== 'string') base = '';
      base = base || (own ? own.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'fonts/' : CDN);
      var url = base.replace(/\/?$/, '/') + 'lf-' + id + '.woff2';
      all.push(Promise.race([face(FACE + ' ' + script.id, 'url("' + new URL(url, location.href).href + '")', script.slant),
        new Promise(function (res) { setTimeout(res, 3000); })]));
    }
    return Promise.all(all);
  }
  function messageFont(f, script) {
    if (f) return f.indexOf('$') < 0 ? '900 $ ' + f : f;
    var own = script && script.file ? '"' + FACE + ' ' + script.id + '",' : '', sys = script && script.sys ? script.sys + ',' : '';
    return (script && !script.slant ? 'normal' : 'italic') + ' 900 $ ' + (script && script.id === 'Hans' ? own + '"' + FACE + '",' : '"' + FACE + '",' + own) + sys + 'Georgia,"Times New Roman",serif';
  }
  // what a reader sees as one letter: accents, vowel signs and joined marks stay with their base
  function clusters(s, lang) {
    if (w.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter(lang || 'en').segment(s)).map(function (p) { return p.segment; });
    return Array.from(s);
  }
  var RTL = /^[^A-Za-z\u00c0-\u058f\u0900-\ufb1c]*[\u0590-\u08ff\ufb1d-\ufefc]/;      // the first letter runs from right to left
  function pen(x, line) {
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.direction = line.rtl ? 'rtl' : 'ltr';
  }

  // 32-bit to 16-bit floats, so the graphics card gets the field as is
  var f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  function half(v) {
    f32[0] = v; var b = u32[0], s = b >>> 16 & 0x8000, e = (b >>> 23 & 255) - 112;
    return e <= 0 ? s : e > 30 ? s | 0x7bff : s | e << 10 | b >>> 13 & 1023;
  }

  // draws the message, measures the distance to its edge everywhere and packs small letters along the strokes
  function layoutText(lines, vw, vh, font) {
    var x = d.createElement('canvas').getContext('2d');
    x.font = font.replace('$', '200px');
    var L = lines.map(function (s) {
      var rtl = RTL.test(s); pen(x, { rtl: rtl });
      var m = x.measureText(s);
      return { s: s, rtl: rtl, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, l: m.actualBoundingBoxLeft, a: m.actualBoundingBoxAscent, b: m.actualBoundingBoxDescent };
    });
    var maxW = vw * (vw > vh ? 0.78 : 0.86), maxH = vh * (vw > vh ? 0.55 : 0.5);
    var base = Math.min.apply(null, L.map(function (l) { return maxW / l.w; }));
    L.forEach(function (l) { l.k = Math.max(base, Math.min(maxW * 0.62 / l.w, base * 1.7)); });
    var gap = 0.12;
    function total() { return L.reduce(function (h, l, i) { return h + (l.a + l.b) * l.k + (i ? gap * 200 * l.k : 0); }, 0); }
    var th = total(); if (th > maxH) L.forEach(function (l) { l.k *= maxH / th; });
    th = total();
    var W = Math.max.apply(null, L.map(function (l) { return l.w * l.k; })), cy = vh * (vw > vh ? 0.425 : 0.45);
    return { L: L, W: W, th: th, gap: gap, font: font, cy: cy, box: [vw / 2, cy, W / 2, th / 2] };
  }

  function* letteringGen(lay, vw, vh, rand, want) {
    var c = d.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    var sized = function (s) { return lay.font.replace('$', s + 'px'); }, L = lay.L, W = lay.W, th = lay.th, gap = lay.gap;
    var pad = 26, q = Math.min(1.6, 1500 / (W + pad * 2));
    var cw = Math.ceil((W + pad * 2) * q), ch = Math.ceil((th + pad * 2) * q);
    var X0 = vw / 2 - W / 2 - pad, Y0 = lay.cy - th / 2 - pad;
    c.width = cw; c.height = ch;
    x.fillStyle = '#fff';
    var groups = [], y = pad, word = 0;
    L.forEach(function (l, li) {
      if (li) y += gap * 200 * l.k;
      var fs = 200 * l.k, bx = pad + (W - l.w * l.k) / 2 + l.l * l.k, by = y + l.a * l.k;
      x.setTransform(q, 0, 0, q, 0, 0); x.font = sized(fs.toFixed(2)); pen(x, l); x.fillText(l.s, bx, by);
      var full = x.measureText(l.s).width, done = '', gone = 0;
      clusters(l.s).forEach(function (ch) {
        var from = gone; done += ch; gone = x.measureText(done).width;
        if (ch === ' ') { word++; return; }
        var x0 = bx + (l.rtl ? full - gone : from), x1 = bx + (l.rtl ? full - from : gone);
        groups.push({ x0: x0, x1: x1, y0: y, y1: y + (l.a + l.b) * l.k, cx: X0 + (x0 + x1) / 2, cy: Y0 + y + (l.a + l.b * 0.3) * l.k / 2, line: li, word: word });
      });
      word++;
      l.y0 = y; y += (l.a + l.b) * l.k; l.y1 = y;
    });
    yield;
    var img = x.getImageData(0, 0, cw, ch).data, N = cw * ch, i, j, k;
    // exact distance transform (Felzenszwalb), inside and outside
    var INF = 1e12, ins = new Float64Array(N), out = new Float64Array(N);
    for (i = 0; i < N; i++) { var on = img[i * 4 + 3] > 127; ins[i] = on ? INF : 0; out[i] = on ? 0 : INF; if (i % 100000 === 99999) yield; }
    var M = Math.max(cw, ch), f = new Float64Array(M), dd = new Float64Array(M), v = new Int32Array(M), z = new Float64Array(M + 1);
    function edt(n) {
      var kk = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (var qq = 1; qq < n; qq++) {
        var s;
        do { var r = v[kk]; s = (f[qq] + qq * qq - f[r] - r * r) / (2 * qq - 2 * r); } while (s <= z[kk] && --kk > -1);
        kk++; v[kk] = qq; z[kk] = s; z[kk + 1] = INF;
      }
      kk = 0;
      for (var p = 0; p < n; p++) { while (z[kk + 1] < p) kk++; var g = p - v[kk]; dd[p] = g * g + f[v[kk]]; }
    }
    yield;
    var both = [ins, out];
    for (k = 0; k < 2; k++) {
      var G = both[k];
      for (i = 0; i < cw; i++) { for (j = 0; j < ch; j++) f[j] = G[j * cw + i]; edt(ch); for (j = 0; j < ch; j++) G[j * cw + i] = dd[j]; if (i % 40 === 39) yield; }
      for (j = 0; j < ch; j++) { for (i = 0; i < cw; i++) f[i] = G[j * cw + i]; edt(cw); for (i = 0; i < cw; i++) G[j * cw + i] = dd[i]; if (j % 30 === 29) yield; }
    }
    var sd = new Float32Array(N), area = 0;
    for (i = 0; i < N; i++) {
      var al = img[i * 4 + 3] / 255;
      sd[i] = (ins[i] > 0 ? Math.sqrt(ins[i]) - 0.5 : -(Math.sqrt(out[i]) - 0.5));
      if (al > 0.02 && al < 0.98) sd[i] = al - 0.5;
      sd[i] /= q; if (sd[i] > 0) area++;
      if (i % 60000 === 59999) yield;
    }
    yield;
    area /= q * q;
    var nl = L.length, kk;
    function groupAt(px, py) {
      var best = 0, bd = 1e9;
      for (var g = 0; g < groups.length; g++) {
        var G = groups[g];
        var dx = px < G.x0 ? G.x0 - px : px > G.x1 ? px - G.x1 : 0, dy = py < G.y0 ? G.y0 - py : py > G.y1 ? py - G.y1 : 0;
        var ds = dx + dy * 3; if (ds < bd) { bd = ds; best = g; }
      }
      return best;
    }
    // words go off one after another, letters inside a word in a quick random volley
    var gt = 0; groups.forEach(function (G, gi) { if (gi && (G.word !== groups[gi - 1].word)) gt += 0.34; G.delay = gt + rand() * 0.26; });
    var maxX = W + pad * 2;
    function orderOf(px, li) { return nl > 1 ? (li / nl) * 0.62 + (px / maxX) * (1 - 0.62 * (nl - 1) / nl) : px / maxX; }
    var tex = new Uint16Array(N * 4), colG = [], one = half(1);
    for (i = 0; i < cw; i++) { colG[i] = L.map(function (l) { return groupAt(i / q, (l.y0 + l.y1) / 2); }); }
    for (j = 0; j < ch; j++) {
      var pyy = j / q, li = 0;
      for (k = 1; k < nl; k++) if (pyy > (L[k - 1].y1 + L[k].y0) / 2) li = k;
      for (i = 0; i < cw; i++) { var o = (j * cw + i) * 4; tex[o] = half(sd[j * cw + i]); tex[o + 1] = half(orderOf(i / q, li)); tex[o + 2] = half(groups[colG[i][li]].delay); tex[o + 3] = one; }
      if (j % 20 === 19) yield;
    }
    // smooth copy of the field for directions
    var sm = new Float32Array(sd), tmp = new Float32Array(N), R = Math.max(1, Math.round(1.6 * q)), acc, row, w1 = 1 / (2 * R + 1);
    for (k = 0; k < 2; k++) {
      for (j = 0; j < ch; j++) {
        for (acc = 0, row = j * cw, i = -R; i <= R; i++) acc += sm[row + Math.max(0, i)];
        for (i = 0; i < cw; i++) { tmp[row + i] = acc * w1; acc += sm[row + Math.min(cw - 1, i + R + 1)] - sm[row + Math.max(0, i - R)]; }
        if (j % 60 === 59) yield;
      }
      for (j = 0; j < ch; j++) {
        for (row = j * cw, i = 0; i < cw; i++) { for (acc = 0, kk = -R; kk <= R; kk++) acc += tmp[Math.min(ch - 1, Math.max(0, j + kk)) * cw + i]; sm[row + i] = acc * w1; }
        if (j % 30 === 29) yield;
      }
    }
    // packing: rows of letters that follow the outline
    var r0 = clamp(Math.sqrt(area * 0.92 / (Math.PI * want)), 1.7, 7);
    var cell = r0 * 0.7, gw = Math.ceil(cw / q / cell) + 1, gh = Math.ceil(ch / q / cell) + 1, grid = new Int32Array(gw * gh).fill(-1);
    var pts = [], KEYS = 16 * 9973, count = new Uint32Array(KEYS + 1), c8 = new Uint32Array(257), key = new Uint32Array(N), n = 0;
    var cand = new Uint32Array(N), rnd = new Uint8Array(N);
    for (j = 1; j < ch - 1; j++) {
      for (i = 1; i < cw - 1; i++) {
        var D = sd[j * cw + i];
        if (D < r0 * 0.42) continue;
        var lv = (D - r0 * 0.8) / (r0 * 1.62), e = Math.abs(lv - Math.round(lv));
        if (D < r0 * 0.8) e = 0.5 + (r0 * 0.8 - D) / r0;
        key[n] = Math.min(15, Math.round(e * 9)) * 9973 + Math.floor((i + j * 0.35) / 14) * 997 % 9973; count[key[n] + 1]++;
        rnd[n] = rand() * 256; c8[rnd[n] + 1]++;
        cand[n++] = j * cw + i;
      }
      if (j % 30 === 29) yield;
    }
    // best places first, stripes of the message in mixed order, random inside a stripe: a two-step radix sort, cut into slices
    var by = new Uint32Array(n), sorted = new Uint32Array(n);
    for (k = 0; k < 256; k++) c8[k + 1] += c8[k];
    for (k = 0; k < KEYS; k++) count[k + 1] += count[k];
    for (k = 0; k < n; k++) { by[c8[rnd[k]]++] = k; if (k % 60000 === 59999) yield; }
    for (k = 0; k < n; k++) { sorted[count[key[by[k]]]++] = cand[by[k]]; if (k % 30000 === 29999) yield; }
    yield;
    for (k = 0; k < n; k++) {
      if (k % 3000 === 2999) yield;
      var ii = sorted[k] % cw, jj = sorted[k] / cw | 0, px = ii / q, py = jj / q, D2 = sd[sorted[k]];
      var rr = Math.min(r0, Math.max(r0 * 0.55, D2 * 1.1)), gx = px / cell | 0, gy = py / cell | 0, ok = true;
      for (var yy = Math.max(0, gy - 3); ok && yy <= Math.min(gh - 1, gy + 3); yy++) for (var xx = Math.max(0, gx - 3); xx <= Math.min(gw - 1, gx + 3); xx++) {
        var h = grid[yy * gw + xx]; if (h < 0) continue;
        var P = pts[h], ddx = P.x - px, ddy = P.y - py, m2 = (P.r + rr) * 0.8;
        if (ddx * ddx + ddy * ddy < m2 * m2) { ok = false; break; }
      }
      if (!ok) continue;
      grid[gy * gw + gx] = pts.length;
      var s2 = Math.max(1, Math.round(q));
      var gX = sm[jj * cw + Math.min(cw - 1, ii + s2)] - sm[jj * cw + Math.max(0, ii - s2)], gY = sm[Math.min(ch - 1, jj + s2) * cw + ii] - sm[Math.max(0, jj - s2) * cw + ii];
      var ang = Math.hypot(gX, gY) > 0.12 ? Math.atan2(gX, -gY) : 0;          // along the stroke
      if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
      var lix = 0; for (var kk2 = 1; kk2 < nl; kk2++) if (py > (L[kk2 - 1].y1 + L[kk2].y0) / 2) lix = kk2;
      var G2 = groups[colG[ii][lix]];
      pts.push({ x: px, y: py, r: rr, a: ang, o: orderOf(px, lix), g: G2 });
    }
    pts.forEach(function (p) { p.x += X0; p.y += Y0; });
    return { pts: pts, tex: tex, tw: cw, th: ch, rect: [X0, Y0, cw / q, ch / q], groups: groups, r0: r0 };
  }

  /* ------------------------------------------------------------------ sound (WebAudio, synthesized) */
  // ctx: optional (Offline)AudioContext to render into, offset: where show time 0 sits on its clock
  function Sound(ctx, offset, rand) {
    var AC = w.AudioContext || w.webkitAudioContext;
    if (!ctx && !AC) return null;
    var ac = ctx || new AC(), own = !ctx, i, ch;
    var master = ac.createGain(), comp = ac.createDynamicsCompressor(), wet = ac.createGain(), verb = ac.createConvolver();
    master.gain.value = 1.25; wet.gain.value = 0.33; comp.threshold.value = -14; comp.ratio.value = 5;
    // a hall made of fading noise
    var len = ac.sampleRate * 2.6 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (ch = 0; ch < 2; ch++) { var q = ir.getChannelData(ch), lp = 0; for (i = 0; i < len; i++) { var k = i / len; lp += ((rand() * 2 - 1) - lp) * (0.75 - 0.6 * k); q[i] = lp * Math.pow(1 - k, 2.6); } }
    verb.buffer = ir; master.connect(comp); master.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ac.destination);
    var noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = noise.getChannelData(0);
    for (i = 0; i < nd.length; i++) nd[i] = rand() * 2 - 1;
    function at(t) { return own ? ac.currentTime + 0.01 : (offset || 0) + t; }
    function env(T, a, peak, dec) { var g = ac.createGain(); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(peak, T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + a + dec); return g; }
    function pan(p) { if (!ac.createStereoPanner) return master; var n = ac.createStereoPanner(); n.pan.value = clamp(p, -1, 1); n.connect(master); return n; }
    function hiss(T, dur, type, f0, f1, Q, g, out) {
      var s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
      var f = ac.createBiquadFilter(); f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + dur);
      s.connect(f); f.connect(g); g.connect(out || master); s.start(T, rand() * 1.5); s.stop(T + dur + 0.1); return s;
    }
    function tone(T, f, peak, a, dec, out, type) { var o = ac.createOscillator(), g = env(T, a, peak, dec); o.type = type || 'sine'; o.frequency.value = f; o.connect(g); g.connect(out || master); o.start(T); o.stop(T + a + dec + 0.05); return o; }
    return {
      ac: ac, out: comp,
      // thousands of small wings
      wings: function (t, dur) {
        var T = at(t), g = ac.createGain(), am = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        am.gain.value = 0.55; lg.gain.value = 0.45; lfo.frequency.setValueAtTime(9, T); lfo.frequency.linearRampToValueAtTime(17, T + 1.4); lfo.connect(lg); lg.connect(am.gain);
        g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.30, T + 1.1); g.gain.setValueAtTime(0.30, T + dur - 1.4); g.gain.linearRampToValueAtTime(0.0001, T + dur);
        g.connect(master); hiss(T, dur, 'bandpass', 700, 1700, 0.7, am, g); lfo.start(T); lfo.stop(T + dur);
        [[0.2, -0.5, 1.6], [1.7, 0.5, 1.5], [3.0, -0.2, 1.4]].forEach(function (s) { if (s[0] + s[2] < dur) hiss(T + s[0], s[2], 'bandpass', 300, 1500, 0.9, env(T + s[0], s[2] * 0.55, 0.20, s[2] * 0.5), pan(s[1])); });
      },
      // grains of light while the message is being written
      shimmer: function (t, dur) {
        var T = at(t), sc = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136], n = dur * 26 | 0;
        for (var i = 0; i < n; i++) { var k = i / n; tone(T + k * dur + rand() * 0.05, sc[Math.min(8, (k * 6 + rand() * 3) | 0)] * (rand() < 0.3 ? 2 : 1), 0.010 + 0.012 * k, 0.003, 0.25 + rand() * 0.5, pan(k * 1.4 - 0.7 + (rand() - 0.5) * 0.4)); }
      },
      chord: function (t) {
        var T = at(t);
        [130.8, 196, 261.6, 329.6, 392, 493.9].forEach(function (f, i) { tone(T, f, 0.055, 0.35, 3.4, master, 'triangle'); tone(T, f * 1.004, 0.03, 0.5, 3.0); });
        [1046.5, 1318.5, 1568, 1975.5, 2637].forEach(function (f, n) { [1, 2.01, 2.76, 5.4].forEach(function (r, j) { tone(T + n * 0.07, f * r, [0.075, 0.028, 0.02, 0.008][j], 0.004, [2.6, 1.6, 1.1, 0.5][j]); }); });
      },
      firework: function (t, p, big) {
        var T = at(t), out = pan(p), o = tone(T, 120, 0.55 * big, 0.004, 0.42, out);
        o.frequency.setValueAtTime(130, T); o.frequency.exponentialRampToValueAtTime(38, T + 0.3);
        hiss(T, 0.5, 'lowpass', 2600, 240, 0.4, env(T, 0.003, 0.42 * big, 0.42), out);
        for (var i = 0; i < 16; i++) { var C = T + 0.22 + rand() * 1.1; hiss(C, 0.03, 'highpass', 3000 + rand() * 3000, 5200, 0.6, env(C, 0.001, 0.05 * rand() + 0.012, 0.03), out); }
      },
      // letters touch the page again
      land: function (t, dur) {
        var T = at(t);
        for (var i = 0; i < 90; i++) { var k = 1 - Math.pow(rand(), 0.7) * 0.9, C = T + k * dur; hiss(C, 0.03, 'highpass', 2200 + rand() * 3000, 5000, 0.5, env(C, 0.001, 0.02 + rand() * 0.03, 0.03), pan(rand() * 1.6 - 0.8)); }
        tone(T + dur, 1568, 0.05, 0.004, 1.6); tone(T + dur + 0.09, 2093, 0.045, 0.004, 1.8);
      },
      // the party band: now = show time, so notes can be placed a little ahead of the clock
      band: function (now) {
        var self = this, bus = this.bus; if (!bus) { bus = this.bus = ac.createGain(); bus.gain.value = 0.9; bus.connect(master); }
        function W(t) { return own ? ac.currentTime + Math.max(0, t - now) + 0.03 : (offset || 0) + t; }
        function hz(n) { return 392 * Math.pow(2, n / 12); }                   // semitones above G
        function bend(T, f0, f1, dur, peak, type, out) { var o = tone(T, f0, peak, 0.004, dur, out, type); o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + dur); }
        return {
          step: function (t, i, tune, roots) {
            var T = W(t), s = i % 4, beat = i / 4, bar = Math.floor(beat / 4), full = beat >= 4, k = roots[(bar - 1 + 8) % 8], f, n;
            if (s === 0) { bend(T, 150, 44, 0.20, 0.52, 'sine', bus); hiss(T, 0.02, 'highpass', 3000, 3000, 0.5, env(T, 0.001, 0.10, 0.02), bus); }
            if (s === 0 && Math.floor(beat) % 2) for (n = 0; n < 3; n++) hiss(T + n * 0.011, 0.14, 'bandpass', 1500, 1300, 0.9, env(T + n * 0.011, 0.001, 0.30, n === 2 ? 0.16 : 0.012), bus);
            hiss(T, 0.05, 'highpass', 8200, 8200, 0.6, env(T, 0.001, s === 2 ? 0.17 : 0.06, s === 2 ? 0.13 : 0.03), bus);
            if (s % 2 === 0) { f = hz(k - 36) * (s === 2 ? 2 : 1); var o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = env(T, 0.005, 0.24, 0.20); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1300, T); lp.frequency.exponentialRampToValueAtTime(220, T + 0.18); lp.Q.value = 5; o.connect(lp); lp.connect(g); g.connect(bus); o.start(T); o.stop(T + 0.3); }
            if (s % 2 === 0) [5230, 6170, 7410].forEach(function (f, j) { tone(T + j * 0.004, f, s ? 0.012 : 0.022, 0.002, 0.13, bus); });   // sleigh bells
            if (!full) return;
            if (i % 16 === 3 || i % 16 === 6 || i % 16 === 11 || i % 16 === 14) [0, 4, 7, 10].forEach(function (c) { tone(T, hz(k - 12 + (c === 10 && k !== 7 ? 9 : c)), 0.030, 0.004, 0.11, bus, 'sawtooth'); });
            var at16 = (beat - 4) % 32; tune.forEach(function (q) { if (q[0] === at16) { tone(T, hz(q[1]), 0.19, 0.006, 0.30, bus, 'square'); tone(T, hz(q[1] + 12), 0.15, 0.004, 0.42, bus, 'triangle'); tone(T, hz(q[1] + 24), 0.05, 0.002, 0.5, bus); } });
          },
          stop: function () { bus.gain.cancelScheduledValues(0); bus.gain.setValueAtTime(0.0001, W(now)); },
          psst: function (t) { var T = W(t); hiss(T, 0.09, 'bandpass', 5200, 6000, 1.2, env(T, 0.02, 0.16, 0.07)); hiss(T + 0.15, 0.24, 'bandpass', 6200, 5000, 1.2, env(T + 0.15, 0.03, 0.19, 0.2)); },
          pop: function (t, f) { bend(W(t), f * 0.6, f * 1.5, 0.07, 0.17, 'sine', master); },
          scratch: function (t) { var T = W(t); [[0, 0.10, 500, 3800], [0.10, 0.16, 3800, 420], [0.27, 0.07, 700, 2600]].forEach(function (q) { hiss(T + q[0], q[1], 'bandpass', q[2], q[3], 3.2, env(T + q[0], 0.01, 0.95, q[1])); bend(T + q[0], q[2] * 0.35, q[3] * 0.35, q[1], 0.10, 'sawtooth', master); }); },
          tick: function (t) { var T = W(t); bend(T, 1900, 2500, 0.05, 0.05, 'sine', master); },
          run: function (t, dur) { var T = W(t); for (var i = 0; i < 120; i++) { var k = i / 120, C = T + k * dur * 0.95 + rand() * 0.02; tone(C, 240 + rand() * 420, 0.05 * (1 - k * 0.6), 0.002, 0.035, pan(rand() * 1.6 - 0.8), 'triangle'); hiss(C, 0.03, 'highpass', 2400, 3600, 0.5, env(C, 0.001, 0.05 * (1 - k * 0.5), 0.025)); } bend(T, 260, 1500, 0.34, 0.09, 'triangle', master); },
          slide: function (t) { bend(W(t), 340, 980, 0.30, 0.13, 'triangle', master); },
          ding: function (t) { var T = W(t); tone(T, 1568, 0.10, 0.004, 1.5); tone(T, 3140, 0.03, 0.004, 0.9); }
        };
      },
      fade: function () { if (own) master.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.5); },
      close: function () { if (own) setTimeout(function () { try { ac.close(); } catch (e) {} }, 3000); }
    };
  }

  /* ------------------------------------------------------------------ the show */
  var active = null;

  function play(options) {
    if (!d || !w) return Promise.resolve(false);
    if (active) return active.promise;
    var o = Object.assign({
      text: null,             // null: a New Year greeting in the language below
      lang: null,             // 'ja', 'pt-BR'...; 'visitor': each visitor's own language; null: the language of the page
      font: null,             // CSS font for the message, e.g. '900 $ "My Brand"' ($ = size)
      fonts: null,            // folder with lf-*.woff2 (scripts other than Latin); null: fonts/ next to this file
      root: d.body,
      scanLimit: 12000,       // letters read from the page
      sound: false,
      seed: (Math.random() * 1e9) | 0,
      manual: false,          // true: you call .step(dt) yourself (video capture)
      origin: null,           // {x, y} where the night starts to spread (e.g. a click)
      veil: 0.94,             // how dark the page gets
      show: 'flock',          // 'flock': the letters fly and write the message; 'party': they dance until somebody moves the mouse
      hold: null,             // seconds the message stays (2.6), or seconds of dancing (9)
      credit: true,           // a small "LetterFlock" link in the corner while the message is shown
      audioContext: null,     // render the sound into this (Offline)AudioContext instead of the speakers
      audioOffset: 0,         // ...starting at this time on its clock
      onDone: null
    }, options || {});
    var show = o.show === 'party' ? new Party(o) : new Show(o);
    active = show;
    show.start();
    return show.promise;
  }
  function stop() { if (active) active.skip(); }

  function Show(o) {
    var self = this; if (o.hold === null) o.hold = 2.6;
    this.o = o; this.rand = rng(o.seed);
    this.vw = w.innerWidth; this.vh = w.innerHeight;
    this.dpr = Math.min(o.maxDpr || 2, w.devicePixelRatio || 1);
    this.u = clamp(Math.min(this.vw * 1.25, this.vh) / 900, 0.45, 1.6);
    this.t = 0; this.done = false;
    this.jobs = []; this.tex = { sdf: null, show: 1 };
    this.promise = new Promise(function (res) { self.resolve = res; });
    var lang = this.lang = pickLang(o.lang), split = function (s) { return String(s || '').split('|').map(function (l) { return l.trim(); }).filter(Boolean); };
    this.lines = split(o.text); if (!this.lines.length) this.lines = split(defaultText(null, lang));
    this.script = o.font ? null : scriptOf(this.lines.join(''), lang);
    this.font = messageFont(o.font, this.script);
    this.lines = wrapForScreen(this.lines, this.vw, this.vh, lang);
    this.T = { lift: 0.3, form: 4.5, hold: 7.3 };
    this.T.burst = this.T.hold + o.hold; this.T.home = this.T.burst + 1.75; this.T.end = this.T.home + 3.6;
    this.origin = o.origin || { x: this.vw * 0.5, y: this.vh * 1.02 };
    this.mouse = [0, 0, 0, 0];
  }

  Show.prototype.start = function () {
    var self = this, o = this.o;
    var canHide = !!(w.CSS && CSS.highlights && w.Highlight);
    this.calm = !canHide || !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.listen();
    if (o.sound && !this.calm) { var sr = rng(o.seed + 5); this.sound = Sound(o.audioContext, o.audioOffset, sr); }
    this.cue = 0;
    var ready = loadFont(this.script, o.fonts);
    if (!this.calm) this.stage = this.makeStage();
    if (this.calm || !this.stage.gl) { this.stage = null; this.quiet(); } else this.job(this.prepare());
    if (o.manual) {
      this.controller = { ready: ready.then(function () { self.work(1e9); self.draw(0); return !self.done; }),
        step: function (dt) { self.step(dt); self.draw(dt); return !self.done; }, skip: function () { self.skip(); }, show: this };
      this.promise.controller = this.controller;
    } else { this.fontOk = false; ready.then(function () { self.fontOk = true; }); this.loop(); }
  };

  Show.prototype.makeStage = function () { return new Stage(this.vw, this.vh, this.dpr); };

  // long work is cut into short slices between frames, so the page never stutters
  Show.prototype.job = function (gen) { this.jobs.push(gen); };
  Show.prototype.work = function (ms) {
    var end = performance.now() + ms;
    while (this.jobs.length && !this.done) {
      if (this.jobs[0].next().done) this.jobs.shift();
      if (performance.now() > end) return false;
    }
    return !this.jobs.length;
  };

  Show.prototype.prepare = function* () {
    var self = this, o = this.o, dpr = this.dpr, rand = this.rand, st = this.stage, i, j, q;
    var H = yield* harvestGen(o.root || d.body, o);
    this.shadows = H.shadows;
    var all = H.letters;
    if (all.length < 12) return this.quiet();
    var atlas = yield* atlasGen(all, dpr, 4096);
    all = all.filter(function (L) { return !L.sp.bad; });
    while (!st.compiled() && !o.manual) yield;
    if (!st.init()) return this.quiet();
    this.tex.atlas = st.texture(atlas.canvas, true); this.atlas = atlas;
    yield;
    while (!this.o.manual && !this.fontOk) yield;
    var lay = this.lay = layoutText(this.lines, this.vw, this.vh, this.font); this.box = lay.box;
    // letters of the message, and lines of the page's text for the band around it; small pages lend letters twice
    var want = Math.round(clamp(this.vw * this.vh / 300, 1500, 4600));
    var X = Math.max(lay.box[2] * 1.10 + 30 * this.u, this.vw * 0.36), per = 6.2832 * X * 0.832, fs = 14 * this.u, band = [], lane = 0, ang = 0, lanes = 5, lap = 0;
    for (var pass = 0; pass < 6 && lane < lanes; pass++) {
      for (i = 0; i < all.length && lane < lanes; i = e + 1) {
        // a run is a piece of one line, read from left to right whatever the script
        var La = all[i], e = i, chars = La.len; while (all[e + 1] && all[e + 1].node === La.node && Math.abs(all[e + 1].y - La.y) < 2) chars += all[++e].len;
        if (chars < 4) continue;
        var run = []; for (j = i; j <= e; j++) run.push(j);
        run.sort(function (p, q) { return all[p].x - all[q].x; });
        for (j = 0; j < run.length; j++) {
          La = all[run[j]]; var Pv = j ? all[run[j - 1]] : null, sc = fs / La.st.size;
          ang += Pv ? Math.min(((La.w + Pv.w) / 2) * sc + 1.6 * fs, (La.x + La.w / 2 - Pv.x - Pv.w / 2) * sc) : fs * 1.8 + La.w / 2 * sc;
          if (ang > per - fs * 1.5) { lane++; ang = 0; if (lane >= lanes) break; }
          band.push({ i: run[j], dup: pass > 0, a: -ang / per * 6.2832 + lane * 1.7, lane: lane - (lanes - 1) / 2, s: sc });
        }
        ang += La.w / 2 * sc;
      }
    }
    var inBand = {}; band.forEach(function (b) { if (!b.dup) inBand[b.i] = 1; });
    var free = []; for (i = 0; i < all.length; i++) if (!inBand[i]) free.push(i);
    for (i = free.length - 1; i > 0; i--) { j = rand() * (i + 1) | 0; q = free[i]; free[i] = free[j]; free[j] = q; }
    var pool = all.map(function (_, k) { return k; }), items = [], nT = Math.max(want, 1);
    for (i = pool.length - 1; i > 0; i--) { j = rand() * (i + 1) | 0; q = pool[i]; pool[i] = pool[j]; pool[j] = q; }
    for (i = 0; i < Math.max(nT, free.length); i++) items.push({ i: i < free.length ? free[i] : pool[i % pool.length], dup: i >= free.length, t: i < nT });
    items = items.concat(band);
    // draw order mixes everything
    var n = Math.min(items.length, 16000);
    this.n = n; this.want = nT;
    var A = new Float32Array(n * 20), B = this.tgt = new Float32Array(n * 8);
    this.ranges = [];
    for (i = 0; i < n; i++) {
      var it = items[i], L = all[it.i], s = L.sp, dup = it.dup ? 1 : 0, k = i * 20;
      A[k] = (L.gx - s.ox + s.w / 2) / dpr; A[k + 1] = (L.gy - s.oy + s.h / 2) / dpr; A[k + 2] = s.w / dpr; A[k + 3] = s.h / dpr;
      A[k + 4] = s.x; A[k + 5] = s.y; A[k + 6] = s.x + s.w; A[k + 7] = s.y + s.h;
      var g1 = Math.sqrt(-2 * Math.log(1 - rand() * 0.999)) * Math.cos(rand() * 6.283);
      A[k + 8] = rand(); A[k + 9] = rand(); A[k + 10] = g1; A[k + 11] = rand();
      var c = litColor(L.st.rgb, rand); A[k + 12] = c[0]; A[k + 13] = c[1]; A[k + 14] = c[2]; A[k + 15] = c[3];
      A[k + 16] = dup; A[k + 17] = it.t ? 1 : 0; A[k + 18] = 0; A[k + 19] = rand();
      this.loose(B, i, it);
      if (!dup) { var R = d.createRange(); R.setStart(L.node, L.off); R.setEnd(L.node, L.off + L.len); this.ranges.push(R); }
      if (i % 1500 === 1499) yield;
    }
    this.A = A;
    st.letters(A, n);
    st.gl.bindBuffer(st.gl.ARRAY_BUFFER, st.db); st.gl.bufferSubData(st.gl.ARRAY_BUFFER, 0, B);
    this.live = true;                 // from the next frame the letters on the canvas replace the page's own
    this.job(this.compose());
  };

  // no WebGL, no Highlight API, almost no text, or a reader who asked for less motion: the message simply glows up and fades
  Show.prototype.quiet = function () {
    var self = this, o = this.o, T = this.T, c = d.createElement('canvas'), dpr = this.dpr, vw = this.vw, vh = this.vh;
    if (this.stage) this.stage.free();
    this.stage = { canvas: c, free: function () {} }; this.still = true; this.sound = null; this.ranges = []; this.shadows = null;
    T.hold = 1.1; T.burst = T.home = T.hold + o.hold; T.end = T.home + 1.1;
    this.job((function* () {
      while (!o.manual && !self.fontOk) yield;
      c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
      var x = c.getContext('2d'), lay = layoutText(self.lines, vw, vh, self.font), y = lay.cy - lay.th / 2, i, s;
      x.scale(dpr, dpr);
      var g = x.createRadialGradient(vw / 2, lay.cy, 0, vw / 2, lay.cy, Math.max(vw, vh) * 0.75);
      g.addColorStop(0, '#1a1d44'); g.addColorStop(0.55, '#0b1029'); g.addColorStop(1, '#040714');
      x.globalAlpha = o.veil; x.fillStyle = g; x.fillRect(0, 0, vw, vh); x.globalAlpha = 1;
      for (i = 0; i < 160; i++) { s = self.rand(); x.fillStyle = 'rgba(255,' + (215 + s * 30 | 0) + ',170,' + (0.15 + s * 0.6) + ')'; x.beginPath(); x.arc(self.rand() * vw, self.rand() * vh, 0.4 + s * 1.1, 0, 7); x.fill(); }
      lay.L.forEach(function (l, li) {
        if (li) y += lay.gap * 200 * l.k;
        var bx = (vw - l.w * l.k) / 2 + l.l * l.k, by = y + l.a * l.k, h = (l.a + l.b) * l.k, m = x.createLinearGradient(0, y, 0, y + h);
        [[0, '#fff6d8'], [0.3, '#f6c869'], [0.52, '#a8671f'], [0.6, '#ffe7a6'], [0.8, '#d99a3c'], [1, '#8a4d14']].forEach(function (q) { m.addColorStop(q[0], q[1]); });
        x.font = lay.font.replace('$', (200 * l.k).toFixed(2) + 'px'); pen(x, l);
        x.shadowColor = 'rgba(255,170,70,.55)'; x.shadowBlur = 34 * self.u * dpr; x.fillStyle = m; x.fillText(l.s, bx, by);
        x.shadowBlur = 0; x.lineWidth = 1.2 * self.u; x.strokeStyle = 'rgba(255,240,200,.8)'; x.strokeText(l.s, bx, by);
        y += h;
      });
      self.composed = self.live = true;
    })());
  };

  // page colours turn into metal: grey text becomes gold, coloured text keeps its hue
  function litColor(c, rand) {
    var f = function (v) { return Math.pow(v / 255, 2.2); }, r = f(c.r), g = f(c.g), b = f(c.b);
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0.004 ? (mx - mn) / mx * smooth((mx - mn) * 6) : 0;
    var v = 0.86 + rand() * 0.28, gold = [1.0 * v, (0.70 + rand() * 0.12) * v, (0.32 + rand() * 0.18) * v];
    if (sat < 0.25) return gold.concat(0);
    var m = 1 / mx, p = [r * m, g * m, b * m].map(function (q) { return (0.10 + 0.9 * q) * v * 1.05; }), k = smooth((sat - 0.25) / 0.4) * 0.85;
    return [lerp(gold[0], p[0], k), lerp(gold[1], p[1], k), lerp(gold[2], p[2], k), sat];
  }

  // a place in the band: angle, lane, size
  Show.prototype.loose = function (B, i, it) {
    var k = i * 8, rand = this.rand;
    if (it.lane !== undefined) { B[k] = it.a; B[k + 1] = it.lane; B[k + 2] = it.s; B[k + 3] = it.lane; }
    else { B[k] = rand() * 6.283; B[k + 1] = (rand() - 0.5) * 9; B[k + 2] = 0.55; B[k + 3] = rand() * 4 - 2; }
  };

  Show.prototype.compose = function* () {
    var st = this.stage, rand = this.rand, gl = st.gl;
    var Q = this.L = yield* letteringGen(this.lay, this.vw, this.vh, rand, this.want);
    var field = st.texture(null, false, Q.tw, Q.th);
    yield* st.upload(field, Q.tex, Q.tw, Q.th);
    this.tex.sdf = field; this.tex.rect = Q.rect; this.tex.px = [1 / Q.tw, 1 / Q.th];
    yield;
    var B = this.tgt, A = this.A, i, j, q, k;
    for (i = Q.pts.length - 1; i > 0; i--) { j = rand() * (i + 1) | 0; q = Q.pts[i]; Q.pts[i] = Q.pts[j]; Q.pts[j] = q; }
    for (i = 0; i < this.want && i < this.n; i++) {
      k = i * 8; var P = Q.pts[i];
      if (!P) { A[i * 20 + 17] = 0; continue; }
      B[k] = P.x; B[k + 1] = P.y; B[k + 2] = P.r * 2.55 / Math.max(A[i * 20 + 3] * 0.60, A[i * 20 + 2] * 0.45); B[k + 3] = P.a;
      B[k + 4] = P.o; B[k + 5] = P.g.cx; B[k + 6] = P.g.cy; B[k + 7] = P.g.delay;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, st.db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B);
    gl.bindBuffer(gl.ARRAY_BUFFER, st.sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A);
    this.composed = true;
  };

  Show.prototype.listen = function () {
    var self = this, o = this.o;
    this.block = function (e) {
      if (e.type === 'keydown') {
        if (e.key === 'Escape') { self.skip(); return; }
        if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(e.key)) return;
      }
      if (e.cancelable) e.preventDefault();
    };
    this.onDown = function (e) { if (self.creditEl && e.target === self.creditEl) return; self.skip(); };
    this.onMove = function (e) { self.mx = e.clientX; self.my = e.clientY; self.mk = Math.min(1, (self.mk || 0) + 0.25); };
    this.onEnd = function () { self.finish(true); };
    this.onVis = function () { if (d.hidden) self.finish(true); };
    w.addEventListener('wheel', this.block, { passive: false, capture: true });
    w.addEventListener('touchmove', this.block, { passive: false, capture: true });
    w.addEventListener('keydown', this.block, { capture: true });
    w.addEventListener('pointerdown', this.onDown, { capture: true, passive: true });
    w.addEventListener('pointermove', this.onMove, { capture: true, passive: true });
    w.addEventListener('resize', this.onEnd);
    if (!o.manual) d.addEventListener('visibilitychange', this.onVis);
  };

  // hide the originals without touching the DOM
  Show.prototype.mount = function () {
    var c = this.stage.canvas;
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:' + this.vw + 'px;height:' + this.vh + 'px;pointer-events:none;z-index:2147483647;contain:strict;';
    d.documentElement.appendChild(c);
    if (!this.still) this.hide();
    if (this.o.credit) this.signature();
    this.mounted = true;
  };

  Show.prototype.hide = function () {
    this.style = d.createElement('style');
    this.style.textContent = '::highlight(' + HL + '){color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;}';
    d.head.appendChild(this.style);
    this.adopted = [];
    if (this.shadows && this.shadows.length && w.CSSStyleSheet && 'adoptedStyleSheets' in Document.prototype) {
      try {
        var sheet = this.sheet = new CSSStyleSheet(); sheet.replaceSync(this.style.textContent);
        for (var si = 0; si < this.shadows.length; si++) { var sr = this.shadows[si]; sr.adoptedStyleSheets = sr.adoptedStyleSheets.concat([sheet]); this.adopted.push(sr); }
      } catch (e) {}
    }
    this.hl = new Highlight();
    for (var i = 0; i < this.ranges.length; i++) this.hl.add(this.ranges[i]);
    CSS.highlights.set(HL, this.hl);
  };

  Show.prototype.signature = function () {
      var a = this.creditEl = d.createElement('a');
      a.href = HOME; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '\u2726 LetterFlock by AgentGid';
      a.style.cssText = 'all:initial;position:fixed;right:14px;bottom:12px;z-index:2147483647;cursor:pointer;opacity:0;transition:opacity .5s;' +
        'font:600 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.03em;padding:7px 9px;border-radius:7px;color:rgba(255,226,170,.8);background:rgba(255,255,255,.07);';
      d.documentElement.appendChild(a);
  };

  Show.prototype.loop = function () {
    var self = this, last = 0;
    var f = function (now) {
      if (self.done) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
      if (self.live) { self.pace(dt); self.step(dt); self.draw(dt); }
      if (!self.done) { self.work(5); self.raf = w.requestAnimationFrame(f); }
    };
    this.raf = w.requestAnimationFrame(f);
  };

  // a slow graphics card gets fewer pixels in mid-air, and the full number again for the landing
  Show.prototype.pace = function (dt) {
    var st = this.stage, T = this.T; if (this.still) return;
    if (st.lost()) return this.finish(false);
    this.avg = (this.avg || 0.016) * 0.9 + dt * 0.1;
    if (this.t > T.home + 2.2) { if (st.dpr !== this.dpr) st.scale(this.dpr); }
    else if (this.t > T.lift + 0.6 && this.avg > 0.024 && st.dpr > 0.75) { st.scale(Math.max(0.75, st.dpr * 0.75)); this.avg = 0.012; }
  };

  Show.prototype.skip = function () {
    if (this.done) return;
    if (this.still && this.mounted) { this.T.burst = this.T.home = Math.min(this.T.burst, this.t); this.T.end = this.T.home + 1.1; return; }
    if (!this.mounted) return this.finish(true);
    if (this.t < this.T.home) { this.bang = 1e9; this.T.burst = Math.min(this.T.burst, this.t); this.T.home = this.t + 0.2; this.T.end = this.T.home + 3.6; }
  };

  Show.prototype.step = function (dt) {
    if (this.done) return;
    var T = this.T, t = this.t + dt;
    if (!this.composed && t > T.form) t = T.form;          // slow machine: the flock waits for its lettering
    this.t = t;
    if (this.creditEl) { var on = t > T.hold - 0.6 && t < T.home + 0.6; if (on !== this.creditOn) { this.creditOn = on; this.creditEl.style.opacity = on ? '1' : '0'; } }
    this.mk = (this.mk || 0) * Math.exp(-dt * 1.4);
    if (this.mx !== undefined) { var e = 1 - Math.exp(-dt * 14); this.mouse[0] += (this.mx - this.mouse[0]) * e; this.mouse[1] += (this.my - this.mouse[1]) * e; this.mouse[2] = this.mk; }
    this.cues(t);
    if (t >= T.end) this.finish(true);
  };

  Show.prototype.cues = function (t) {
    var T = this.T, S = this.sound;
    // one bang per character, each scheduled when it is due
    for (var g = this.L && S && t < T.end - 1 ? this.L.groups : [], b = this.bang || 0; b < g.length && t >= T.burst + g[b].delay; b++)
      S.firework(T.burst + g[b].delay, (g[b].cx / this.vw * 2 - 1) * 0.8, !b || g[b].word !== g[b - 1].word ? 0.8 : 0.36);
    this.bang = b;
    var list = [T.lift, T.form + 0.3, T.hold - 0.7, T.burst, T.home + 0.2, 1e9];
    while (t >= list[this.cue]) {
      var c = this.cue++; if (!S) continue;
      if (c === 0) S.wings(T.lift, T.form + 1.6 - T.lift);
      else if (c === 1 && t < T.hold) S.shimmer(list[1], T.hold - list[1]);
      else if (c === 2 && t < T.burst) S.chord(list[2]);
      else if (c === 4) { S.wings(T.home, 2.9); S.land(T.home + 0.2, T.end - T.home - 0.5); }
    }
  };

  Show.prototype.draw = function (dt) {
    if (this.done || !this.live) return;
    var T = this.T, t = this.t, bt = t - T.burst;
    if (this.still) { this.stage.canvas.style.opacity = '0'; if (!this.mounted) this.mount(); this.stage.canvas.style.opacity = String(smooth(t / 1.1) * (1 - smooth(bt / 1.1))); return; }
    this.stage.draw({ V: [this.vw, this.vh], t: t, U: this.u, F: Math.max(this.vw, this.vh) * 1.0, O: [this.origin.x, this.origin.y],
      T1: [T.lift, T.form, T.hold, T.burst], T2: [T.home, T.end, 0, 1], box: this.box, dark: 0, atl: [this.atlas.w, this.atlas.h],
      mouse: this.mouse, sweep: -0.9 + (t - T.form) * 0.62, _tail: bt > 0 ? 0.22 : 0.09, gain: 1 }, dt, this.o.veil, this.tex);
    if (!this.mounted) this.mount();
  };

  Show.prototype.finish = function (ok) {
    if (this.done) return;
    this.done = true; active = null;
    if (this.raf) w.cancelAnimationFrame(this.raf);
    try { if (w.CSS && CSS.highlights) CSS.highlights.delete(HL); } catch (e) {}
    if (this.style) this.style.remove();
    var sheet = this.sheet;
    (this.adopted || []).forEach(function (sr) { try { sr.adoptedStyleSheets = sr.adoptedStyleSheets.filter(function (x) { return x !== sheet; }); } catch (e) {} });
    if (this.stage) { this.stage.canvas.remove(); this.stage.free(); }
    if (this.creditEl) this.creditEl.remove();
    w.removeEventListener('wheel', this.block, { capture: true });
    w.removeEventListener('touchmove', this.block, { capture: true });
    w.removeEventListener('keydown', this.block, { capture: true });
    w.removeEventListener('pointerdown', this.onDown, { capture: true });
    w.removeEventListener('pointermove', this.onMove, { capture: true });
    w.removeEventListener('resize', this.onEnd);
    d.removeEventListener('visibilitychange', this.onVis);
    if (this.sound) this.sound.close();
    if (typeof this.o.onDone === 'function') { try { this.o.onDone(); } catch (e) {} }
    this.resolve(!!ok);
  };

  /* ------------------------------------------------------------------ the office party
     While nobody is looking, the letters of the page grow legs, roll out a dance floor and celebrate.
     The moment the mouse moves they freeze, run back to their places and act natural. */
  var LINES = {
    en: ['Is anyone looking?', 'Nobody. Party!', 'Act natural!', 'Oops!'],
    zh: ['\u6709\u4eba\u5728\u770b\u5417\uff1f', '\u6ca1\u4eba\uff0c\u5f00\u6d3e\u5bf9\uff01', '\u88c5\u4f5c\u6ca1\u4e8b\uff01', '\u54ce\u5440\uff01'],
    'zh-hant': ['\u6709\u4eba\u5728\u770b\u55ce\uff1f', '\u6c92\u4eba\uff0c\u958b\u6d3e\u5c0d\uff01', '\u88dd\u4f5c\u6c92\u4e8b\uff01', '\u54ce\u5440\uff01'],
    es: ['\u00bfAlguien nos mira?', 'Nadie. \u00a1Fiesta!', '\u00a1Disimulen!', '\u00a1Uy!'],
    hi: ['\u0915\u094b\u0908 \u0926\u0947\u0916 \u0930\u0939\u093e \u0939\u0948?', '\u0915\u094b\u0908 \u0928\u0939\u0940\u0902\u0964 \u092a\u093e\u0930\u094d\u091f\u0940!', '\u0928\u0949\u0930\u094d\u092e\u0932 \u0930\u0939\u094b!', '\u0905\u0930\u0947!'],
    ar: ['\u0647\u0644 \u0645\u0646 \u0623\u062d\u062f \u064a\u0646\u0638\u0631\u061f', '\u0644\u0627 \u0623\u062d\u062f. \u0644\u0646\u062d\u062a\u0641\u0644!', '\u062a\u0635\u0631\u0641\u0648\u0627 \u0628\u0634\u0643\u0644 \u0637\u0628\u064a\u0639\u064a!', '\u0639\u0641\u0648\u064b\u0627!'],
    pt: ['Tem algu\u00e9m olhando?', 'Ningu\u00e9m. Festa!', 'Disfar\u00e7a!', 'Opa!'],
    fr: ['Quelqu\u2019un regarde\u00a0?', 'Personne. C\u2019est la f\u00eate\u00a0!', 'Restez naturels\u00a0!', 'Oups\u00a0!'],
    de: ['Schaut jemand?', 'Keiner da. Party!', 'Ganz normal tun!', 'Ups!'],
    ja: ['\u8ab0\u304b\u898b\u3066\u308b\uff1f', '\u8ab0\u3082\u3044\u306a\u3044\u3002\u5bb4\u4f1a\u3060\uff01', '\u666e\u901a\u306b\u3057\u3066\uff01', '\u3042\u3063\uff01'],
    ru: ['\u041d\u0438\u043a\u0442\u043e \u043d\u0435 \u0441\u043c\u043e\u0442\u0440\u0438\u0442?', '\u041d\u0438\u043a\u043e\u0433\u043e. \u0413\u0443\u043b\u044f\u0435\u043c!', '\u0412\u0435\u0434\u0451\u043c \u0441\u0435\u0431\u044f \u0435\u0441\u0442\u0435\u0441\u0442\u0432\u0435\u043d\u043d\u043e!', '\u041e\u0439!'],
    uk: ['\u041d\u0456\u0445\u0442\u043e \u043d\u0435 \u0434\u0438\u0432\u0438\u0442\u044c\u0441\u044f?', '\u041d\u0456\u043a\u043e\u0433\u043e. \u0413\u0443\u043b\u044f\u0454\u043c\u043e!', '\u041f\u043e\u0432\u043e\u0434\u0438\u043c\u043e\u0441\u044f \u043f\u0440\u0438\u0440\u043e\u0434\u043d\u043e!', '\u041e\u0439!']
  };
  var BEAT = 60 / 118, PI = Math.PI, LEG = 0.46;
  var SHOES = ['#ff3b5c', '#ffb703', '#2ec4ff', '#7b5cff', '#19c37d', '#ff7a1a'];
  function back(k) { k = clamp(k, 0, 1) - 1; return 1 + k * k * (2.7 * k + 1.7); }                       // overshoots a little
  function ease(k) { k = clamp(k, 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); }

  function Party(o) {
    if (o.hold === null) o.hold = 9;
    Show.call(this, o);
    this.say = LINES[this.lang];
    this.go = o.manual || o.idle ? 1.9 : 1e9; this.boss = 1e9; this.moveT = -9; this.far = 0; this.look = null;
    this.T.end = 1.9 + 2.3 + o.hold + 5.4;
  }
  Party.prototype = Object.create(Show.prototype);

  // a plain 2D canvas for the letters and a small one under it for the coloured light
  Party.prototype.makeStage = function () {
    var c = d.createElement('canvas'), l = this.lamp = d.createElement('canvas');
    c.width = Math.round(this.vw * this.dpr); c.height = Math.round(this.vh * this.dpr);
    l.width = Math.ceil(this.vw / 5); l.height = Math.ceil(this.vh / 5);
    this.x = c.getContext('2d'); this.lx = l.getContext('2d');
    return { canvas: c, gl: true, free: function () { l.remove(); } };
  };
  Party.prototype.pace = function () {};

  function paperAt(px, py) {
    for (var e = d.elementFromPoint(px, py) || d.body; e; e = e.parentElement) {
      var c = parseColor(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c;
    }
    var dark = /dark/.test(getComputedStyle(d.documentElement).colorScheme) && w.matchMedia('(prefers-color-scheme: dark)').matches;
    return dark ? { r: 18, g: 18, b: 18 } : { r: 255, g: 255, b: 255 };
  }
  function lum(c) { return (c.r * 0.3 + c.g * 0.59 + c.b * 0.11) / 255; }

  Party.prototype.prepare = function* () {
    var self = this, o = this.o, dpr = this.dpr, rand = this.rand, vw = this.vw, vh = this.vh, i, j, q, g;
    var H = yield* harvestGen(o.root || d.body, o);
    this.shadows = H.shadows;
    var all = H.letters; if (all.length < 12) return this.quiet();
    var atlas = yield* atlasGen(all, dpr, 4096); this.atlas = atlas;
    all = all.filter(function (L) { return !L.sp.bad; });
    while (!o.manual && !this.fontOk) yield;
    var shade = (lum(paperAt(vw * 0.5, vh * 0.3)) + lum(paperAt(vw * 0.3, vh * 0.6)) + lum(paperAt(vw * 0.7, vh * 0.8))) / 3;
    this.day = shade > 0.45;
    this.ranges = all.map(function (L) { var R = d.createRange(); R.setStart(L.node, L.off); R.setEnd(L.node, L.off + L.len); return R; });
    yield;

    /* who comes to the party */
    var name = /^[\p{L}\p{N}]/u, wide = vw > vh;
    var can = all.filter(function (L) { return name.test(L.ch) && L.st.size >= 9 && L.y > 0 && L.y + L.h < vh && L.w < L.h * 3; });
    // the biggest word of the page leads the conga line, still in reading order
    var best = [], bs = 0;
    for (i = 0; i < can.length; i = j) {
      for (j = i + 1; j < can.length && can[j].node === can[i].node && can[j].off === can[j - 1].off + can[j - 1].len && Math.abs(can[j].y - can[i].y) < 2; j++);
      var n = j - i, sc = can[i].st.size * (1 + can[i].st.weight / 1400) * (n > 10 ? 0.5 : 1) - can[i].y / vh * 6;
      if (n >= (wide ? 4 : 3) && sc > bs) { bs = sc; best = can.slice(i, j); }
    }
    if (!best.length) best = can.slice().sort(function (a, b) { return b.st.size - a.st.size; }).slice(0, 7);
    var u = this.k = clamp(Math.min(vw * (wide ? 0.78 : 1.5), vh * 1.25) / 1000, 0.5, 1.7), size = 60 * u;
    best = best.slice(0, wide ? 11 : 6).sort(function (a, b) { return a.x - b.x; });
    var rest = can.filter(function (L) { return best.indexOf(L) < 0; }).map(function (L) {
      var p = L.st.rgb, col = Math.max(p.r, p.g, p.b) - Math.min(p.r, p.g, p.b) > 60 ? 3 : 1;
      return { L: L, k: Math.pow(rand(), 1 / (Math.pow(L.st.size / 14, 2) * col * (/^\p{Lu}|\p{Lo}/u.test(L.ch) ? 2.2 : 1))) };
    }).sort(function (a, b) { return b.k - a.k; }).map(function (r) { return r.L; });

    var F0 = this.floor = vh * (wide ? 0.60 : 0.64), rows = wide ? [[0.10, 0.66], [0.33, 0.82], [0.60, 1.0]] : [[0.10, 0.62], [0.34, 0.8], [0.62, 1.0]];
    var guests = this.guests = [], moves = [0, 1, 2, 3, 4, 5, 7, 0, 2, 1, 5, 3];
    function add(L, x, y, s, move) {
      var G = { L: L, x: x, y: y, s: s, move: move, r: rand(), r2: rand(), r3: rand(), i: guests.length };
      G.hat = move === 6 ? '' : G.r2 < 0.42 ? 'cone' : G.r2 < 0.62 ? 'santa' : G.r2 < 0.74 ? 'shades' : '';
      G.shoe = SHOES[rand() * 6 | 0]; G.cone = SHOES[rand() * 6 | 0]; guests.push(G); return G;
    }
    // the banner and the two who hold it
    this.sign = yield* this.banner(size);
    var bx = this.sign.w / 2 + size * 0.42;
    rows.forEach(function (R, ri) {
      var s = size * R[1], step = s * 1.42, cnt = Math.floor((vw + step * 0.4) / step), y = F0 + (vh - F0) * (R[0] + 0.06);
      for (var c = 0; c < cnt && rest.length; c++) {
        var x = vw / 2 + (c - (cnt - 1) / 2) * step + (ri % 2 ? step * 0.25 : 0) + (rand() - 0.5) * step * 0.22;
        if (ri === 1 && Math.abs(x - vw / 2) < size * 1.35) continue;
        if (ri === 0 && Math.abs(Math.abs(x - vw / 2) - bx) < step * 0.62) continue;
        add(rest.shift(), x, y + (rand() - 0.5) * s * 0.16, s, moves[(rand() * moves.length) | 0]);
      }
    });
    var y0 = F0 + (vh - F0) * (rows[0][0] + 0.08);
    if (rest.length > 3) {
      this.hold = [add(rest.shift(), vw / 2 - bx, y0, size * 0.8, 9), add(rest.shift(), vw / 2 + bx, y0, size * 0.8, 9)];
      this.hold[0].side = 1; this.hold[1].side = -1;
      var st = add(rest.shift(), vw / 2, F0 + (vh - F0) * 0.44, size * 1.12, 6); st.star = true;       // the one who spins on its head
    }
    // conga in front
    var gap = size * 0.34, W = 0, cs = size * (wide ? 1.3 : 1.12), line = best.map(function (L) { return add(L, 0, F0 + (vh - F0) * 0.955, cs, 8); });
    for (i = 0; i < guests.length; i++) { this.dress(guests[i]); if (i % 4 === 3) yield; }
    line.forEach(function (G) { G.cx = W + G.W / 2; W += G.W + gap; });
    var over = Math.min(1, vw * 0.9 / W);
    line.forEach(function (G) { G.cx = (G.cx - W / 2) * over; G.x = vw / 2 + G.cx; G.H *= over; G.W *= over; });
    this.vconga = vw * 0.035; this.late = line.length ? line[line.length * 0.6 | 0] : guests[0];
    if (this.late && !this.late.hat) this.late.hat = 'cone';
    line.forEach(function (G) { if (G.hat === 'shades') G.hat = 'cone'; });

    // when each one leaves its place and how long it takes
    guests.forEach(function (G) {
      G.out = 0.35 + G.r * 1.0 + (G.move === 8 ? 0.15 : 0); G.dur = 0.8 + 0.45 * G.r3; G.hop = (90 + 150 * G.r2) * u;
      G.back = G === self.late ? 1.15 : 0.02 + G.r2 * 0.38; G.run = 0.5 + 0.3 * G.r3; G.b = (G.r - 0.5) * 0.10;
      G.peek = false;
    });
    // a few big ones look around first
    var pk = guests.slice().sort(function (a, b) { return b.L.st.size - a.L.st.size || a.r - b.r; }).slice(0, 14);
    for (i = 0; i < pk.length; i++) if (i % 3 === 0) pk[i].peek = true;
    line.forEach(function (G) { G.peek = G === self.late; }); if (this.late) this.late.peek = true;
    guests.sort(function (a, b) { return a.y - b.y; });
    var taken = new Set(guests.map(function (G) { return G.L; }));
    this.crowd = all.filter(function (L) { return !taken.has(L); });
    this.conf = []; for (i = 0; i < 170; i++) this.conf.push([rand(), rand(), rand(), rand(), SHOES[rand() * 6 | 0]]);
    this.watch(all);
    this.composed = this.live = true;
  };

  // pages change while the party goes on: letters that were moved go along, letters that were replaced are dropped
  Party.prototype.watch = function (all) {
    var self = this, map = this.nodes = new Map();
    all.forEach(function (L, i) { var e = map.get(L.node); if (!e) { var r = self.ranges[i].getBoundingClientRect(); map.set(L.node, e = { r: self.ranges[i], x: r.left, y: r.top, L: [], data: L.node.data }); } e.L.push(L); });
    if (this.o.manual) return;
    this.eye = new MutationObserver(function () { self.dirty = true; });
    this.eye.observe(d.body, { childList: true, characterData: true, attributes: true, subtree: true });
  };
  Party.prototype.follow = function () {
    var self = this, gone = 0; this.dirty = false;
    this.nodes.forEach(function (e, node) {
      if (!node.isConnected || node.data !== e.data) { e.L.forEach(function (L) { L.gone = true; }); self.nodes.delete(node); gone++; return; }
      var r = e.r.getBoundingClientRect(), dx = Math.round((r.left - e.x) * self.dpr), dy = Math.round((r.top - e.y) * self.dpr); if (!dx && !dy) return;
      if (!r.width) dx = 1e5;
      e.x = r.left; e.y = r.top; e.L.forEach(function (L) { L.gx += dx; L.gy += dy; L.mx = (L.mx || 0) + dx / self.dpr; L.my = (L.my || 0) + dy / self.dpr; });
    });
    this.guests.forEach(function (G) { var L = G.L; if (L.mx || L.my) { G.hx += L.mx || 0; G.hy += L.my || 0; L.mx = L.my = 0; } });
    if (gone) this.crowd = this.crowd.filter(function (L) { return !L.gone; });
  };

  // the letter at its party size, with a white rim like a sticker
  Party.prototype.dress = function (G) {
    var L = G.L, dpr = this.dpr, m = d.createElement('canvas').getContext('2d'); m.font = L.st.font; pen(m, { rtl: RTL.test(L.disp) });
    var t = m.measureText(L.disp), a = t.actualBoundingBoxAscent, b = t.actualBoundingBoxDescent, l = t.actualBoundingBoxLeft, r = t.actualBoundingBoxRight, h = Math.max(1, a + b), wd = Math.max(1, l + r);
    var k = G.s * clamp(h / (0.72 * L.st.size), 0.78, 1.12) / h; k = Math.min(k, G.s * 1.7 / wd);
    G.H = h * k; G.W = wd * k; G.home = 1 / k;                            // body height and width in px, and the scale at which it is the page's own letter
    G.hx = L.gx / dpr + L.sp.fx / dpr + (r - l) / 2; G.hy = L.gy / dpr + b;
    var rim = G.H * 0.055, p = rim + 2, c = d.createElement('canvas'), c2 = d.createElement('canvas');
    c.width = c2.width = Math.ceil((G.W + 2 * p) * dpr); c.height = c2.height = Math.ceil((G.H + 2 * p) * dpr);
    var bright = lum(L.st.rgb) > 0.6; G.ink = L.st.color.replace(/,[^,]*\)$/, ',1)'); G.rim = bright ? '#17132e' : '#fff';
    [c, c2].forEach(function (cv, n) {
      var x = cv.getContext('2d', { willReadFrequently: n === 1 }); x.scale(dpr, dpr); x.font = deviceFont(L.st.font, k); pen(x, { rtl: RTL.test(L.disp) });
      var ox = p + l * k, oy = p + a * k;
      if (!n) { x.strokeStyle = G.rim; x.lineWidth = rim * 2; x.lineJoin = 'round'; x.strokeText(L.disp, ox, oy); }
      x.fillStyle = G.ink; x.fillText(L.disp, ox, oy);
    });
    G.cv = c; G.pad = p; this.limbs(G, c2);
  };
  // where its face, hands and hips are; c2: the bare letter, dark on glass
  Party.prototype.limbs = function (G, c2) {
    var dpr = this.dpr, D = c2.getContext('2d').getImageData(0, 0, c2.width, c2.height).data, CW = c2.width, P = G.pad * dpr, HH = G.H * dpr;
    function row(f0, f1) {                                               // ink between two heights, 0 = top: centre, left, right
      var sum = 0, sx = 0, lo = 1e9, hi = -1e9;
      for (var y = Math.round(P + f0 * HH); y <= P + f1 * HH; y += 2) for (var x = 0; x < CW; x += 2) if (D[(y * CW + x) * 4 + 3] > 120) { sum++; sx += x; if (x < lo) lo = x; if (x > hi) hi = x; }
      var f = function (v) { return (v - P) / HH - G.W / G.H / 2; };
      return sum ? [f(sx / sum), f(lo), f(hi)] : null;
    }
    var mid = [0, -G.W / G.H / 2, G.W / G.H / 2], e = row(0.18, 0.46) || mid, s = row(0.48, 0.62) || mid, f = row(0.90, 1) || mid, half = Math.max(0.09, (f[2] - f[1]) / 2 * 0.62), fc = (f[1] + f[2]) / 2, top = 0;
    var X = Math.round((e[0] + G.W / G.H / 2) * HH + P); while (top < HH * 0.5 && !(D[(Math.round(P + top) * CW + X) * 4 + 3] > 120)) top += 2;
    G.f = { x: e[0], sl: s[1] + 0.03, sr: s[2] - 0.03, hl: fc - Math.min(half, 0.3), hr: fc + Math.min(half, 0.3), top: top >= HH * 0.5 ? 0 : top / HH };
  };

  // a cloth banner with the greeting
  Party.prototype.banner = function* (size) {
    var ls = this.vw > this.vh ? [this.lines.join(' ')] : this.lines, dpr = this.dpr, c = d.createElement('canvas'), x = c.getContext('2d'), font = this.font;
    x.font = font.replace('$', '100px');
    var rows = ls.map(function (s) { pen(x, { rtl: RTL.test(s) }); var m = x.measureText(s); return { s: s, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, l: m.actualBoundingBoxLeft, a: m.actualBoundingBoxAscent, b: m.actualBoundingBoxDescent }; });
    var maxW = Math.max.apply(null, rows.map(function (r) { return r.w; })), tall = rows.reduce(function (h, r) { return h + r.a + r.b + 22; }, 0);
    var k = Math.min(this.vw * (this.vw > this.vh ? 0.52 : 0.66) / maxW, size * (0.72 + 0.62 * (rows.length - 1)) * 1.2 / tall), px = size * 0.42, py = size * 0.22;
    var W = maxW * k + px * 2, H = tall * k + py * 2; c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr); x.scale(dpr, dpr);
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2324f'); g.addColorStop(1, '#c4173a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#ffd98a'; x.lineWidth = Math.max(1.5, size * 0.035); x.strokeRect(py * 0.5, py * 0.5, W - py, H - py);
    x.fillStyle = '#fff3d6'; x.font = font.replace('$', (100 * k).toFixed(2) + 'px');
    var y = py + 11 * k; rows.forEach(function (r) { pen(x, { rtl: RTL.test(r.s) }); x.fillText(r.s, (W - r.w * k) / 2 + r.l * k, y + r.a * k); y += (r.a + r.b + 22) * k; });
    yield;
    return { c: c, w: W, h: H };
  };

  /* ---- poses: everything is measured in heights of the letter, y goes up */
  var q0 = function () { return { lift: 0, dx: 0, lean: 0, turn: 0, flip: 1, bend: 0.1, sx: 1, sy: 1, lh: [-0.6, 0.3], rh: [0.6, 0.3], lf: [-0.17, 0], rf: [0.17, 0], horn: 0, wheel: 0 }; };
  function dance(G, b, q) {
    var c = Math.cos(b * PI * 2), s = Math.sin(b * PI), p = b - Math.floor(b), two = ((b % 2) + 2) % 2, four = ((b % 4) + 4) % 4, odd = two >= 1, k, a, m = G.move;
    q.bend = 0.42 + 0.42 * c; q.sy = 1 - 0.06 * c; q.sx = 1 + 0.05 * c;
    if (m === 0 || m === 4 || m === 7) {                                 // step, touch, pump the arms
      q.dx = 0.13 * s; q.lean = 0.10 * s; q.lf = [-0.18 - 0.16 * Math.max(0, -s), 0.10 * Math.max(0, -s) * (1 - p)]; q.rf = [0.18 + 0.16 * Math.max(0, s), 0.10 * Math.max(0, s) * (1 - p)];
      q.lh = [-0.55, 0.42 + 0.62 * Math.max(0, s)]; q.rh = [0.55, 0.42 + 0.62 * Math.max(0, -s)];
      if (m === 4 && four > 3) { q.flip = Math.cos(2 * PI * ease(four - 3)); q.lh = [-0.7, 0.7]; q.rh = [0.7, 0.7]; }
      if (m === 7) { q.rh = [G.f.x + 0.30, 0.52]; q.horn = clamp(odd ? 1.3 - p * 1.6 : p * 0.2, 0, 1); }
    } else if (m === 1) {                                                // jump on two
      k = two / 2; a = k > 0.24 && k < 0.80 ? Math.sin((k - 0.24) / 0.56 * PI) : 0;
      q.lift = 0.62 * a; q.bend = a ? 0 : 0.95 * smooth(k < 0.24 ? k / 0.2 : (1 - k) / 0.2) + 0.05; q.sy = 1 + 0.10 * a - 0.12 * (a ? 0 : q.bend); q.sx = 2 - q.sy;
      q.lh = [-0.58, 0.25 + 1.0 * a]; q.rh = [0.58, 0.25 + 1.0 * a]; q.lf = [-0.17 - 0.16 * a, q.lift * 0.92]; q.rf = [0.17 + 0.16 * a, q.lift * 0.92];
    } else if (m === 2) {                                                // the floss
      k = Math.sin(b * PI * 2); q.dx = 0.17 * k; q.lean = -0.08 * k; q.bend = 0.25; q.sy = 1; q.sx = 1;
      q.lh = [-0.66 * k - 0.13, 0.10 + 0.14 * k * k]; q.rh = [-0.66 * k + 0.13, 0.10 + 0.14 * k * k];
    } else if (m === 3) {                                                // Saturday night
      k = back(p / 0.42); if (odd) k = 1 - k;
      q.rh = [lerp(-0.42, 0.68, k), lerp(0.02, 1.32, k)]; q.lh = [-0.44, 0.20]; q.lean = lerp(-0.13, 0.11, k); q.dx = lerp(-0.1, 0.08, k); q.bend = 0.3; q.lf = [-0.30, 0]; q.rf = [0.30, 0];
      if (G.r3 < 0.5) q.flip = -1;
    } else if (m === 5) {                                                // hands in the air
      q.lean = 0.15 * s; q.dx = 0.08 * s; q.lh = [-0.36 + 0.24 * s, 1.24 - 0.1 * Math.abs(s)]; q.rh = [0.36 + 0.24 * s, 1.24 - 0.1 * Math.abs(s)];
    } else if (m === 6) {                                                // spins on its head
      q.turn = PI + 0.10 * Math.sin(b * PI * 0.5); q.flip = Math.cos(b * PI * 1.0); q.bend = 0; q.sx = q.sy = 1;
      q.lh = [-0.52, 0.86]; q.rh = [0.52, 0.86]; q.lf = [-0.44 - 0.1 * c, 0.16 + 0.12 * s]; q.rf = [0.44 + 0.1 * c, 0.16 - 0.12 * s];
    } else if (m === 8) {                                                // conga: step, step, step, kick
      k = Math.floor(four); a = Math.sin(p * PI);
      q.lean = 0.07 + (k === 3 ? -0.14 * a : 0); q.lf = [-0.16 + (odd ? 0 : 0.14 * a), odd ? 0 : 0.14 * a]; q.rf = [0.16 + (odd ? 0.14 * a : 0), odd ? 0.14 * a : 0];
      if (k === 3) q.rf = [0.16 + 0.52 * a, 0.42 * a];
      q.lh = [0.66, 0.60]; q.rh = [0.80, 0.52]; q.bend = 0.3 + 0.3 * c;
    } else if (m === 9) {                                                // holds the banner
      q.dx = 0.05 * s; q.lh = [G.side * 0.42 - 0.02, 0.38]; q.rh = [G.side * 0.42 + 0.02, 0.74];
    }
  }

  function noodle(x, ax, ay, bx, by, len, dir) {
    var X = bx - ax, Y = by - ay, D = Math.sqrt(X * X + Y * Y) || 1, h = Math.sqrt(Math.max(0, len * len - D * D)) * 0.62 * dir;
    x.moveTo(ax, ay); x.quadraticCurveTo((ax + bx) / 2 - Y / D * h, (ay + by) / 2 + X / D * h, bx, by);
  }

  // one guest. S: X, Y ground point; k scale; w how far arms and legs are out; eyes 0..1; look; big; shout; hat 0..1; t
  function drawGuest(x, G, q, S) {
    var H = G.H * S.k, f = G.f, w1 = S.w, lw = 0.075 * H, rim = (G.line || 0.055) * H * w1;
    x.save(); x.translate(S.X, S.Y);
    if (w1 > 0.01) {                                                     // shadow
      x.globalAlpha = 0.22 * w1 * clamp(1 - (S.air || 0) / (2.2 * H) - q.lift * 0.7, 0.15, 1); x.fillStyle = '#120a33'; x.beginPath(); x.ellipse(q.dx * H * 0.5, S.air || 0, (0.42 + 0.2 * G.W / G.H) * H, 0.10 * H, 0, 0, 7); x.fill(); x.globalAlpha = 1;
    }
    if (q.turn) { var mid = -(LEG * w1 + 1) / 2 * H - q.lift * H * (Math.abs(q.turn) > 3 && S.free ? 1 : 0); x.translate(0, mid); x.rotate(q.turn); x.translate(0, -mid); }
    if (q.flip !== 1) x.scale(Math.abs(q.flip) < 0.08 ? 0.08 : q.flip, 1);
    var oy = -(LEG * w1 * (1 - 0.48 * q.bend) + q.lift) * H, ox = q.dx * H * w1, ca = Math.cos(q.lean * w1), sa = Math.sin(q.lean * w1), sx = lerp(1, q.sx, w1), sy = lerp(1, q.sy, w1);
    function B(px, py) { px *= sx * H; py *= -sy * H; return [ox + px * ca - py * sa, oy + px * sa + py * ca]; }
    function ext(a, b) { return [lerp(a[0], b[0], w1), lerp(a[1], b[1], w1)]; }
    x.lineCap = x.lineJoin = 'round';
    if (w1 > 0.02) {
      var hl = B(f.hl, 0.05), hr = B(f.hr, 0.05), lf = ext(hl, [q.lf[0] * H, -(q.lf[1] + 0.04) * H]), rf = ext(hr, [q.rf[0] * H, -(q.rf[1] + 0.04) * H]);
      var sl = B(f.sl, 0.46), sr = B(f.sr, 0.46), lh = ext(sl, B(q.lh[0], q.lh[1])), rh = ext(sr, B(q.rh[0], q.rh[1]));
      var limbs = function () {
        x.beginPath();
        if (!q.wheel) { noodle(x, hl[0], hl[1], lf[0], lf[1], LEG * 1.06 * H * w1, 1); noodle(x, hr[0], hr[1], rf[0], rf[1], LEG * 1.06 * H * w1, -1); }
        noodle(x, sl[0], sl[1], lh[0], lh[1], 0.80 * H * w1, -1); noodle(x, sr[0], sr[1], rh[0], rh[1], 0.80 * H * w1, 1); x.stroke();
      };
      var shoe = function (p, dir) { x.beginPath(); x.ellipse(p[0] + dir * 0.055 * H, p[1], 0.135 * H * w1, 0.075 * H * w1, 0, 0, 7); };
      x.strokeStyle = G.rim; x.lineWidth = lw * w1 + 2 * rim; limbs(); x.lineWidth = 2 * rim;
      if (!q.wheel) { shoe(lf, -1); x.stroke(); shoe(rf, 1); x.stroke(); }
      x.strokeStyle = G.ink; x.lineWidth = lw * w1; limbs();
      x.fillStyle = G.shoe;
      if (!q.wheel) { shoe(lf, -1); x.fill(); shoe(rf, 1); x.fill(); }
      else {                                                             // legs so fast that they are a wheel
        for (var n = 0; n < 7; n++) {
          var an = S.t * 41 + n * 0.9, rr = LEG * 0.62 * H * w1, fx = Math.cos(an) * rr, fy = oy * 0.52 + Math.sin(an) * rr * 0.8;
          x.globalAlpha = 0.85 - n * 0.10; x.strokeStyle = G.ink; x.beginPath(); x.moveTo(ox + (n % 2 ? f.hl : f.hr) * H, oy); x.quadraticCurveTo(fx * 0.2, fy * 0.7, fx, fy); x.lineWidth = lw * 0.8; x.stroke();
          x.beginPath(); x.ellipse(fx + 0.05 * H, fy, 0.13 * H, 0.07 * H, an * 0.2, 0, 7); x.fill();
        }
        x.globalAlpha = 1;
      }
    }
    // body
    x.save(); x.translate(ox, oy); x.rotate(q.lean * w1); x.scale(sx, sy);
    var P = G.pad * S.k, W = G.W * S.k;
    if (S.hatBack) hat(x, G, H, S);
    x.drawImage(G.cv, -W / 2 - P, -H - P, W + 2 * P, H + 2 * P);
    if (S.eyes > 0.02) face_(x, G, H, S);
    if (S.hat > 0.02 && !S.hatBack) hat(x, G, H, S);
    x.restore();
    if (w1 > 0.02) {                                                     // gloves on top
      [lh, rh].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 0.092 * H * w1, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 0.028 * H; x.strokeStyle = '#17132e'; x.stroke(); });
      if (q.horn) {                                                      // party horn that rolls out on the beat
        var hx = ox + (f.x + 0.10) * H, hy = oy - 0.50 * H, len = (0.12 + 0.62 * q.horn) * H;
        x.lineWidth = 0.075 * H; x.strokeStyle = G.cone; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + len, hy - 0.05 * H); x.stroke();
        x.setLineDash([0.05 * H, 0.09 * H]); x.strokeStyle = '#fff'; x.lineCap = 'butt'; x.stroke(); x.setLineDash([]); x.lineCap = 'round';
        x.lineWidth = 0.05 * H; x.strokeStyle = G.cone; x.beginPath(); x.arc(hx + len, hy - 0.05 * H - 0.05 * H, 0.055 * H * (1.4 - q.horn), 1.57, 6.6); x.stroke();
      }
    }
    x.restore();
  }

  // old cartoon eyes: tall ovals with a slice cut out of the pupil
  function face_(x, G, H, S) {
    var f = G.f, r = Math.max(0.118 * H * S.big, S.w < 0.5 ? S.least || 0 : 0), ey = -(0.66 + Math.min(0.06, 0)) * H, open = S.eyes, i;
    for (i = -1; i < 2; i += 2) {
      var ex = f.x * H + i * r * 0.98;
      x.save(); x.translate(ex, ey); x.scale(1, Math.max(0.06, open));
      x.beginPath(); x.ellipse(0, 0, r, r * 1.32, 0, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = Math.max(0.7, 0.026 * H); x.strokeStyle = '#17132e'; x.stroke();
      if (open > 0.25) {
        var px = S.look[0] * r * 0.40, py = S.look[1] * r * 0.52, pr = r * 0.56 / Math.pow(S.big, 1.6);
        x.fillStyle = '#17132e'; x.beginPath(); x.moveTo(px, py); x.ellipse(px, py, pr, pr * 1.45, 0, -0.35, 5.05); x.closePath(); x.fill();
      }
      x.restore();
    }
    if (S.w > 0.3) {
      x.beginPath(); var my = ey + r * 1.32 + 0.075 * H;
      if (S.shout) x.ellipse(f.x * H, my + 0.035 * H, 0.050 * H, 0.068 * H, 0, 0, 7); else { x.arc(f.x * H, my - 0.02 * H, 0.105 * H, 0.05, PI - 0.05); x.closePath(); }
      x.fillStyle = '#8c1030'; x.fill(); x.lineWidth = Math.max(0.6, 0.020 * H); x.strokeStyle = '#fff'; x.stroke();
    }
    if (G.hat === 'shades' && S.hat > 0.02) {                            // deal with it
      var u = r * 0.36, y0 = ey - u * 1.6 - (1 - S.hat) * H * 1.4; x.fillStyle = '#111';
      x.fillRect(f.x * H - u * 6.6, y0, u * 13.2, u * 1.1);
      for (i = -1; i < 2; i += 2) { x.fillStyle = '#111'; x.fillRect(f.x * H + i * u * 3 - u * 2.4, y0 + u, u * 4.8, u * 2.2); x.fillRect(f.x * H + i * u * 3 - u * 1.5, y0 + u * 3.1, u * 3, u); x.fillStyle = '#fff'; x.fillRect(f.x * H + i * u * 3 - u * 1.5, y0 + u * 1.1, u, u); x.fillRect(f.x * H + i * u * 3 - u * 0.5, y0 + u * 2.0, u, u); }
    }
  }
  function hat(x, G, H, S) {
    if (G.hat !== 'cone' && G.hat !== 'santa') return;
    var y = -(1 - G.f.top) * H + 0.05 * H + (S.hatY || 0) * H, X = G.f.x * H, k = 0.40 * H * Math.min(1.15, back(S.hat) + 0.001);
    x.save(); x.translate(X, y); x.rotate(S.hatTilt === undefined ? (G.r - 0.5) * 0.5 : S.hatTilt); x.lineJoin = 'round'; x.lineWidth = 0.05 * H; x.strokeStyle = G.rim;
    if (G.hat === 'cone') {
      x.beginPath(); x.moveTo(-k * 0.42, 0); x.lineTo(0, -k * 1.15); x.lineTo(k * 0.42, 0); x.closePath(); x.stroke(); x.fillStyle = G.cone; x.fill();
      x.save(); x.clip(); x.strokeStyle = '#fff'; x.lineWidth = k * 0.13; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-k, -k * (i * 0.36 - 0.25)); x.lineTo(k, -k * (i * 0.36 + 0.18)); x.stroke(); } x.restore();
      x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(0, -k * 1.17, k * 0.17, 0, 7); x.fill();
    } else {
      x.beginPath(); x.moveTo(-k * 0.5, -k * 0.08); x.quadraticCurveTo(-k * 0.3, -k * 0.95, k * 0.25, -k * 0.95); x.quadraticCurveTo(k * 0.75, -k * 0.9, k * 0.80, -k * 0.35); x.quadraticCurveTo(k * 0.50, -k * 0.62, k * 0.5, -k * 0.08); x.closePath(); x.stroke(); x.fillStyle = '#e8203f'; x.fill();
      x.fillStyle = '#fff'; x.strokeStyle = '#d9d6ea'; x.lineWidth = 0.012 * H;
      x.beginPath(); if (x.roundRect) x.roundRect(-k * 0.58, -k * 0.2, k * 1.16, k * 0.27, k * 0.13); else x.rect(-k * 0.58, -k * 0.2, k * 1.16, k * 0.27); x.fill(); x.stroke(); x.beginPath(); x.arc(k * 0.82, -k * 0.28, k * 0.16, 0, 7); x.fill(); x.stroke();
    }
    x.restore();
  }

  /* ---- where a guest is at time t while the party lasts */
  Party.prototype.at = function (G, t) {
    var t0 = this.go + G.out, a = (t - t0 - 0.3) / G.dur, k = ease(a), x1 = G.x, y1 = G.y;
    if (G.move === 8) x1 += this.vconga * clamp(t - this.go - 1.6, 0, 60) - this.vconga * 4;
    var w1 = back((t - t0) / 0.32), hops = Math.abs(Math.sin(PI * Math.pow(clamp(a, 0, 1), 0.8) * 2)) * (a < 0.54 ? 1 : 0.55);
    return { X: lerp(G.hx, x1, k), Y: lerp(G.hy, y1, k), k: lerp(G.home, 1, k), w: t < t0 ? 0 : Math.min(1.12, w1), air: a > 0 && a < 1 ? hops * G.hop : 0, a: a };
  };

  Party.prototype.step = function (dt) {
    if (this.done) return;
    if (this.still) return Show.prototype.step.call(this, dt);
    var t = this.t = this.t + dt, on = t > this.go + 1.2 && t < this.boss;
    if (this.go > 1e8 && t > 1.9 && (t - this.moveT > 0.9 || t > 9)) this.go = t;                       // they wait until the mouse is still
    if (t < this.go + 1.1) this.far = 0;
    if (this.boss > 1e8 && (this.far > 30 || t > this.go + 2.3 + this.o.hold)) this.caught(t);
    if (this.creditEl && on !== this.creditOn) { this.creditOn = on; this.creditEl.style.opacity = on ? '1' : '0'; }
    if (this.sound) this.play(t);
    this.T.end = this.boss < 1e8 ? this.boss + (this.boss > this.go + 0.8 ? 5.1 : 0.5) : this.go < 1e8 ? this.go + 2.3 + this.o.hold + 5.1 : 1e9;
    if (t >= this.T.end) this.finish(true);
  };
  Party.prototype.caught = function (t) { if (this.boss > 1e8) { this.boss = t; this.look = this.mx === undefined ? null : [this.mx, this.my]; } };
  Party.prototype.skip = function () {
    if (this.done) return;
    if (this.still || !this.mounted) return Show.prototype.skip.call(this);
    if (this.boss < 1e8) { if (this.t > this.boss + 1.2) this.finish(true); } else this.caught(this.t);
  };

  Party.prototype.draw = function () {
    if (this.done || !this.live) return;
    if (this.still) return Show.prototype.draw.call(this, 0);
    if (this.dirty) this.follow();
    var self = this, x = this.x, dpr = this.dpr, vw = this.vw, vh = this.vh, t = this.t, B = this.boss, late = this.late, rt = B + 0.85, tp = Math.min(t, B);
    var bt = (tp - this.go - 0.75) / BEAT, on = ease((tp - this.go - 0.7) / 0.9), off = ease((t - rt - 0.05) / 0.6), i, G, L, s;
    var cv = this.stage.canvas;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    this.lights(bt, on, t > B ? 1 - smooth((t - B) / 0.12) : 1);

    /* the rest of the page nods along */
    var A = this.atlas.canvas, list = this.crowd, amp = on * (t > B ? 1 - smooth((t - rt) / 0.3) : 1), fy = (this.floor + (1 - back(on)) * (vh - this.floor) * 1.15 + off * (vh - this.floor) * 1.1) * dpr;
    for (i = 0; i < list.length; i++) {
      L = list[i]; s = L.sp;
      if (amp > 0.001) {
        var ph = bt - L.gx / dpr / 620 - L.gy / dpr / 1500, up = Math.abs(Math.sin(ph * PI)), sz = L.st.size * dpr;
        if (L.gy - sz * 1.4 > fy) continue;
        var ro = amp * 0.13 * Math.sin(ph * PI), cxx = L.gx + L.w * dpr / 2, cyy = L.gy - sz * 0.35 - amp * up * sz * 0.24, cr = Math.cos(ro), sr = Math.sin(ro);
        x.setTransform(cr, sr, -sr, cr, cxx, cyy); x.drawImage(A, s.x, s.y, s.w, s.h, L.gx - s.ox - cxx, L.gy - s.oy - (L.gy - sz * 0.35), s.w, s.h);
      } else x.drawImage(A, s.x, s.y, s.w, s.h, L.gx - s.ox, L.gy - s.oy, s.w, s.h);
    }
    x.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (on > 0 && off < 1) { this.tiles(x, bt, fy / dpr, t > B); this.ball(x, bt, back(on) * (1 - off * off)); }

    /* guests, the far ones first; those on their way are drawn over the rest */
    var q, S, order = this.guests, over = [];
    for (i = 0; i < order.length; i++) {
      G = order[i]; q = q0(); S = this.state(G, t, tp, bt, q, rt);
      if (!S) { L = G.L; s = L.sp; if (L.gone) continue; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(A, s.x, s.y, s.w, s.h, L.gx - s.ox, L.gy - s.oy, s.w, s.h); x.setTransform(dpr, 0, 0, dpr, 0, 0); continue; }
      if (S.fly) over.push([G, q, S]); else drawGuest(x, G, q, S);
      if (this.hold && G === this.hold[1] && on > 0) this.cloth(x, bt, tp, t, rt);
    }
    if (tp > this.go + 0.75 + BEAT * 4) this.confetti(x, tp - this.go - 0.75 - BEAT * 4, t - rt);
    over.forEach(function (O) { drawGuest(x, O[0], O[1], O[2]); });

    if (t > B && t < rt) for (i = 0; i < order.length; i++) {            // !
      G = order[i]; if (i % 2 && !G.photo || G === late || B < this.go + G.out + 0.3) continue; s = this.at(G, B); var pop = back((t - B - 0.02 - G.r * 0.1) / 0.14), h = G.H * s.k;
      if (pop > 0.05 && G.move !== 6) { x.fillStyle = '#ff2d55'; x.strokeStyle = '#fff'; x.lineWidth = 0.09 * h; x.lineJoin = 'round'; x.font = '900 ' + (G.photo ? 0.40 : 0.62) * h * pop + 'px system-ui,sans-serif'; pen(x, {}); x.strokeText('!', s.X - 0.1 * h, s.Y - s.air - h * 2.0); x.fillText('!', s.X - 0.1 * h, s.Y - s.air - h * 2.0); }
    }
    /* what they say */
    if (late) {
      var hp = { x: late.hx, y: late.hy - late.H * late.home };
      this.bubble(x, this.say[0], hp.x, hp.y, t - 0.55, this.go - 0.12 - t);
      this.bubble(x, this.say[1], hp.x, hp.y, t - this.go, this.go + 0.95 + late.out * 0 - t);
      if (t > B && B > this.go + 0.8) { var pp = this.at(late, B); this.bubble(x, this.say[2], pp.X, pp.Y - pp.air - late.H * 1.7 * pp.k, t - B - 0.18, rt + 0.15 - t); var hm = rt + late.back + 0.24 + late.run; this.bubble(x, this.say[3], hp.x, hp.y, t - hm - 0.42, hm + 1.12 - t); }
    }
    if (!this.mounted) this.mount();
  };

  // everything about one guest at this moment; null: it is simply a letter of the page
  Party.prototype.state = function (G, t, tp, bt, q, rt) {
    var B = this.boss, P = this.at(G, tp), S = { X: P.X, Y: P.Y - P.air, k: P.k, w: P.w, air: P.air, t: t, big: 1, shout: false, look: [0, 0], eyes: 0, hat: ease((tp - this.go - G.out - 0.25) / 0.3) };
    var late = G === this.late, up = P.w > 0.01, arr = P.a, m = smooth((tp - (this.go + G.out + 0.3 + G.dur)) / 0.25);
    if (up && arr >= 1) { dance(G, bt + G.b, q); if (m < 1) { q.bend = lerp(0.9, q.bend, m); q.sy = lerp(0.84, q.sy, m); q.sx = lerp(1.14, q.sx, m); } }
    else if (up && arr > 0) { var fl = Math.sin(t * 22 + G.r * 9); q.bend = 0; q.lh = [-0.55, 0.95 + 0.16 * fl]; q.rh = [0.55, 0.95 - 0.16 * fl]; q.lf = [-0.2, -0.02 + 0.08 * fl]; q.rf = [0.2, -0.02 - 0.08 * fl]; q.lean = 0.12 * fl; S.fly = arr < 0.8; q.sy = 1.06; q.sx = 0.95; }
    else if (up) { q.bend = 0.6 * (1 - clamp(P.w, 0, 1)); S.fly = true; }

    // eyes: they peep, blink, look around, then at the one who came
    var open = G.peek ? smooth((t - 0.15 - G.r * 0.5) / 0.12) : smooth((t - this.go + 0.1 - G.out * 0.7) / 0.12);
    if (S.w < 0.5 && t < B) S.least = 4.6 * this.k * (G === this.late ? 1.3 : 1);
    if (G.peek && t < this.go) {
      if (this.mx !== undefined && t - this.moveT < 0.6) S.look = this.toward(S.X, S.Y, [this.mx, this.my]);
      else { var lk = Math.sin((t + G.r) * 3.1); S.look = [clamp(lk * 2.5, -1, 1), 0]; }
    } else if (t < B) S.look = [clamp(Math.sin(t * 0.9 + G.r * 9) * 2, -1, 1) * 0.8, -0.2];
    var bl = (t * 0.45 + G.r * 3) % 1; if (bl < 0.05 && t < B) open *= Math.abs(bl - 0.025) / 0.025;
    S.eyes = open;
    if (t <= B) return !up && open < 0.02 ? null : S;

    /* caught */
    if (!up) { if (!G.peek) return null; S.eyes = open * (1 - smooth((t - B) / 0.15)); return S.eyes > 0.02 ? S : null; }
    var tb = t - B, st = rt + G.back, r = (t - st - 0.24) / G.run, j = Math.exp(-tb * 9) * Math.sin(tb * 38) * 0.05;
    S.eyes = 1; S.big = 1 + 0.42 * back(tb / 0.14); S.shout = true; S.look = this.toward(S.X, S.Y - G.H, this.look);
    q.lift += 0.10 * Math.max(0, Math.sin(clamp(tb / 0.2, 0, 1) * PI)); q.sy *= 1 + j; q.sx *= 1 - j;
    if (q.horn) q.horn = Math.min(q.horn, Math.max(0.05, 1 - tb * 3));
    if (t < st) return S;

    /* run! */
    var dir = G.hx >= S.X ? 1 : -1, k = r <= 0 ? 0 : ease(clamp(r, 0, 1) * 0.5 + 0.0) * 2, R = q0(), late1 = late ? 1 : 0;
    k = clamp(r, 0, 1); k = k * k * (2.2 - 1.2 * k);
    var X0 = S.X - dir * 0.16 * G.H * smooth((t - st) / 0.2) * (1 - k), hop = Math.sin(PI * clamp(k, 0, 1)) * 60 * this.k;
    Object.assign(q, R); S.shout = true; S.big = lerp(S.big, 1, k); S.fly = true; S.look = [dir * 0 + 1, -0.3];
    S.X = lerp(X0, G.hx, k); S.Y = lerp(S.Y + S.air, G.hy, k) - hop - S.air * (1 - k); S.air = 0; S.k = lerp(S.k, G.home, k); S.w = 1; S.free = true;
    q.flip = dir; q.wheel = r < 1 ? 1 : 0; q.lean = 0.10 + 0.24 * smooth((t - st) / 0.24); q.bend = 0.15; var fl2 = Math.sin(t * 30 + G.r * 5);
    q.lh = [-0.75, 0.62 + 0.2 * fl2]; q.rh = [-0.62, 0.80 - 0.2 * fl2];
    if (r >= 1) {
      var h = (r - 1) * G.run, turnBack = late1 ? 1.05 : 0;
      q.wheel = 0; q.flip = 1; q.lean = 0; q.lh = [-0.5, 0.3]; q.rh = [0.5, 0.3]; q.bend = 0.4; S.shout = false; S.look = [0, 0]; S.big = 1;
      q.sy = 1 - 0.22 * Math.exp(-h * 9) * Math.cos(h * 24); q.sx = 2 - q.sy; S.X = G.hx; S.Y = G.hy; S.k = G.home;
      if (late1) {                                                       // the last one is home upside down, notices, flips over, and its hat has to go
        S.w = 1 - smooth((h - 0.02) / 0.16); q.turn = PI * (1 - back((h - turnBack) / 0.34)); q.lift = 0.55 * Math.sin(PI * clamp((h - turnBack) / 0.34, 0, 1));
        S.look = h < 0.35 ? [0, 0] : h < 0.62 ? [-1, 0] : h < 0.88 ? [1, 0] : [0, 0.4]; S.big = h > 0.85 && h < turnBack + 0.2 ? 1.3 : 1.05; q.flip = 1;
        if (h > turnBack + 0.9) { var pull = smooth((h - turnBack - 1.0) / 0.3); S.hatY = pull * 1.25; S.hatBack = pull > 0; S.hatTilt = (G.r - 0.5) * 0.5 + pull * 0.5; S.look = [0, -1]; if (pull >= 1) S.hat = 0; S.hand = pull; }
        var end = turnBack + 1.62; S.eyes = 1 - smooth((h - end) / 0.10); if (h > end + 0.1) return null;
        if (h > turnBack + 1.4) S.look = [0, 0];
      } else { S.w = 1 - smooth((h - 0.06) / 0.2); S.hat *= 1 - smooth((h - 0.04) / 0.16); S.eyes = 1 - smooth((h - 0.30) / 0.1); if (h > 0.42) return null; }
    } else if (!late1) S.hat *= 1;
    return S;
  };
  Party.prototype.toward = function (X, Y, p) { if (!p) return [0, 0]; var a = p[0] - X, b = p[1] - Y, l = Math.sqrt(a * a + b * b) || 1, k = Math.min(1, l / 60); return [a / l * k, b / l * k]; };

  Party.prototype.lights = function (bt, on, dim) {
    var x = this.lx, W = this.lamp.width, H = this.lamp.height, i, g, day = this.day, b = Math.floor(Math.max(0, bt)), hit = Math.exp(-(bt - Math.floor(bt)) * 3);
    this.lamp.style.opacity = String(on * dim); if (on * dim < 0.004) return;
    x.globalCompositeOperation = 'source-over'; x.fillStyle = day ? 'rgb(206,198,240)' : 'rgb(14,8,40)'; x.fillRect(0, 0, W, H);
    var hues = day ? ['255,150,205', '140,215,255', '255,226,130', '190,165,255', '150,240,200'] : ['190,20,110', '10,90,190', '180,110,0', '90,40,220', '0,130,90'];
    for (i = 0; i < 5; i++) {
      var X = (0.5 + 0.46 * Math.sin(bt * 0.42 + i * 1.9)) * W, Y = (0.36 + 0.30 * Math.cos(bt * 0.33 + i * 2.6)) * H, R = W * (0.20 + 0.03 * hit);
      g = x.createRadialGradient(X, Y, 0, X, Y, R); var c = hues[(i + (b >> 1)) % 5]; g.addColorStop(0, 'rgba(' + c + ',1)'); g.addColorStop(0.62, 'rgba(' + c + ',.85)'); g.addColorStop(1, 'rgba(' + c + ',0)');
      x.fillStyle = g; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill();
    }
    // spots of the mirror ball
    x.fillStyle = day ? 'rgba(255,255,255,.95)' : 'rgba(210,200,255,.42)';
    for (var r = 0; r < 6; r++) for (i = 0; i < 13; i++) {
      var a = (i / 13 + bt * 0.018 + r * 0.037) % 1 * 2 - 1, la = (r + 0.6) / 6, px = Math.tan(a * 1.15) * 0.42 * (0.5 + la) + 0.5, py = 0.10 + la * 0.62 + 0.10 * a * a;
      if (px < -0.05 || px > 1.05) continue; var z = 1 + Math.abs(a) * 1.8;
      x.save(); x.translate(px * W, py * H); x.rotate(a * 0.7); x.fillRect(-1.1 * z, -0.8, 2.2 * z, 1.5 + la * 0.6); x.restore();
    }
  };

  // floor of light tiles
  Party.prototype.tiles = function (x, bt, top, stopped) {
    var vw = this.vw, h = this.vh - this.floor, n = vw > this.vh ? 13 : 8, m = 6, r, c, day = this.day, b = Math.floor(Math.max(0, bt)), hit = Math.exp(-(bt - Math.floor(bt)) * 2.6);
    var hue = [338, 46, 196, 258, 152];
    function Y(k) { return top + h * Math.pow(k, 1.45); }
    function X(i, k) { var s = 1.12 + 0.85 * Math.pow(k, 1.45); return vw / 2 + (i / n - 0.5) * vw * s; }
    x.fillStyle = '#241a4d'; x.fillRect(0, top, vw, h * 2.2);
    for (r = 0; r < m; r++) for (c = 0; c < n; c++) {
      var k0 = (r + 0.03) / m, k1 = (r + 0.97) / m, d0 = Math.abs(c - (n - 1) / 2) + Math.abs(r - 2.5) * 1.2;
      var mode = (b >> 3) % 3, lit = mode === 0 ? (r + c + b) % 2 : mode === 1 ? (Math.floor(d0) + 8 * m - b % 8) % 3 === 0 : (c + (b % n)) % 3 === 0;
      var H = hue[(mode === 0 ? (c * 2 + r + (b >> 1)) : (Math.floor(d0) + (b >> 1))) % 5], v = day ? 62 + 14 * hit : 42 + 16 * hit;
      x.fillStyle = stopped ? (lit ? '#8d86ad' : '#5e577f') : lit ? 'hsl(' + H + ',96%,' + v + '%)' : 'hsl(' + (252 + (r * 3 + c * 5) % 4 * 6) + ',44%,' + (day ? 34 : 17) + '%)';
      x.beginPath(); x.moveTo(X(c + 0.035, k0), Y(k0)); x.lineTo(X(c + 0.965, k0), Y(k0)); x.lineTo(X(c + 0.965, k1), Y(k1)); x.lineTo(X(c + 0.035, k1), Y(k1)); x.closePath(); x.fill();
      if (lit && !stopped) { x.globalAlpha = 0.28 + 0.3 * hit; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X(c + 0.16, lerp(k0, k1, 0.16)), Y(lerp(k0, k1, 0.16))); x.lineTo(X(c + 0.84, lerp(k0, k1, 0.16)), Y(lerp(k0, k1, 0.16))); x.lineTo(X(c + 0.84, lerp(k0, k1, 0.55)), Y(lerp(k0, k1, 0.55))); x.lineTo(X(c + 0.16, lerp(k0, k1, 0.55)), Y(lerp(k0, k1, 0.55))); x.closePath(); x.fill(); x.globalAlpha = 1; }
    }
    x.fillStyle = stopped ? '#aaa3c9' : '#fff'; x.fillRect(0, top - 3, vw, 3); if (!stopped) { x.fillStyle = 'hsl(' + hue[(b >> 1) % 5] + ',96%,62%)'; x.fillRect(0, top - 7, vw, 4); }
  };

  Party.prototype.ball = function (x, bt, k) {
    var R = Math.min(this.vh * 0.085, this.vw * 0.12), X = this.vw / 2, Y = lerp(-R * 1.4, R * 1.55, k), rows = 9, i, j, a = bt * 0.35;
    x.strokeStyle = '#3a3358'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, Y - R); x.stroke();
    x.fillStyle = '#4a4370'; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.fillRect(X - R * 0.16, Y - R * 1.12, R * 0.32, R * 0.18);
    for (j = 0; j < rows; j++) {
      var l0 = -PI / 2 + PI * (j + 0.06) / rows, l1 = -PI / 2 + PI * (j + 0.94) / rows, cols = Math.max(5, Math.round(18 * Math.cos((l0 + l1) / 2)));
      for (i = 0; i < cols; i++) {
        var g0 = (i / cols * 2 * PI + a) % (2 * PI), g1 = g0 + 2 * PI / cols * 0.88, m = (g0 + g1) / 2; if (Math.cos(m) < 0.02) continue;
        var s = function (g) { return Math.sin(g); }, c0 = Math.cos(l0), c1 = Math.cos(l1), sh = Math.sin(m * 3 + j * 2.1 + bt * 1.7) * 0.5 + 0.5, lt = 30 + 38 * Math.pow(Math.cos(m), 0.7) * (0.55 + 0.45 * Math.sin(-(l0 + l1) / 2 + 0.7)) + (sh > 0.86 ? 32 : 0);
        x.fillStyle = 'hsl(' + (240 + 60 * Math.sin(m * 2 + j + bt * 0.6)) + ',' + (sh > 0.86 ? 40 : 46) + '%,' + Math.min(98, lt + 12) + '%)';
        x.beginPath(); x.moveTo(X + R * s(g0) * c0, Y + R * Math.sin(l0)); x.lineTo(X + R * s(g1) * c0, Y + R * Math.sin(l0)); x.lineTo(X + R * s(g1) * c1, Y + R * Math.sin(l1)); x.lineTo(X + R * s(g0) * c1, Y + R * Math.sin(l1)); x.fill();
      }
    }
    var tw = Math.pow(Math.abs(Math.sin(bt * PI * 0.5)), 8), gx = X - R * 0.38, gy = Y - R * 0.42, gl = R * (0.5 + 0.6 * tw);
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.moveTo(gx, gy - gl); x.quadraticCurveTo(gx, gy, gx + gl, gy); x.quadraticCurveTo(gx, gy, gx, gy + gl); x.quadraticCurveTo(gx, gy, gx - gl, gy); x.quadraticCurveTo(gx, gy, gx, gy - gl); x.fill();
  };

  Party.prototype.cloth = function (x, bt, tp, t, rt) {
    var a = this.at(this.hold[0], tp), b = this.at(this.hold[1], tp), k = back((Math.min(a.a, b.a) - 0.9) * 2.2); if (k <= 0) return;
    var C = this.sign, H = this.hold[0].H, n = 36, i, bob = Math.abs(Math.sin(bt * PI)) * H * 0.10, fall = Math.max(0, t - rt - 0.05), y = this.hold[0].y - H * 1.98 - C.h * k - bob, lx = this.hold[0].x + H * 0.42, rx = this.hold[1].x - H * 0.42;
    var fl = 900 * this.k * fall * fall, fr = 900 * this.k * Math.pow(Math.max(0, fall - 0.12), 2); if (fl > this.vh) return;
    x.lineCap = 'round'; [[lx, fl, -1], [rx, fr, 1]].forEach(function (p) {
      x.strokeStyle = '#fff'; x.lineWidth = H * 0.13; x.beginPath(); x.moveTo(p[0], y + p[1] - H * 0.12); x.lineTo(p[0], y + p[1] + C.h * k + H * 1.75); x.stroke();
      x.strokeStyle = '#b07a3a'; x.lineWidth = H * 0.075; x.stroke(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(p[0], y + p[1] - H * 0.12, H * 0.09, 0, 7); x.fill();
    });
    var W = rx - lx, cw = C.c.width / n;
    for (i = 0; i < n; i++) {
      var u = (i + 0.5) / n, edge = Math.sin(u * PI), wv = Math.sin(u * 9 - bt * 2.2) * H * 0.085 * edge + edge * H * 0.10, sl = Math.cos(u * 9 - bt * 2.2) * edge;
      x.drawImage(C.c, i * cw, 0, Math.min(cw + 1, C.c.width - i * cw), C.c.height, lx + W * i / n, y + wv + lerp(fl, fr, u), W / n + 0.6, C.h * k);
      x.fillStyle = sl > 0 ? 'rgba(60,0,30,' + 0.20 * sl + ')' : 'rgba(255,255,255,' + -0.16 * sl + ')'; x.fillRect(lx + W * i / n, y + wv + lerp(fl, fr, u), W / n + 0.6, C.h * k);
    }
  };

  // two cannons in the corners; when everyone freezes, the paper freezes in the air as well
  Party.prototype.confetti = function (x, t, after) {
    var vw = this.vw, vh = this.vh, u = this.k, per = BEAT * 16, T = t % per, i, fade = 1 - smooth(after / 0.8), drop = Math.max(0, after);
    if (fade <= 0) return;
    for (i = 0; i < this.conf.length; i++) {
      var c = this.conf[i], side = i % 2 ? 1 : -1, a = T - c[2] * 0.25; if (a < 0) continue;
      var sp = (520 + 900 * c[0]) * u, an = 0.55 + 0.75 * c[1], dr = (1 - Math.exp(-1.9 * a)) / 1.9;
      var px = (side < 0 ? -10 : vw + 10) - side * Math.cos(an) * sp * dr * (vw > vh ? 1.5 : 0.8) + Math.sin(a * 3 + c[3] * 9) * 16 * u, py = vh * 0.62 - Math.sin(an) * sp * dr * 1.5 + 150 * u * a * a * 0.55 + 700 * drop * drop;
      if (py > vh + 20) continue;
      x.save(); x.globalAlpha = fade * (1 - smooth((T - per + 1) / 1)); x.translate(px, py); x.rotate(a * (4 + 5 * c[3]) * side); x.scale(1, Math.cos(a * (7 + 6 * c[2]))); x.fillStyle = c[4]; x.fillRect(-5 * u, -3 * u, 10 * u, 6 * u); x.restore();
    }
  };

  Party.prototype.bubble = function (x, s, X, Y, t, left) {
    if (t < 0 || left < 0) return;
    var k = back(t / 0.18) * smooth(left / 0.1), f = Math.round(20 * Math.max(0.8, this.k)); if (k < 0.02) return;
    x.save(); x.font = '700 ' + f + 'px system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.direction = RTL.test(s) ? 'rtl' : 'ltr';
    var W = x.measureText(s).width + f * 1.5, H = f * 2.1, below = Y < H * 1.7, cx = clamp(X, W / 2 + 10, this.vw - W / 2 - 10), cy = below ? Y + H * 1.75 : Y - H * 1.05;
    x.translate(X, Y); x.scale(k, k); x.translate(cx - X, cy - Y); var tx = X - cx, dn = below ? -1 : 1, r = H * 0.46;
    x.beginPath(); if (x.roundRect) x.roundRect(-W / 2, -H / 2, W, H, r); else x.rect(-W / 2, -H / 2, W, H);
    x.moveTo(clamp(tx, -W / 2 + r, W / 2 - r) - f * 0.36, dn * (H / 2 - 1)); x.lineTo(clamp(tx, -W / 2 + r * 0.6, W / 2 - r * 0.6) + f * 0.1, dn * (H / 2 + f * 0.62)); x.lineTo(clamp(tx, -W / 2 + r, W / 2 - r) + f * 0.36, dn * (H / 2 - 1));
    x.lineJoin = 'round'; x.strokeStyle = '#17132e'; x.lineWidth = Math.max(4, f * 0.26); x.stroke(); x.fillStyle = '#fff'; x.fill(); x.fillStyle = '#17132e'; x.fillText(s, 0, f * 0.36); x.restore();
  };

  Party.prototype.mount = function () {
    Show.prototype.mount.call(this);
    if (this.still) return;
    if (this.creditEl) { this.creditEl.style.background = 'rgba(23,19,46,.86)'; this.creditEl.style.color = '#ffe2aa'; }
    this.lamp.setAttribute('aria-hidden', 'true');
    this.lamp.style.cssText = this.stage.canvas.style.cssText + 'opacity:0;mix-blend-mode:' + (this.day ? 'multiply' : 'screen') + ';';
    d.documentElement.insertBefore(this.lamp, this.stage.canvas);
  };

  Party.prototype.listen = function () {
    Show.prototype.listen.call(this);
    var self = this;
    w.removeEventListener('pointermove', this.onMove, { capture: true });
    this.onMove = function (e) {
      if (self.mx !== undefined) { var l = Math.abs(e.clientX - self.mx) + Math.abs(e.clientY - self.my); if (l > 2) { self.moveT = self.t; self.far += l; } }
      self.mx = e.clientX; self.my = e.clientY;
    };
    w.addEventListener('pointermove', this.onMove, { capture: true, passive: true });
    this.onKey = function () { self.skip(); };
    w.addEventListener('wheel', this.onKey, { capture: true, passive: true }); w.addEventListener('keydown', this.onKey, { capture: true });
  };
  Party.prototype.finish = function (ok) {
    if (this.done) return;
    w.removeEventListener('wheel', this.onKey, { capture: true }); w.removeEventListener('keydown', this.onKey, { capture: true });
    if (this.eye) this.eye.disconnect();
    Show.prototype.finish.call(this, ok);
  };

  /* ---- a small disco band plays Jingle Bells (J. L. Pierpont, 1857) */
  var TUNE = [[0, 4], [1, 4], [2, 4], [4, 4], [5, 4], [6, 4], [8, 4], [9, 7], [10, 0], [11.5, 2], [12, 4], [16, 5], [17, 5], [18, 5], [19.5, 5], [20, 5], [21, 4], [22, 4], [23, 4], [23.5, 4], [24, 7], [25, 7], [26, 5], [27, 2], [28, 0]];
  var ROOTS = [0, 0, 0, 0, 5, 0, 7, 0];
  Party.prototype.play = function (t) {
    var S = this.sound.band(t), go = this.go, B = this.boss, self = this;
    function once(k, when, fn) { if (t >= when && !(self.did || (self.did = {}))[k]) { self.did[k] = 1; fn(when); } }
    once('psst', 0.55, function (T) { S.psst(T); });
    once('go', go, function (T) { S.pop(T, 520); S.pop(T + 0.09, 780); });
    if (go < 1e8 && t < B) {
      this.gi = this.gi || 0;
      this.guests.forEach(function (G) { if (!G.pop && t > go + G.out) { G.pop = 1; if (G.i % 3 === 0) S.pop(t, 300 + 500 * G.r); } });
      for (var b0 = go + 0.75; b0 + this.gi * BEAT / 4 < t + 0.12; this.gi++) S.step(b0 + this.gi * BEAT / 4, this.gi, TUNE, ROOTS);
    }
    once('boss', B, function (T) { S.stop(); S.scratch(T + 0.01); S.tick(T + 0.55); });
    once('run', B + 0.85, function (T) { S.run(T, 1.5); });
    if (B > go + 1 && this.late) { var h = B + 0.85 + this.late.back + 0.24 + this.late.run; once('late', h, function (T) { S.pop(T, 240); }); once('flip', h + 1.05, function (T) { S.slide(T); }); once('hat', h + 2.05, function (T) { S.pop(T + 0.22, 900); }); once('fin', h + 2.55, function (T) { S.ding(T); }); }
  };

  /* ------------------------------------------------------------------ profile party: a screenshot becomes guests
     Everything happens in the browser. The picture is never sent anywhere. */

  // cv: canvas with the screenshot, already cropped to the size of the film. avatar: {x, y, r} if the visitor placed it by hand
  function cutProfile(cv, avatar) {
    var W = cv.width, H = cv.height, x = cv.getContext('2d', { willReadFrequently: true }), I = x.getImageData(0, 0, W, H), D = I.data, N = W * H, U = H > W ? W : W * 0.5, i, j, k, a, b;            // U: how wide a phone would be in this picture

    /* paper: the most common colour */
    var hist = new Map(), best = 0, key = 0;
    for (i = 0; i < N; i += 7) { k = (D[i * 4] >> 2) << 12 | (D[i * 4 + 1] >> 2) << 6 | D[i * 4 + 2] >> 2; a = (hist.get(k) || 0) + 1; hist.set(k, a); if (a > best) { best = a; key = k; } }
    var sr = 0, sg = 0, sb = 0, n = 0;
    for (i = 0; i < N; i += 7) if (((D[i * 4] >> 2) << 12 | (D[i * 4 + 1] >> 2) << 6 | D[i * 4 + 2] >> 2) === key) { sr += D[i * 4]; sg += D[i * 4 + 1]; sb += D[i * 4 + 2]; n++; }
    var paper = { r: Math.round(sr / n), g: Math.round(sg / n), b: Math.round(sb / n) }, dark = lum(paper) < 0.45;
    function off(p, c) { return Math.max(Math.abs(D[p] - c.r), Math.abs(D[p + 1] - c.g), Math.abs(D[p + 2] - c.b)); }

    /* pieces of ink that hang together */
    var mask = new Uint8Array(N), lab = new Int32Array(N), par = [0], run = 0;
    function find(q) { while (par[q] !== q) { par[q] = par[par[q]]; q = par[q]; } return q; }
    function pieces(X0, Y0, X1, Y1, bg, thr) {
      var x, y, i, k, b, l, c4, first = run + 1, comp = new Map(), C;
      for (y = Y0; y <= Y1; y++) for (x = X0, i = y * W + x; x <= X1; x++, i++) { mask[i] = off(i * 4, bg) > thr ? 1 : 0; lab[i] = 0; }
      for (y = Y0; y <= Y1; y++) for (x = X0, i = y * W + x; x <= X1; x++, i++) {
        if (!mask[i]) continue;
        l = 0; c4 = [x > X0 ? lab[i - 1] : 0, y > Y0 && x > X0 ? lab[i - W - 1] : 0, y > Y0 ? lab[i - W] : 0, y > Y0 && x < X1 ? lab[i - W + 1] : 0];
        for (k = 0; k < 4; k++) if (c4[k] >= first) { b = find(c4[k]); if (!l) l = b; else if (b !== l) { if (b < l) { par[l] = b; l = b; } else par[b] = l; } }
        if (!l) { l = ++run; par[l] = l; }
        lab[i] = l;
      }
      for (y = Y0; y <= Y1; y++) for (x = X0, i = y * W + x; x <= X1; x++, i++) if (lab[i]) {
        l = lab[i] = find(lab[i]); C = comp.get(l); if (!C) comp.set(l, C = { id: l, x0: x, y0: y, x1: x, y1: y, n: 0, bg: bg });
        if (x < C.x0) C.x0 = x; if (x > C.x1) C.x1 = x; C.y1 = y; C.n++;
      }
      return Array.from(comp.values()).map(function (q) { q.w = q.x1 - q.x0 + 1; q.h = q.y1 - q.y0 + 1; q.cx = (q.x0 + q.x1) / 2; q.cy = (q.y0 + q.y1) / 2; return q; });
    }
    var all = pieces(0, 0, W - 1, H - 1, paper, 24);

    /* the grid of photos */
    var tiles = grid(), full = tiles.length > 0, top = tiles.length ? Math.min.apply(null, tiles.map(function (t) { return t.y; })) : H;
    function grid() {
      var cov = new Float32Array(H), y, j, s, runs = [], from = -1, last = -1;
      for (y = 0; y < H; y++) { s = 0; for (j = 0; j < W; j += 2) s += mask[y * W + j]; cov[y] = s * 2 / W; }
      for (y = 0; y <= H; y++) {
        if (y < H && cov[y] > 0.42) { if (from < 0) from = y; last = y; }
        else if (from >= 0 && (y === H || y - last > W * 0.02)) { if (last - from > W * 0.18) runs.push([from, last]); from = -1; }
      }
      var out = [];
      runs.forEach(function (R) {
        [3, 4, 2].some(function (cols) {
          var cut = [0];
          for (var c = 1; c < cols; c++) {
            var bx = -1, bs = 1, mid = W * c / cols;
            for (var X = Math.round(mid - W * 0.012); X <= mid + W * 0.012; X++) { for (s = 0, y = R[0]; y <= R[1]; y++) s += mask[y * W + X]; s /= R[1] - R[0] + 1; if (s < bs) { bs = s; bx = X; } }
            if (bs > 0.10) return false;
            cut.push(bx);
          }
          cut.push(W);
          var rows = [], f = -1;
          for (y = R[0]; y <= R[1] + 1; y++) { var ink = y <= R[1] && cov[y] > 0.12; if (ink && f < 0) f = y; if (!ink && f >= 0) { if (y - f > W * 0.05) rows.push([f, y - 1]); f = -1; } }
          var tall = Math.max.apply(null, rows.map(function (r) { return r[1] - r[0] + 1; }));
          if (tall < W / cols * 0.7 && rows.length < 2 || tall > W / cols * 2.2) return false;
          rows.forEach(function (r) {
            if (r[1] - r[0] + 1 < tall * 0.2) return;
            for (c = 0; c < cols; c++) { var x0 = cut[c] + (c ? 2 : 0), x1 = cut[c + 1] - 1 - (c < cols - 1 ? 1 : 0); while (x0 < cut[c] + 8 && !mask[((r[0] + r[1]) >> 1) * W + x0]) x0++; out.push({ x: x0, y: r[0], w: x1 - x0 + 1, h: r[1] - r[0] + 1 }); }
          });
          return true;
        });
      });
      return out;
    }
    // no full-width grid (a desktop page, another network): any big pictures
    var pics = all.filter(function (q) { return q.w > U * 0.17 && q.h > U * 0.17 && q.w < W * 0.98 && q.n > q.w * q.h * 0.42 && q.w < q.h * 2.4 && q.h < q.w * 2.4; });

    /* the avatar: a big round thing in the upper half; smaller ones are highlights and friends */
    var av = avatar || null, rounds = [], score = 0;
    all.forEach(function (q) {
      var m = Math.max(q.w, q.h), f = q.n / (q.w * q.h);
      if (q.y1 > top || Math.min(q.w, q.h) < m * 0.86 || m < U * 0.085 || m > U * 0.46 || f > 0.90) return;
      // the corners of its box are empty when it is round, and its sides are not
      var e = Math.round(m * 0.09), cor = 0, side = 0;
      [[q.x0 + e, q.y0 + e], [q.x1 - e, q.y0 + e], [q.x0 + e, q.y1 - e], [q.x1 - e, q.y1 - e]].forEach(function (p) { cor += lab[p[1] * W + p[0]] === q.id ? 1 : 0; });
      for (var n = 0; n < 24; n++) { var an = n / 24 * 6.2832, hit = 0; for (var g = 0.86; g <= 1.001; g += 0.02) { var o = Math.round(q.cy + Math.sin(an) * m / 2 * g) * W + Math.round(q.cx + Math.cos(an) * m / 2 * g); if (lab[o] === q.id) hit = 1; } side += hit; }
      if (cor > 1 || side < 17) return;
      q.r = m / 2; q.f = f; rounds.push(q);
      var s = m * (1.4 - q.cy / H) * (f > 0.55 ? 1.3 : 1); if (!avatar && q.cy < H * 0.55 && m > U * 0.12 && s > score) { score = s; av = { x: q.cx, y: q.cy, r: q.r }; }
    });
    rounds.sort(function (p, q) { return q.r - p.r; });
    rounds = rounds.filter(function (q, i) {                              // of a ring and the picture in it only the ring stays
      if (av && Math.pow(q.cx - av.x, 2) + Math.pow(q.cy - av.y, 2) < av.r * av.r) return false;
      return !rounds.slice(0, i).some(function (p) { return Math.pow(q.cx - p.cx, 2) + Math.pow(q.cy - p.cy, 2) < p.r * p.r; });
    }).map(function (q) { return { x: q.cx, y: q.cy, r: q.r }; }).slice(0, 8);
    function inRound(q) { return rounds.concat(av || []).some(function (t) { return Math.pow(q.cx - t.x, 2) + Math.pow(q.cy - t.y, 2) < t.r * t.r * 1.1; }); }
    if (!tiles.length) {
      tiles = pics.filter(function (q) { return !inRound(q); }).map(function (q) { return { x: q.x0, y: q.y0, w: q.w, h: q.h }; }).slice(0, 12);
    }
    function inside(q, t, m) { return q.cx > t.x - m && q.cx < t.x + t.w + m && q.cy > t.y - m && q.cy < t.y + t.h + m; }

    /* letters, digits and little signs */
    // buttons and stickers: a flat colour with letters on it
    var plates = all.filter(function (q) { return q.w > U * 0.12 && q.h > U * 0.045 && q.h < U * 0.16 && q.w > q.h * 1.3 && q.n > q.w * q.h * 0.5 && !inRound(q) && !tiles.some(function (t) { return inside(q, t, 3); }); }), more = [];
    plates = plates.filter(function (q) {
      var cnt = new Map(), top = 0, c = 0, n = 0, x, y, o, v;
      for (y = q.y0; y <= q.y1; y += 2) for (x = q.x0; x <= q.x1; x += 2) { o = (y * W + x) * 4; v = (D[o] >> 3) << 10 | (D[o + 1] >> 3) << 5 | D[o + 2] >> 3; n++; v = [v, (cnt.get(v) || 0) + 1, o]; cnt.set(v[0], v[1]); if (v[1] > top) { top = v[1]; c = v[2]; } }
      if (top < n * 0.45) return false;
      q.bg = { r: D[c], g: D[c + 1], b: D[c + 2] };
      more = more.concat(pieces(q.x0 + 3, q.y0 + 3, q.x1 - 3, q.y1 - 3, q.bg, 34).filter(function (c) { return c.x0 > q.x0 + 3 && c.x1 < q.x1 - 3 && c.y0 > q.y0 + 3 && c.y1 < q.y1 - 3; })); return true;
    });
    var small = all.filter(function (q) { return !plates.some(function (t) { return q.cx > t.x0 && q.cx < t.x1 && q.cy > t.y0 && q.cy < t.y1; }); }).concat(more).filter(function (q) {
      return q.h >= 3 && q.h <= U * 0.075 && q.w <= U * 0.16 && q.w <= Math.max(14, q.h * 3.4) && q.n > 7 && q.y0 > 1 && q.y1 < H - 2 && !inRound(q) && !tiles.some(function (t) { return inside(q, t, 3); });
    }).sort(function (p, q) { return p.cy - q.cy || p.cx - q.cx; });
    var lines = [];
    small.slice().sort(function (p, q) { return q.h - p.h; }).forEach(function (q) {             // tall ones make the lines, dots and accents join them
      for (var i = 0; i < lines.length; i++) { var L = lines[i]; if (q.cy > L.y0 - L.h * 0.28 && q.cy < L.y1 + L.h * 0.20 && q.h < L.h * 1.5) { L.q.push(q); return; } }
      if (q.h >= 11) lines.push({ y0: q.y0, y1: q.y1, h: q.h, q: [q] });
    });
    var letters = [];
    lines.forEach(function (L) {
      L.q.sort(function (p, q) { return p.x0 - q.x0; });
      var made = [];
      L.q.forEach(function (q) {
        var m = null; made.forEach(function (g) { var c = (q.x0 + q.x1) / 2, e = (g.x0 + g.x1) / 2; if ((c > g.x0 - 1 && c < g.x1 + 1 || e > q.x0 - 1 && e < q.x1 + 1) && (g.y1 < q.y0 || q.y1 < g.y0)) m = g; });
        if (m) { m.ids.push(q.id); m.x0 = Math.min(m.x0, q.x0); m.x1 = Math.max(m.x1, q.x1); m.y0 = Math.min(m.y0, q.y0); m.y1 = Math.max(m.y1, q.y1); m.n += q.n; }
        else made.push({ ids: [q.id], bg: q.bg, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, n: q.n });
      });
      made.forEach(function (g) { g.dot = g.y1 - g.y0 + 1 < L.h * 0.45; });
      var hs = made.map(function (g) { return g.y1 - g.y0 + 1; }).sort(function (p, q) { return p - q; }), lh = hs[Math.floor(hs.length * 0.85)] || L.h, prev = null;
      made.forEach(function (g) { g.line = L; g.lh = lh; g.word = prev && g.x0 - prev.x1 < lh * 0.42 ? prev.word : {}; prev = g; letters.push(g); });
    });

    /* cut them out: ink with soft edges on glass, each one alone in the atlas */
    var atlas = d.createElement('canvas'), base = d.createElement('canvas'), B = new Uint8ClampedArray(D), px = 0, py = 0, shelf = 0, AW = 2048, big = [];
    function place(w, h) { if (px + w > AW) { px = 0; py += shelf + 2; shelf = 0; } var p = [px, py]; px += w + 2; shelf = Math.max(shelf, h); return p; }
    letters = letters.filter(function (g) {
      var p = 3, x0 = Math.max(0, g.x0 - p), x1 = Math.min(W - 1, g.x1 + p), y0 = Math.max(0, g.y0 - p), y1 = Math.min(H - 1, g.y1 + p), i, X, Y, o, far = 0, list = [], P = g.bg, ring = [[], [], []];
      for (X = x0; X <= x1; X++) [y0, y1].forEach(function (Y) { o = Y * W + X; if (!lab[o]) { o *= 4; ring[0].push(D[o]); ring[1].push(D[o + 1]); ring[2].push(D[o + 2]); } });      // the real paper right here
      if (ring[0].length > 3) { ring.forEach(function (v) { v.sort(function (p, q) { return p - q; }); }); o = ring[0].length >> 1; P = { r: ring[0][o], g: ring[1][o], b: ring[2][o] }; }
      for (Y = g.y0; Y <= g.y1; Y++) for (X = g.x0; X <= g.x1; X++) { o = Y * W + X; if (g.ids.indexOf(lab[o]) >= 0) { i = off(o * 4, P); list.push([i, o * 4]); if (i > far) far = i; } }
      if (far < 40) return false;
      var s = [0, 0, 0, 0]; list.forEach(function (q) { if (q[0] > far * 0.86) { s[0] += D[q[1]]; s[1] += D[q[1] + 1]; s[2] += D[q[1] + 2]; s[3]++; } });
      g.ink = { r: Math.round(s[0] / s[3]), g: Math.round(s[1] / s[3]), b: Math.round(s[2] / s[3]) };
      // an emoji or a flag has many colours and keeps them
      var odd = 0, pa = [P.r, P.g, P.b], pi = [g.ink.r, g.ink.g, g.ink.b]; list.forEach(function (q) { var k = Math.min(1, q[0] / far), e = 0, c; for (c = 0; c < 3; c++) e = Math.max(e, Math.abs(D[q[1] + c] - pa[c] * (1 - k) - pi[c] * k)); if (e > 42) odd++; });
      g.pic = odd > list.length * 0.22;
      g.im = new ImageData(x1 - x0 + 1, y1 - y0 + 1); g.px = g.x0 - x0; g.py = g.y0 - y0;
      for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) {
        o = Y * W + X; if (lab[o] && g.ids.indexOf(lab[o]) < 0) continue;
        i = Math.min(1, off(o * 4, P) / (g.pic ? 60 : far * 0.94)); o *= 4; B[o] = P.r; B[o + 1] = P.g; B[o + 2] = P.b; if (i < 0.05) continue;
        var q = ((Y - y0) * g.im.width + X - x0) * 4, A = g.im.data; A[q] = g.pic ? D[o] : pi[0]; A[q + 1] = g.pic ? D[o + 1] : pi[1]; A[q + 2] = g.pic ? D[o + 2] : pi[2]; A[q + 3] = i * 255;
      }
      return true;
    });
    tiles.forEach(function (t) { big.push({ kind: 'tile', x: t.x, y: t.y, w: t.w, h: t.h }); });
    rounds.forEach(function (t) { big.push({ kind: 'disc', x: t.x - t.r, y: t.y - t.r, w: t.r * 2, h: t.r * 2 }); });
    if (av) big.push({ kind: 'hero', x: av.x - av.r, y: av.y - av.r, w: av.r * 2, h: av.r * 2 });
    big.forEach(function (t) { t.at = place(Math.ceil(t.w), Math.ceil(t.h)); });
    letters.forEach(function (g) { g.at = place(g.im.width, g.im.height); });
    atlas.width = AW; atlas.height = py + shelf + 2; base.width = W; base.height = H;
    var ax = atlas.getContext('2d'), bx = base.getContext('2d');
    letters.forEach(function (g) { ax.putImageData(g.im, g.at[0], g.at[1]); g.aw = g.im.width; g.ah = g.im.height; g.im = null; });
    // photos leave a grey card behind, like a page that is still loading
    var gh = dark ? [paper.r + 26, paper.g + 28, paper.b + 32] : [paper.r - 20, paper.g - 19, paper.b - 15];
    tiles.forEach(function (t) { for (var y = Math.max(0, t.y - 3); y < Math.min(H, t.y + t.h + 3); y++) for (var x = Math.max(0, t.x - 3); x < Math.min(W, t.x + t.w + 3); x++) { var o = y * W + x, inn = x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h; if (inn || full && mask[o] && y >= t.y) { o *= 4; B[o] = gh[0]; B[o + 1] = gh[1]; B[o + 2] = gh[2]; } } });
    bx.putImageData(new ImageData(B, W, H), 0, 0); bx.fillStyle = 'rgb(' + gh.join(',') + ')';
    big.forEach(function (t) {
      ax.save(); ax.beginPath(); if (t.kind === 'tile') ax.rect(t.at[0], t.at[1], t.w, t.h); else ax.arc(t.at[0] + t.w / 2, t.at[1] + t.h / 2, t.w / 2, 0, 7); ax.clip(); ax.drawImage(cv, t.x, t.y, t.w, t.h, t.at[0], t.at[1], t.w, t.h); ax.restore();
      if (t.kind !== 'tile') { bx.beginPath(); bx.arc(t.x + t.w / 2, t.y + t.h / 2, t.w / 2 + 1, 0, 7); bx.fill(); }
    });
    return { W: W, H: H, paper: paper, dark: dark, avatar: av, big: big, letters: letters, atlas: atlas, base: base };
  }

  /* ------------------------------------------------------------------ the party in a friend's profile
     A film of about 20 seconds: the profile looks normal, its photos and letters throw a party for the
     owner, somebody comes, everyone runs home and acts natural. Only the hat on the avatar gives them away. */
  var GREET = {
    en: ['Happy New Year,', '{n}!'], es: ['\u00a1Feliz A\u00f1o Nuevo,', '{n}!'], pt: ['Feliz Ano Novo,', '{n}!'], fr: ['Bonne ann\u00e9e,', '{n}\u00a0!'], de: ['Frohes neues Jahr,', '{n}!'],
    ru: ['\u0421 \u041d\u043e\u0432\u044b\u043c \u0433\u043e\u0434\u043e\u043c,', '{n}!'], uk: ['\u0417 \u041d\u043e\u0432\u0438\u043c \u0440\u043e\u043a\u043e\u043c,', '{n}!'],
    zh: ['{n}\uff0c', '\u65b0\u5e74\u5feb\u4e50\uff01'], 'zh-hant': ['{n}\uff0c', '\u65b0\u5e74\u5feb\u6a02\uff01'], ja: ['{n}\u3001', '\u3042\u3051\u307e\u3057\u3066\u304a\u3081\u3067\u3068\u3046\uff01'],
    hi: ['\u0928\u092f\u093e \u0938\u093e\u0932 \u092e\u0941\u092c\u093e\u0930\u0915,', '{n}!'], ar: ['\u0643\u0644 \u0639\u0627\u0645 \u0648\u0623\u0646\u062a \u0628\u062e\u064a\u0631\u060c', '{n}!']
  };
  function greeting(lang, name) {
    var g = GREET[lang] || GREET.en, now = new Date(), year = String(now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear());
    if (lang === 'ja' && now.getMonth() === 11) g = [g[0], '\u3088\u3044\u304a\u5e74\u3092\uff01'];             // before 1 January
    if (name) return g.map(function (s) { return s.replace('{n}', name); });
    var solo = (g[0].indexOf('{n}') < 0 ? g[0].replace(/[,\u060c]$/, '') + (lang === 'fr' ? '\u00a0!' : '!') : g[1]); return [solo, year];
  }

  /* a screenshot of any size becomes a frame of the film: 9:16 for phones, 16:9 for computers; the clock and the battery are cut off */
  function frame(img) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, wide = iw > ih * 0.95, W = wide ? 1920 : 1080, H = wide ? 1080 : 1920, c = d.createElement('canvas'), x, k = W / iw, D, i, y, top = 0;
    c.width = W; c.height = H; x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, W, ih * k);
    if (!wide && (ih / iw > 1.9 && ih / iw < 2.45 || Math.abs(ih / iw - 1.778) < 0.004)) {
      var n = Math.round(ih * k * 0.09); D = x.getImageData(0, 0, W, n).data; var bg = [D[8], D[9], D[10]], from = -1, last = -1;
      for (y = 0; y < n; y++) { for (i = y * W * 4, a = 0; i < (y + 1) * W * 4; i += 8) if (Math.abs(D[i] - bg[0]) + Math.abs(D[i + 1] - bg[1]) + Math.abs(D[i + 2] - bg[2]) > 90) a++; if (a > 1) { if (from < 0) from = y; last = y; } else if (from >= 0 && y - last > ih * k * 0.006) break; }
      var a; if (from >= 0 && from < ih * k * 0.045 && last < ih * k * 0.068) top = last + Math.round(ih * k * 0.006);
    }
    D = x.getImageData(0, Math.min(H, Math.round(ih * k)) - 3, W, 1).data; x.fillStyle = 'rgb(' + D[0] + ',' + D[1] + ',' + D[2] + ')'; x.fillRect(0, 0, W, H);
    x.drawImage(img, 0, -top, W, ih * k); return c;
  }

  /* poses change every four beats, and one flows into the next */
  dance = (function (one) {
    function mix(a, b, k) { for (var n in a) a[n] = Array.isArray(a[n]) ? [lerp(b[n][0], a[n][0], k), lerp(b[n][1], a[n][1], k)] : lerp(b[n], a[n], k); }
    return function (G, b, q) {
      if (!G.seq) one(G, b, q);
      else {
        var at = Math.max(0, b), n = Math.floor(at / 4), f = (at - n * 4) / 0.7, L = G.seq.length, m = G.move, p;
        G.move = G.seq[n % L]; one(G, b, q); if (n && f < 1) { p = q0(); G.move = G.seq[(n - 1) % L]; one(G, b, p); mix(q, p, ease(f)); } G.move = m;
      }
      if (G.wide) { q.lh = [q.lh[0] * G.wide, q.lh[1]]; q.rh = [q.rh[0] * G.wide, q.rh[1]]; }
    };
  })(dance);

  /* a photo looks over its own upper edge; nothing is ever drawn on the picture itself */
  face_ = (function (one) {
    return function (x, G, H, S) {
      if (!G.photo) return one(x, G, H, S); if (G.photo === 'hero') return;
      var r = G.er * H * (S.w < 0.5 ? 1 : S.big), X = G.f.x * H, Y = -H * (G.photo === 'disc' ? 0.99 : 1.0), i, px, py, pr;
      for (i = -1; i < 2; i += 2) {
        x.save(); x.translate(X + i * r * 0.98, Y); x.scale(1, Math.max(0.06, S.eyes));
        x.beginPath(); x.ellipse(0, 0, r, r * 1.3, 0, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = Math.max(1, r * 0.20); x.strokeStyle = '#17132e'; x.stroke();
        if (S.eyes > 0.25) { px = S.look[0] * r * 0.4; py = S.look[1] * r * 0.5; pr = r * 0.58 / Math.pow(S.big, 1.6); x.fillStyle = '#17132e'; x.beginPath(); x.moveTo(px, py); x.ellipse(px, py, pr, pr * 1.4, 0, -0.35, 5.05); x.closePath(); x.fill(); }
        x.restore();
      }
    };
  })(face_);
  hat = (function (one) {
    return function (x, G, H, S) {
      if (!G.photo) return one(x, G, H, S);
      var k = G.photo === 'hero' ? 1.5 : G.photo === 'disc' ? 1.05 : 0.95, up = G.photo === 'hero' ? 0.955 : 1 + G.er * 1.1;
      x.save(); x.translate(G.f.x * H, -up * H); x.scale(k, k); x.translate(-G.f.x * H, H);
      one(x, G, H, G.photo === 'hero' ? Object.assign({}, S, { hatTilt: -0.10 + (S.hatTilt || 0) }) : S); x.restore();
    };
  })(hat);

  // o: { image: canvas from frame(), avatar, name, from, lang, seed, fonts, sound, voices, hold }
  function Friend(o) {
    var c = o.image, self = this; this.o = o = Object.assign({ hold: 8.55, seed: 7, manual: true }, o); this.film = c;
    this.vw = c.width / 2; this.vh = c.height / 2; this.dpr = 2; this.rand = rng(o.seed); this.t = 0; this.done = false; this.cards = 2.9;
    this.lang = o.lang; this.say = LINES[o.lang] || LINES.en; this.lines = greeting(o.lang, o.name); this.script = scriptOf(this.lines.join(''), o.lang); this.font = messageFont(null, this.script);
    this.go = 1.9; this.boss = 1e9; this.moveT = -9; this.far = 0; this.look = [this.vw * 1.05, this.vh * 0.2]; this.T = {}; this.mounted = true; this.sound = o.sound || null;
    this.stage = this.makeStage(); this.out = o.canvas || d.createElement('canvas'); this.out.width = c.width; this.out.height = c.height; this.ox = this.out.getContext('2d', { alpha: false });
    this.ready = loadFont(this.script, o.fonts).then(function () { self.prepare(); self.draw(); return self; });
    this.length = this.go + 2.3 + o.hold + 5.65 + this.cards;
  }
  Friend.prototype = Object.create(Party.prototype);

  Friend.prototype.prepare = function () {
    var self = this, o = this.o, rand = this.rand, vw = this.vw, vh = this.vh, C = cutProfile(this.film, o.avatar), wide = vw > vh, i;
    this.cut = C; this.atlas = { canvas: C.atlas }; this.day = !C.dark; this.nodes = new Map();
    var all = C.letters.map(function (g) {
      var h = g.y1 - g.y0 + 1, wd = g.x1 - g.x0 + 1, bright = lum(g.ink) > 0.6;
      return { g: g, gx: g.x0, gy: g.y1 + 1, x: g.x0 / 2, y: g.y0 / 2, w: wd / 2, h: h / 2, sp: { x: g.at[0], y: g.at[1], w: g.aw, h: g.ah, ox: g.px, oy: h + g.py, fx: 0 }, st: { size: g.lh / 2 / 0.72, rgb: g.ink, color: 'rgba(' + g.ink.r + ',' + g.ink.g + ',' + g.ink.b + ',1)', weight: 700 }, disp: '', ch: 'x', bright: bright };
    });
    var pics = C.big.map(function (t) { return { big: t, gx: t.x, gy: t.y + t.h, x: t.x / 2, y: t.y / 2, w: t.w / 2, h: t.h / 2, sp: { x: t.at[0], y: t.at[1], w: t.w, h: t.h, ox: 0, oy: t.h, fx: 0 }, st: { size: t.h / 2, rgb: { r: 23, g: 19, b: 46 }, color: 'rgba(23,19,46,1)', weight: 700 }, disp: '', ch: 'x' }; });

    var u = this.k = wide ? 0.80 : 0.81, F0 = this.floor = vh * (wide ? 0.565 : 0.60), FH = vh - F0, guests = this.guests = [];
    function add(L, x, y, s, move) {
      var G = { L: L, x: x, y: y, s: s, move: move, r: rand(), r2: rand(), r3: rand(), i: guests.length }; G.photo = L.big ? L.big.kind : '';
      G.hat = G.photo === 'hero' ? 'santa' : G.photo ? (guests.length % 2 ? 'cone' : 'santa') : G.r2 < 0.42 ? 'cone' : G.r2 < 0.62 ? 'santa' : G.r2 < 0.74 ? 'shades' : '';
      G.shoe = SHOES[rand() * 6 | 0]; G.cone = SHOES[rand() * 6 | 0]; guests.push(G); return G;
    }
    /* the star, then the photos around it */
    var hero = pics.filter(function (L) { return L.big.kind === 'hero'; })[0], tiles = pics.filter(function (L) { return L.big.kind === 'tile' && L.h > 24; }), discs = pics.filter(function (L) { return L.big.kind === 'disc'; });
    if (!hero && discs.length) { hero = discs.shift(); hero.big.kind = 'hero'; }
    if (!hero && tiles.length > 1) hero = tiles.shift();
    if (!hero && tiles.length) hero = tiles.shift();
    var HS = wide ? 128 : 158; if (hero) { this.hero = add(hero, vw / 2, F0 + FH * (wide ? 0.70 : 0.56), HS, 0); this.hero.seq = [0, 1, 2, 6, 5, 3]; }
    var spots = wide ? [[0.33, 0.50, 104], [0.67, 0.50, 104], [0.20, 0.62, 104], [0.80, 0.62, 104], [0.405, 0.18, 74], [0.595, 0.18, 74], [0.09, 0.40, 92], [0.91, 0.40, 92]]
                     : [[0.155, 0.62, 132], [0.845, 0.62, 132], [0.275, 0.33, 100], [0.725, 0.33, 100], [0.50, 0.13, 80], [0.115, 0.17, 80], [0.885, 0.17, 80], [0.35, 0.12, 74], [0.65, 0.12, 74]];
    var moves = [5, 1, 0, 2, 6, 3, 1, 5, 2], crew = tiles.slice(0, wide ? 6 : 7).concat(discs).slice(0, spots.length);
    crew.forEach(function (L, i) { var p = spots[i], G = add(L, vw * p[0], F0 + FH * p[1], p[2] * (L.big.kind === 'disc' ? 0.82 : 1), moves[i]); if (G.move === 0 || G.move === 5) G.seq = i % 2 ? [5, 2, 1, 0] : [0, 5, 2, 1]; });
    // the one who asks, and the one who comes home upside down
    var first = guests.filter(function (G) { return G.photo === 'tile' && G.L.y + G.L.h < vh + 2 && G !== self.hero; }).sort(function (a, b) { return a.L.y - b.L.y || Math.abs(a.L.x + a.L.w / 2 - vw * 0.5) - Math.abs(b.L.x + b.L.w / 2 - vw * 0.5); })[0];

    /* letters: the user name leads the conga */
    var can = all.filter(function (L) { return !L.g.dot && !L.g.pic && L.h > 5 && L.w < L.h * 2.2; }), dots = all.filter(function (L) { return L.g.dot; }), rows = new Map(), best = [], bs = 0;       // a dot or an underscore ends a word
    can.forEach(function (L) { var r = rows.get(L.g.line); if (!r) rows.set(L.g.line, r = []); r.push(L); });
    rows.forEach(function (r) { r.sort(function (a, b) { return a.x - b.x; }); for (var i = 0, j; i < r.length; i = j) { for (j = i + 1; j < r.length && r[j].x - r[j - 1].x - r[j - 1].w < r[j].st.size * 0.42 && !dots.some(function (q) { return q.g.line === r[j].g.line && q.x > r[j - 1].x && q.x < r[j].x; }); j++); var n = j - i, sc = r[i].st.size * Math.min(n, 4) * (1.25 - r[0].y / vh) * (r[i].bright === C.dark ? 1 : 0.4); if (n > 2 && sc > bs) { bs = sc; best = r.slice(i, j); } } });
    var max = wide ? 12 : 9; best = best.slice(0, max);
    var rest = can.filter(function (L) { return best.indexOf(L) < 0; }).map(function (L) { return { L: L, k: Math.pow(rand(), 1 / Math.pow(L.st.size / 14, 2)) }; }).sort(function (a, b) { return b.k - a.k; }).map(function (r) { return r.L; });
    this.sign = this.banner(); var bx = this.sign.w / 2 + 20 * u;
    if (rest.length > 3) {
      var hs = wide ? 50 : 62, hy = F0 + FH * (wide ? 0.12 : 0.10);
      this.hold = [add(rest.shift(), vw / 2 - bx, hy, hs, 9), add(rest.shift(), vw / 2 + bx, hy, hs, 9)]; this.hold[0].side = 1; this.hold[1].side = -1;
    }
    // more letters wherever there is room
    for (i = 0; i < 90 && rest.length && guests.length < (wide ? 34 : 26); i++) {
      var y = F0 + FH * (0.05 + 0.72 * rand()), x = vw * (0.04 + 0.92 * rand()), s = lerp(34, 46, (y - F0) / FH);
      if (guests.some(function (G) { return Math.abs(G.x - x) < (G.s * (G.photo ? 0.92 : 0.8) + s * 0.8) / 2 && Math.abs(G.y - y) < (y > G.y ? G.s * 0.5 : s * 1.6); })) continue;
      add(rest.shift(), x, y, s, [0, 1, 2, 3, 5, 7][rand() * 6 | 0]);
    }
    var W = 0, line = best.map(function (L) { return add(L, 0, F0 + FH * 0.965, wide ? 50 : 58, 8); });
    guests.forEach(function (G) { self.dress(G); });
    line.forEach(function (G) { G.cx = W + G.W / 2; W += G.W + 17; }); var over = Math.min(1, vw * 0.93 / W);
    line.forEach(function (G) { G.cx = (G.cx - W / 2) * over; G.x = vw / 2 + G.cx; G.H *= over; G.W *= over; G.home /= over; if (G.hat === 'shades') G.hat = 'cone'; });
    this.vconga = vw * 0.012; this.late = first || line[line.length * 0.6 | 0] || guests[guests.length - 1]; if (this.late && !this.late.hat) this.late.hat = 'cone';

    guests.forEach(function (G) {
      G.out = 0.45 + G.r * 0.9 + (G.move === 8 ? 0.15 : 0); G.dur = 0.8 + 0.45 * G.r3; G.hop = (90 + 150 * G.r2) * u; if (G === self.hero) { G.out = 0.42; G.dur = 1.05; G.hop = 150; }
      G.back = G === self.late ? 1.15 : 0.02 + G.r2 * 0.38; G.run = 0.5 + 0.3 * G.r3; G.b = (G.r - 0.5) * 0.10; G.peek = false;
    });
    if (this.late) this.late.out = 0.40;
    line.forEach(function (G, i) { G.peek = i % 3 === 1; }); guests.forEach(function (G) { if (G.photo === 'disc' && G.i % 2) G.peek = true; }); if (this.late) this.late.peek = true;
    guests.sort(function (a, b) { return a.y - b.y; });
    var taken = new Set(guests.map(function (G) { return G.L; })); this.crowd = all.concat(pics).filter(function (L) { return !taken.has(L); });
    this.conf = []; for (i = 0; i < 190; i++) this.conf.push([rand(), rand(), rand(), rand(), SHOES[rand() * 6 | 0]]);
    this.final = this.card(); this.composed = this.live = true;
  };

  /* a letter from the screenshot, enlarged with sharp edges; a photo becomes a sticker with a white frame */
  Friend.prototype.dress = function (G) {
    var L = G.L, s = L.sp, A = this.atlas.canvas, dpr = this.dpr, k, q, p, rim, c = d.createElement('canvas'), x = c.getContext('2d'), i;
    G.hx = L.x + L.w / 2; G.hy = L.y + L.h;
    if (G.photo) {
      k = G.s / L.h; G.H = G.s; G.W = L.w * k; if (G.W > G.H * 1.5) { k *= G.H * 1.5 / G.W; G.H = L.h * k; G.W = L.w * k; } G.home = 1 / k; q = dpr * Math.max(1, G.home);
      rim = G.H * (G.photo === 'tile' ? 0.036 : 0.030); p = rim + 1; c.width = Math.ceil((G.W + 2 * p) * q); c.height = Math.ceil((G.H + 2 * p) * q); x.scale(q, q); x.translate(p, p); x.imageSmoothingQuality = 'high';
      var shape = function (g) { x.beginPath(); if (G.photo === 'tile') { if (x.roundRect) x.roundRect(-g, -g, G.W + 2 * g, G.H + 2 * g, G.H * 0.03 + g); else x.rect(-g, -g, G.W + 2 * g, G.H + 2 * g); } else x.arc(G.W / 2, G.H / 2, G.W / 2 + g, 0, 7); };
      shape(rim); x.fillStyle = '#fff'; x.fill(); x.save(); shape(0); x.clip(); x.drawImage(A, s.x, s.y, s.w, s.h, 0, 0, G.W, G.H); x.restore();
      var half = G.W / G.H / 2, round = G.photo !== 'tile'; G.rim = '#fff'; G.ink = '#17132e'; G.pad = p; G.cv = c; G.line = 0.034; G.er = G.photo === 'disc' ? 0.135 : 0.105;
      G.f = { x: 0, sl: -half + 0.01, sr: half - 0.01, hl: -half * (round ? 0.34 : 0.55), hr: half * (round ? 0.34 : 0.55), top: 0 }; G.wide = clamp((half + 0.30) / 0.60, 1, 1.4); return;
    }
    var h = L.h, wd = L.w; k = G.s * clamp(h / (0.72 * L.st.size), 0.78, 1.12) / h; k = Math.min(k, G.s * 1.7 / wd); G.H = h * k; G.W = wd * k; G.home = 1 / k;
    rim = G.H * 0.055; p = rim + 3; var c2 = d.createElement('canvas'); c.width = c2.width = Math.ceil((G.W + 2 * p) * dpr); c.height = c2.height = Math.ceil((G.H + 2 * p) * dpr);
    var y = c2.getContext('2d', { willReadFrequently: true }); y.imageSmoothingQuality = 'high'; y.drawImage(A, s.x, s.y, s.w, s.h, (p - (s.ox / 2) * k) * dpr, (p - ((s.oy - L.h * 2) / 2) * k) * dpr, s.w / 2 * k * dpr, s.h / 2 * k * dpr);
    var I = y.getImageData(0, 0, c2.width, c2.height), D = I.data, e = clamp(0.55 / k, 0.06, 0.4), r = L.st.rgb; for (i = 0; i < D.length; i += 4) { D[i] = r.r; D[i + 1] = r.g; D[i + 2] = r.b; D[i + 3] = 255 * smooth((D[i + 3] / 255 - 0.5 + e) / (2 * e)); } y.putImageData(I, 0, 0);
    G.rim = L.bright ? '#17132e' : '#fff'; G.ink = L.st.color;
    for (i = 0; i < 24; i++) x.drawImage(c2, Math.cos(i / 24 * 2 * PI) * rim * dpr, Math.sin(i / 24 * 2 * PI) * rim * dpr); x.globalCompositeOperation = 'source-in'; x.fillStyle = G.rim; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; x.drawImage(c2, 0, 0);
    G.cv = c; G.pad = p; this.limbs(G, c2);
  };

  // rows of lettering, each as wide as it may be
  Friend.prototype.rows = function (ls, maxW, caps, gap) {
    var x = d.createElement('canvas').getContext('2d'), font = this.font; x.font = font.replace('$', '100px');
    var R = ls.map(function (s, i) { pen(x, { rtl: RTL.test(s) }); var m = x.measureText(s), r = { s: s, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, l: m.actualBoundingBoxLeft, a: m.actualBoundingBoxAscent, b: m.actualBoundingBoxDescent }; r.k = Math.min(maxW / r.w, caps[i] / Math.max(72, r.a)); return r; });
    var y = 0; R.forEach(function (r, i) { if (i) y += gap; r.y = y + r.a * r.k; y += (r.a + r.b) * r.k; });
    return { r: R, w: Math.max.apply(null, R.map(function (r) { return r.w * r.k; })), h: y, draw: function (c, X, Y, fill) { R.forEach(function (r) { c.font = font.replace('$', (100 * r.k).toFixed(2) + 'px'); pen(c, { rtl: RTL.test(r.s) }); c.fillStyle = fill; c.fillText(r.s, X - r.w * r.k / 2 + r.l * r.k, Y + r.y); }); } };
  };
  Friend.prototype.banner = function () {
    var wide = this.vw > this.vh, u = wide ? 0.86 : 1, R = this.rows(this.lines, this.vw * (wide ? 0.40 : 0.70), [40 * u, 52 * u], 12 * u), dpr = this.dpr, px = 22 * u, py = 15 * u, W = R.w + px * 2, H = R.h + py * 2, c = d.createElement('canvas'), x = c.getContext('2d');
    c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr); x.scale(dpr, dpr);
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2324f'); g.addColorStop(1, '#c4173a'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffd98a'; x.lineWidth = 2; x.strokeRect(5, 5, W - 10, H - 10); R.draw(x, W / 2, py, '#fff3d6');
    return { c: c, w: W, h: H };
  };

  // the last picture: the greeting in gold under a profile that acts natural
  Friend.prototype.card = function () {
    var vw = this.vw, vh = this.vh, wide = vw > vh, dpr = 2, c = d.createElement('canvas'), x = c.getContext('2d'), R = this.rows(this.lines, vw * (wide ? 0.56 : 0.84), wide ? [62, 74] : [62, 92], wide ? 16 : 22), from = this.o.from ? '\u2014 ' + this.o.from : '', fs = 27, H = R.h + (from ? 52 : 0) + 74, top = vh - H - (wide ? 24 : 54);
    c.width = vw * dpr; c.height = vh * dpr; x.scale(dpr, dpr);
    var g = x.createLinearGradient(0, top - 170, 0, vh); g.addColorStop(0, 'rgba(24,12,48,0)'); g.addColorStop(0.24, 'rgba(24,12,48,.80)'); g.addColorStop(0.42, 'rgba(24,12,48,.95)'); g.addColorStop(1, 'rgba(24,12,48,1)'); x.fillStyle = g; x.fillRect(0, Math.max(0, top - 170), vw, vh);
    var gold = x.createLinearGradient(0, top, 0, top + R.h); [[0, '#fff6d8'], [0.32, '#f8d07a'], [0.55, '#e2a544'], [0.64, '#ffe9ae'], [1, '#dba03c']].forEach(function (q) { gold.addColorStop(q[0], q[1]); });
    x.shadowColor = 'rgba(255,170,60,.45)'; x.shadowBlur = 26 * dpr; R.draw(x, vw / 2, top, gold); x.shadowBlur = 0;
    x.textAlign = 'center'; x.direction = 'ltr'; if (from) { x.font = '600 ' + fs + 'px system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif'; x.fillStyle = '#fff3d6'; x.direction = RTL.test(this.o.from) ? 'rtl' : 'ltr'; x.fillText(from, vw / 2, top + R.h + 44); x.direction = 'ltr'; }
    x.font = '600 19px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; x.fillStyle = 'rgba(255,226,170,.82)'; x.fillText('Profile Party by AgentGid', vw / 2, vh - (wide ? 24 : 44));
    return c;
  };

  Friend.prototype.lights = function (bt, on, dim) { Party.prototype.lights.call(this, bt, on, dim); this.glow = on * dim; };
  Friend.prototype.bubble = function (x, s, X, Y, t, left) { var k = this.k; this.k = this.vw > this.vh ? 1.15 : 1.45; Party.prototype.bubble.call(this, x, s, X, Y - (this.late && this.late.photo ? 26 : 0), t, left); this.k = k; };
  Friend.prototype.state = function (G, t, tp, bt, q, rt) {
    var S = Party.prototype.state.call(this, G, t, tp, bt, q, rt);
    if (G === this.hero && t > rt) {                                     // the hat stays
      if (!S) S = { X: G.hx, Y: G.hy, k: G.home, w: 0, air: 0, t: t, big: 1, look: [0, 0], eyes: 0 };
      S.hat = 1;
    }
    return S;
  };
  Friend.prototype.finish = function () { this.done = true; };
  Friend.prototype.step = function (dt) {
    var t = this.t + dt; if (this.boss > 1e8 || t < this.boss + 4.4) return Party.prototype.step.call(this, dt);
    this.t = t; if (this.sound) this.play(t); if (t >= this.length) this.done = true;
  };

  // page, coloured light, dancers, camera
  Friend.prototype.draw = function () {
    var t = this.t, B = this.boss, x = this.ox, W = this.out.width, H = this.out.height, rt = B + 0.85, L = this.late;
    this.glow = 0; Party.prototype.draw.call(this);
    // camera: leans in to whoever speaks, pulls back for the party, breathes with the beat
    var hx = L ? L.hx / this.vw : 0.5, hy = L ? L.hy / this.vh - L.L.h / 2 / this.vh : 0.5, bt = (t - this.go - 0.75) / BEAT, z = 1 + 0.10 * smooth(t / 1.5) * (1 - ease((t - this.go - 0.1) / 0.7)), cx = hx, cy = hy;
    if (t > this.go + 0.8 && t < rt + 1.6) { cx = 0.5; cy = 0.97; z = 1 + 0.012 * Math.exp(-(bt - Math.floor(bt)) * 3) * (t < B ? 1 : 0) + (t > B ? 0.09 * back((t - B) / 0.16) * (1 - ease((t - rt) / 0.6)) : 0); }
    if (L && t > rt + 1.6) { var hm = rt + L.back + 0.24 + L.run; z = 1 + 0.16 * ease((t - hm) / 0.6) * (1 - ease((t - hm - 1.95) / 0.6)); cx = hx; cy = hy; }
    var sh = t > B && t < rt ? Math.exp(-(t - B) * 9) * 9 : 0, k = z + sh * 0.002;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    x.setTransform(k, 0, 0, k, (1 - k) * cx * W + Math.sin(t * 90) * sh, (1 - k) * cy * H + Math.cos(t * 77) * sh);
    x.drawImage(t < 0.12 ? this.film : this.cut.base, 0, 0);
    if (t >= 0.12) {
      if (this.glow > 0.004) { x.globalCompositeOperation = this.day ? 'multiply' : 'screen'; x.globalAlpha = Math.min(1, this.glow); x.imageSmoothingEnabled = true; x.drawImage(this.lamp, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
      x.drawImage(this.stage.canvas, 0, 0);
    }
    var c0 = this.length - this.cards, a = smooth((t - c0) / 0.5); x.setTransform(1, 0, 0, 1, 0, 0);
    if (a > 0) { x.globalAlpha = a; x.drawImage(this.final, 0, (1 - back((t - c0) / 0.7)) * H * 0.10, W, H); x.globalAlpha = 1; }
  };

  /* ---- sound: the band of LetterFlock plus recorded voices. voices: [asks, nobody, natural, oops, cheers] AudioBuffers */
  Friend.prototype.play = function (t) {
    var self = this, S = this.sound, V = this.o.voices || [], B = this.boss, ac = S.ac, off = this.o.audioOffset || 0, D = this.said || (this.said = {});
    function say(n, when, gain, k) {
      if (t < when || D[n]) return; D[n] = 1; var b = V[k === undefined ? n : k]; if (!b) return; var T = Math.max(ac.currentTime, off + when), s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = b; g.gain.value = gain; s.connect(g); g.connect(S.out); s.start(T);
      if (S.bus && n === 4) { var bus = S.bus.gain; bus.setValueAtTime(0.9, T); bus.linearRampToValueAtTime(0.42, T + 0.08); bus.setValueAtTime(0.42, T + b.duration); bus.linearRampToValueAtTime(0.9, T + b.duration + 0.25); }
    }
    Party.prototype.play.call(this, t);
    say(0, 0.62, 1.0); say(1, this.go + 0.02, 1.0); say(4, this.go + 0.75 + BEAT * 4, 1.0, this.lang === 'ja' && new Date().getMonth() === 11 ? 5 : 4); if (B < 1e8) say(2, B + 0.16, 1.1);
    if (B < 1e8 && this.late) say(3, B + 0.85 + this.late.back + 0.24 + this.late.run + 0.42, 1.0);
    if (t >= this.length - this.cards && !D.end) { D.end = 1; S.chord(this.length - this.cards); }
  };

  /* ------------------------------------------------------------------ playing it live and saving it as a video */
  var TABLE = {"en": [[0, 1.228], [1.35, 1.97], [3.44, 1.292], [4.85, 0.87], [5.84, 1.654]], "zh": [[0, 1.021], [1.14, 1.432], [2.69, 1.389], [4.2, 1.707], [6.03, 1.476]], "es": [[0, 1.171], [1.29, 1.935], [3.35, 0.97], [4.44, 0.731], [5.29, 1.548]], "hi": [[0, 1.103], [1.22, 1.738], [3.08, 1.169], [4.37, 1.226], [5.72, 2.259]], "ar": [[0, 1.599], [1.72, 2.076], [3.92, 1.609], [5.65, 1.397], [7.17, 1.816]], "pt": [[0, 1.134], [1.25, 1.874], [3.24, 0.857], [4.22, 0.885], [5.23, 1.619]], "fr": [[0, 0.922], [1.04, 1.989], [3.15, 1.144], [4.41, 0.902], [5.43, 1.673]], "de": [[0, 1.108], [1.23, 1.772], [3.12, 1.317], [4.56, 0.852], [5.53, 1.59]], "ja": [[0, 1.114], [1.23, 1.877], [3.23, 1.004], [4.35, 1.393], [5.86, 1.715], [7.7, 1.28]], "ru": [[0, 1.021], [1.14, 1.759], [3.02, 1.659], [4.8, 0.745], [5.66, 1.7]], "uk": [[0, 1.118], [1.24, 1.853], [3.21, 1.562], [4.89, 0.743], [5.75, 1.84]]}, packs = {}, RATE = 48000;

  // one file per language, a script, so that it also loads where fetch is not allowed
  function script(url) { return new Promise(function (res, rej) { var s = d.createElement('script'); s.src = url; s.onload = res; s.onerror = rej; d.head.appendChild(s); }); }
  function pack(name, b64) { packs[name] = b64; }
  function voices(lang, base) {
    lang = lang === 'zh-hant' ? 'zh' : lang; var T = TABLE[lang]; if (!T) return Promise.resolve([]);
    var AC = w.OfflineAudioContext || w.webkitOfflineAudioContext;
    return (packs[lang] ? Promise.resolve() : script(base + 'voices/' + lang + '.js')).then(function () {
      var c = new AC(1, RATE, RATE); return new Promise(function (res, rej) { c.decodeAudioData(bytes(packs[lang]), res, rej); }).then(function (b) {
        return T.map(function (p) { var a = Math.round(p[0] * b.sampleRate), n = Math.min(b.length - a, Math.round((p[1] + 0.07) * b.sampleRate)), o = c.createBuffer(1, n, b.sampleRate); o.copyToChannel(b.getChannelData(0).subarray(a, a + n), 0); return o; });
      });
    }).catch(function () { return []; });
  }

  // plays on o.canvas in step with the sound clock. Returns { stop, done }, done: true when it ran to the end
  function live(o, ac) {
    var t0 = 0, raf, over, show, S = ac ? Sound(ac, 0, rng(o.seed + 5)) : null, rec = null, done = new Promise(function (r) { over = r; });
    show = new Friend(Object.assign({}, o, { sound: null }));
    show.ready.then(function () {
      if (show.done) return; var clock = function () { return ac && ac.state === 'running' ? ac.currentTime : performance.now() / 1000; }, src = ac && ac.state === 'running';
      if (o.record) rec = recorder(show.out, ac, S);
      t0 = clock() + 0.06; if (S && src) { S = Sound(ac, t0, rng(o.seed + 5)); if (rec) S.out.connect(rec.dest); show.sound = S; show.o.audioOffset = t0; }
      var f = function () {
        if (show.done) return over(rec ? rec.stop() : true);
        var to = clock() - t0; if (to - show.t > 1) { t0 += to - show.t - 0.05; to = show.t + 0.05; }              // the tab was asleep
        while (show.t < to - 1e-4 && !show.done) show.step(Math.min(1 / 60, to - show.t));
        show.draw(); raf = w.requestAnimationFrame(f);
      };
      f();
    });
    return { done: done, show: show, stop: function () { if (show.done && !raf) return; show.done = true; w.cancelAnimationFrame(raf); if (show.sound) { show.sound.fade(); try { show.sound.out.disconnect(); } catch (e) {} } if (rec) rec.stop(); over(false); } };
  }

  // the slow way, for browsers without WebCodecs: record while it plays
  function mime() { return ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].filter(function (m) { return w.MediaRecorder && MediaRecorder.isTypeSupported(m); })[0]; }
  function recorder(cv, ac) {
    var dest = ac.createMediaStreamDestination(), st = cv.captureStream(30), type = mime(), parts = []; dest.stream.getAudioTracks().forEach(function (t) { st.addTrack(t); });
    var r = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 7e6, audioBitsPerSecond: 160000 }), end = new Promise(function (res) { r.onstop = function () { res(new Blob(parts, { type: type.split(';')[0] })); }; });
    r.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); }; r.start(500);
    return { dest: dest, stop: function () { if (r.state !== 'inactive') r.stop(); return end; } };
  }

  // the good way: every frame is drawn and encoded one after another, so a slow computer gets the same smooth film
  function codecs(W, H) {
    if (!w.VideoEncoder || !w.AudioEncoder) return Promise.resolve(null);
    var pick = function (list, test) { return list.reduce(function (p, c) { return p.then(function (r) { return r || test(c).then(function (s) { return s.supported ? c : null; }, function () { return null; }); }); }, Promise.resolve(null)); };
    return Promise.all([
      pick([['avc1.640028', 'avc'], ['avc1.64002a', 'avc'], ['avc1.4d0028', 'avc'], ['avc1.42e028', 'avc'], ['vp09.00.40.08', 'vp9']], function (c) { return VideoEncoder.isConfigSupported(vconf(c[0], W, H)); }),
      pick([['mp4a.40.2', 'aac'], ['opus', 'opus']], function (c) { return AudioEncoder.isConfigSupported(aconf(c[0])); })
    ]).then(function (r) { return r[0] && r[1] ? { v: r[0], a: r[1] } : null; });
  }
  function vconf(c, W, H) { return { codec: c, width: W, height: H, bitrate: 7e6, framerate: 30, latencyMode: 'quality' }; }
  function aconf(c) { return { codec: c, sampleRate: RATE, numberOfChannels: 2, bitrate: 160000 }; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function render(o, C, base, progress, stopped) {
    if (!w.Mp4Muxer) await script(base + 'mp4-muxer.js');
    var AC = w.OfflineAudioContext || w.webkitOfflineAudioContext, W = o.image.width, H = o.image.height, len = 0, err = null, show, ac, S, i, n, vf, FPS = o.fps || 30;
    show = new Friend(Object.assign({}, o, { canvas: null, sound: null })); len = show.length; ac = new AC(2, Math.ceil(len * RATE), RATE);
    show.sound = S = Sound(ac, 0, rng(o.seed + 5)); await show.ready;
    var M = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), fastStart: 'in-memory', firstTimestampBehavior: 'offset', video: { codec: C.v[1], width: W, height: H, frameRate: FPS }, audio: { codec: C.a[1], sampleRate: RATE, numberOfChannels: 2 } });
    var ve = new VideoEncoder({ output: function (c, m) { M.addVideoChunk(c, m); }, error: function (e) { err = e; } }), ae = new AudioEncoder({ output: function (c, m) { M.addAudioChunk(c, m); }, error: function (e) { err = e; } });
    ve.configure(vconf(C.v[0], W, H)); ae.configure(aconf(C.a[0])); n = Math.floor(len * FPS);
    for (i = 0; i < n; i++) {
      if (stopped && stopped()) { ve.close(); ae.close(); return null; } if (err) throw err;
      if (i) { show.step(1 / FPS / 2); show.step(1 / FPS / 2); } show.draw();
      vf = new VideoFrame(show.out, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
      while (ve.encodeQueueSize > 3) await wait(4); if (i % 6 === 0) { progress(i / n * 0.96); await wait(0); }
    }
    await ve.flush(); var buf = await ac.startRendering(), step = 4800, L = buf.getChannelData(0), R = buf.getChannelData(1), top = 0.01, vol;
    for (i = 0; i < L.length; i++) top = Math.max(top, Math.abs(L[i]), Math.abs(R[i])); vol = Math.min(1.3, 0.86 / top); for (i = 0; i < L.length; i++) { L[i] *= vol; R[i] *= vol; }
    for (i = 0; i < buf.length; i += step) { var m = Math.min(step, buf.length - i), pcm = new Float32Array(m * 2); pcm.set(L.subarray(i, i + m), 0); pcm.set(R.subarray(i, i + m), m); var ad = new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / RATE), data: pcm }); ae.encode(ad); ad.close(); }
    await ae.flush(); if (err) throw err; ve.close(); ae.close(); M.finalize(); progress(1);
    return new Blob([M.target.buffer], { type: 'video/mp4' });
  }

  // the dance floor on its own, for the page around the film
  function floorOf(cv, beat, W, H, dpr) {
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); var x = cv.getContext('2d'); x.scale(dpr, dpr); x.translate(0, 8);
    Party.prototype.tiles.call({ vw: W, vh: W > 700 ? H + 0.1 : H * 9, floor: W > 700 ? 0.1 : H * 8, day: false }, x, beat + 0.55, 0, false);
  }

  return { Friend: Friend, frame: frame, cut: cutProfile, greeting: greeting, Sound: Sound, rng: rng, pickLang: pickLang, known: known, voices: voices, pack: pack, live: live, codecs: codecs, render: render, mime: mime, script: script, floor: floorOf };
});
