/*! letterflock v1.0.0 · MIT License
 *  The letters of your page take off like a flock of starlings,
 *  write your message, and fly back home.
 *  No dependencies. No DOM changes: originals are hidden with the CSS Custom Highlight API.
 */
const factory = function (w) {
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
  function easeInOut(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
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
  function lum(c) {
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function contrast(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function defaultText(now) {
    now = now || new Date();
    var y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    return 'HAPPY NEW YEAR|' + y;
  }

  /* ------------------------------------------------------------------ page reading */
  // on tall screens a long line is split at a space when that makes the letters clearly bigger
  function wrapForScreen(lines, vw, vh) {
    function size(ls) {
      var widest = Math.max.apply(null, ls.map(function (l) { return l.length; }));
      return Math.min(vw * 0.84 / (widest * 0.7), vh * 0.46 / (ls.length * 1.08));
    }
    var cur = lines.slice();
    for (var guard = 0; guard < 3; guard++) {
      var bi = -1, bl = 0;
      cur.forEach(function (l, i) { if (l.indexOf(' ') > 0 && l.length > bl) { bl = l.length; bi = i; } });
      if (bi < 0) break;
      var l = cur[bi], mid = l.length / 2, at = -1;
      for (var k = 0; k < l.length; k++) if (l[k] === ' ' && (at < 0 || Math.abs(k - mid) < Math.abs(at - mid))) at = k;
      var next = cur.slice(0, bi).concat([l.slice(0, at).trim(), l.slice(at + 1).trim()], cur.slice(bi + 1));
      if (size(next) > size(cur) * 1.3) cur = next; else break;
    }
    return cur;
  }

  function pageBackground() {
    var els = [d.body, d.documentElement];
    for (var i = 0; i < els.length; i++) {
      if (!els[i]) continue;
      var c = parseColor(getComputedStyle(els[i]).backgroundColor);
      if (c && c.a > 0.5) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }

  function harvest(rootEl, opt) {
    var vw = w.innerWidth, vh = w.innerHeight;
    var styleCache = new Map();
    var letters = [], offscreen = [];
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
      if (ok && (cs.visibility !== 'visible' || parseFloat(cs.opacity) === 0)) ok = false;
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
    function parentOf(e) { return e.parentElement || (e.getRootNode && e.getRootNode().host) || null; }
    function clipOf(el) {
      if (!el || el === d.documentElement || el === d.body) return null;
      if (clipCache.has(el)) return clipCache.get(el);
      var cs = getComputedStyle(el), own = null;
      var cuts = cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || (cs.clip && cs.clip !== 'auto') || (cs.clipPath && cs.clipPath !== 'none');
      if (cuts) { var r = el.getBoundingClientRect(); own = { l: r.left, t: r.top, r: r.right, b: r.bottom }; }
      var up = cs.position === 'fixed' ? null : clipOf(parentOf(el));
      var res = own && up ? { l: Math.max(own.l, up.l), t: Math.max(own.t, up.t), r: Math.min(own.r, up.r), b: Math.min(own.b, up.b) } : (own || up);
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
      if (!inView) { if (offscreen.length < 400) offscreen.push(node); continue; }
      var clip = clipOf(el);
      if (clip && (clip.r - clip.l < 2 || clip.b - clip.t < 2)) continue;
      var prevSpace = true;
      for (var i = 0; i < text.length; i++) {
        var cp = text.codePointAt(i), len = cp > 0xffff ? 2 : 1, ch = text.substr(i, len);
        if (/\s/.test(ch)) { prevSpace = true; i += len - 1; continue; }
        if (/[\u0300-\u036f\u200b-\u200f\ufe0f]/.test(ch)) { i += len - 1; continue; }
        range.setStart(node, i); range.setEnd(node, i + len);
        var rects = range.getClientRects();
        var r = rects[0];
        var startSpace = prevSpace; prevSpace = false;
        i += len - 1;
        if (!r || r.width < 0.5 || r.height < 3) continue;
        if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
        if (clip) {
          var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
          if (cx < clip.l || cx > clip.r || cy < clip.t || cy > clip.b) continue;
        }
        var disp = ch;
        if (st.transform === 'uppercase') disp = ch.toUpperCase();
        else if (st.transform === 'lowercase') disp = ch.toLowerCase();
        else if (st.transform === 'capitalize' && startSpace) disp = ch.toUpperCase();
        letters.push({ node: node, off: i - len + 1, len: len, ch: ch, disp: disp, st: st,
          x: r.left, y: r.top, w: r.width, h: r.height });
        if (++scanned > opt.scanLimit) break;
      }
      if (scanned > opt.scanLimit) break;
    }
    return { letters: letters, offscreen: offscreen, vw: vw, vh: vh, shadows: shadows };
  }

  // Look for one character outside the viewport (used when the screen has no such letter)
  function findOffscreen(nodes, want, styleOf) {
    var range = d.createRange();
    for (var n = 0; n < nodes.length; n++) {
      var node = nodes[n], t = node.data;
      for (var i = 0; i < t.length; i++) {
        var c = t[i];
        if (c.toUpperCase() !== want) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        var r = range.getClientRects()[0];
        if (!r || r.width < 0.5) continue;
        var st = styleOf(node.parentElement);
        if (!st) continue;
        return { node: node, off: i, len: 1, ch: c, disp: c, st: st, x: r.left, y: r.top, w: r.width, h: r.height, far: true };
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------ sprites */
  var measureCtx = null;
  function mctx() {
    if (!measureCtx) measureCtx = d.createElement('canvas').getContext('2d');
    return measureCtx;
  }
  function metrics(font, ch) {
    var c = mctx(); c.font = font;
    var m = c.measureText(ch);
    var size = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)[1]);
    var asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    if (!(asc > 0)) { asc = size * 0.86; desc = size * 0.24; }
    return { w: m.width, asc: asc, desc: desc, size: size };
  }
  // fx, fy: sub-pixel phase (device px) so a letter at home lands exactly on the original glyph
  function makeSprite(font, color, ch, dpr, halo, fx, fy) {
    var mt = metrics(font, ch);
    var padD = Math.ceil((mt.size * 0.3 + 2) * dpr);
    var ascD = Math.ceil(mt.asc * dpr);
    var c = d.createElement('canvas');
    c.width = Math.max(1, Math.ceil(mt.w * dpr) + padD * 2 + 1);
    c.height = Math.max(1, ascD + Math.ceil(mt.desc * dpr) + padD * 2 + 1);
    var x = c.getContext('2d');
    var oxD = padD + (fx || 0), oyD = padD + ascD + (fy || 0);
    x.scale(dpr, dpr);
    x.font = font; x.textBaseline = 'alphabetic'; x.fillStyle = color;
    if (halo) { x.shadowColor = halo; x.shadowBlur = Math.max(2, mt.size * 0.12) * dpr; }
    x.fillText(ch, oxD / dpr, oyD / dpr);
    return { c: c, w: c.width / dpr, h: c.height / dpr, oxD: oxD, oyD: oyD, asc: mt.asc, pad: padD / dpr, adv: mt.w };
  }
  function makeGlow(sprite, color, size) {
    var blur = Math.max(6, size * 0.22);
    var c = d.createElement('canvas');
    var extra = Math.ceil(blur * 2);
    c.width = sprite.c.width + extra * 2; c.height = sprite.c.height + extra * 2;
    var x = c.getContext('2d');
    x.shadowColor = color; x.shadowBlur = blur * (sprite.c.width / sprite.w);
    x.shadowOffsetX = 0; x.shadowOffsetY = 0;
    x.drawImage(sprite.c, extra, extra);
    return { c: c, extra: extra };
  }

  /* ------------------------------------------------------------------ flow field */
  function makeField(rand, vw, vh) {
    var L = Math.min(vw, vh), terms = [];
    for (var k = 0; k < 5; k++) {
      var ang = rand() * Math.PI * 2, wl = L * (0.55 + rand() * 0.9);
      terms.push({ kx: Math.cos(ang) * 2 * Math.PI / wl, ky: Math.sin(ang) * 2 * Math.PI / wl,
        w: 0.25 + rand() * 0.7, p: rand() * 6.283, a: (0.6 + rand() * 0.8) * wl / (2 * Math.PI) });
    }
    return function (x, y, t, out) {
      var dx = 0, dy = 0;
      for (var i = 0; i < terms.length; i++) {
        var q = terms[i], cs = Math.cos(q.kx * x + q.ky * y + q.w * t + q.p) * q.a;
        dx += cs * q.kx; dy += cs * q.ky;
      }
      out[0] = dy; out[1] = -dx;   // curl: divergence-free swirl
      return out;
    };
  }

  /* ------------------------------------------------------------------ sound (WebAudio, synthesized) */
  // ctx: optional (Offline)AudioContext to render into, offset: where show time 0 sits on its clock
  function Sound(ctx, offset) {
    var AC = w.AudioContext || w.webkitAudioContext;
    if (!ctx && !AC) return null;
    var ac = ctx || new AC(), own = !ctx, master = ac.createGain(), comp = ac.createDynamicsCompressor();
    var base = ctx ? (offset || 0) : ac.currentTime;
    function at(t) { return base + t; }
    master.gain.value = 0.55; master.connect(comp); comp.connect(ac.destination);
    var noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = noise.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    var api = { ac: ac, ticks: 0, lastTick: 0 };
    api.flutter = function (t0, dur) {
      var src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.6;
      var g = ac.createGain(); g.gain.value = 0;
      var am = ac.createGain(); am.gain.value = 0.5;
      var lfo = ac.createOscillator(); lfo.frequency.value = 13; var lg = ac.createGain(); lg.gain.value = 0.5;
      lfo.connect(lg); lg.connect(am.gain);
      src.connect(bp); bp.connect(am); am.connect(g); g.connect(master);
      var T = at(t0);
      g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(0.22, T + 0.9);
      g.gain.setValueAtTime(0.22, T + dur - 1.2); g.gain.linearRampToValueAtTime(0, T + dur);
      bp.frequency.setValueAtTime(900, T); bp.frequency.linearRampToValueAtTime(1900, T + dur * 0.5); bp.frequency.linearRampToValueAtTime(1100, T + dur);
      lfo.frequency.setValueAtTime(9, T); lfo.frequency.linearRampToValueAtTime(16, T + 1.2);
      src.start(T); lfo.start(T); src.stop(T + dur + 0.1); lfo.stop(T + dur + 0.1);
    };
    api.chime = function (t0) {
      var notes = [1046.5, 1318.5, 1568, 1975.5, 2637];
      notes.forEach(function (f, n) {
        [1, 2.01, 2.76, 5.4].forEach(function (ratio, j) {
          var o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine'; o.frequency.value = f * ratio;
          var T = at(t0) + n * 0.07, peak = [0.09, 0.035, 0.025, 0.01][j];
          g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(peak, T + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, T + [2.6, 1.6, 1.1, 0.5][j]);
          o.connect(g); g.connect(master); o.start(T); o.stop(T + 2.8);
        });
      });
    };
    api.tick = function (t) {
      var now = own ? Math.max(ac.currentTime, at(t)) : at(t);
      if (now - api.lastTick < 0.028) return;
      api.lastTick = now;
      var src = ac.createBufferSource(); src.buffer = noise;
      var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500 + Math.random() * 2500;
      var g = ac.createGain();
      g.gain.setValueAtTime(0.06 + Math.random() * 0.05, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      src.connect(hp); hp.connect(g); g.connect(master);
      src.start(now, Math.random() * 1.5, 0.05);
    };
    api.close = function () { if (own) setTimeout(function () { try { ac.close(); } catch (e) {} }, 3000); };
    return api;
  }

  /* ------------------------------------------------------------------ the show */
  var active = null;

  function play(options) {
    if (!d || !w) return Promise.resolve(false);
    if (active) return active.promise;
    var o = Object.assign({
      text: defaultText(),
      root: d.body,
      maxLetters: 0,          // 0 = auto by screen size
      scanLimit: 9000,
      sound: false,
      seed: (Math.random() * 1e9) | 0,
      manual: false,          // true: you call .step(dt) yourself (video capture)
      origin: null,           // {x, y} where the flock starts to lift off (e.g. a click)
      veil: 0.78,             // how much the page fades behind the message
      hold: 2.2,              // seconds the message stays
      pull: 0.9,              // how tightly the flock keeps together
      credit: true,           // a small "LetterFlock" link in the corner while the message is shown
      audioContext: null,     // render the sound into this (Offline)AudioContext instead of the speakers
      audioOffset: 0,         // ...starting at this time on its clock
      onDone: null
    }, options || {});
    // without the Custom Highlight API the originals can't be hidden: show the calm version instead
    var canHide = !!(w.CSS && CSS.highlights && w.Highlight);
    var reduced = !canHide || !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);

    var show = new Show(o, reduced);
    if (!show.ok) return Promise.resolve(false);
    active = show;
    return show.promise;
  }

  function stop() { if (active) active.skip(); }

  function Show(o, reduced) {
    var self = this;
    this.o = o; this.reduced = reduced;
    this.rand = rng(o.seed);
    var dpr = this.dpr = Math.min(2, w.devicePixelRatio || 1);
    var H = harvest(o.root || d.body, o);
    if (H.letters.length < 12) { this.ok = false; return; }
    this.vw = H.vw; this.vh = H.vh; this.shadows = H.shadows;
    this.u = Math.min(this.vw, this.vh) / 900;
    this.bg = pageBackground();
    this.ok = true;
    this.promise = new Promise(function (res) { self.resolve = res; });

    // how many letters can fly
    var auto = Math.round(clamp(this.vw * this.vh / 380, 600, 3200) * ((w.navigator && navigator.hardwareConcurrency) <= 2 ? 0.6 : 1));
    var cap = o.maxLetters || auto;

    // message plan first (its letters must fly)
    var lines = String(o.text || defaultText()).toUpperCase().split('|').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) lines = defaultText().split('|');
    lines = wrapForScreen(lines, this.vw, this.vh);
    var byChar = {};
    H.letters.forEach(function (L, idx) {
      var k = L.disp.toUpperCase();
      (byChar[k] = byChar[k] || []).push(idx);
    });
    var used = {}, usedLook = {}, msg = [];
    var bgc = this.bg, rand = this.rand;
    var styleCache = new Map();
    function styleOfEl(el) {
      if (!el) return null;
      if (styleCache.has(el)) return styleCache.get(el);
      var cs = getComputedStyle(el), color = parseColor(cs.color), size = parseFloat(cs.fontSize);
      var s = color && color.a > 0.35 && size >= 7 ? { size: size, family: cs.fontFamily, weight: cs.fontWeight, style: cs.fontStyle,
        font: [cs.fontStyle, cs.fontWeight, size + 'px', cs.fontFamily].join(' '), color: cs.color, rgb: color, transform: cs.textTransform } : null;
      styleCache.set(el, s); return s;
    }
    // the most common look on the page, for letters we must invent
    var looks = {};
    H.letters.forEach(function (L) { var k = L.st.font + '|' + L.st.color; looks[k] = (looks[k] || 0) + 1; });
    var commonLook = Object.keys(looks).sort(function (a, b) { return looks[b] - looks[a]; })[0];
    var commonSt = null;
    for (var q = 0; q < H.letters.length; q++) { var LL = H.letters[q]; if (LL.st.font + '|' + LL.st.color === commonLook) { commonSt = LL.st; break; } }

    lines.forEach(function (line, li) {
      for (var ci = 0; ci < line.length; ci++) {
        var c = line[ci];
        if (c === ' ') { msg.push({ space: true, line: li }); continue; }
        var cands = byChar[c] || [], best = -1, bestScore = -1e9;
        for (var j = 0; j < cands.length; j++) {
          var idx = cands[j];
          if (used[idx]) continue;
          var L = H.letters[idx];
          var look = L.st.family + '|' + L.st.weight + '|' + L.st.color;
          var sc = Math.min(L.st.size, 40) / 40 * 2                         // bigger glyphs scale up nicer
            + (L.disp === c ? 2.5 : 0)                                       // exact case
            + (usedLook[look] ? -1.2 * usedLook[look] : 1.2)                 // ransom-note variety
            + (contrast(L.st.rgb, bgc) > 2.4 ? 1.5 : -4)                    // must read on the veil
            + rand() * 1.4;
          if (sc > bestScore) { bestScore = sc; best = idx; }
        }
        var item;
        if (best >= 0) {
          used[best] = true;
          var LB = H.letters[best];
          var lk = LB.st.family + '|' + LB.st.weight + '|' + LB.st.color;
          usedLook[lk] = (usedLook[lk] || 0) + 1;
          item = { li: best, ch: c, line: li };
        } else {
          var far = findOffscreen(H.offscreen, c, styleOfEl);
          if (far) { H.letters.push(far); item = { li: H.letters.length - 1, ch: c, line: li }; used[H.letters.length - 1] = true; }
          else {
            var st0 = commonSt || H.letters[0].st;
            H.letters.push({ node: null, ch: c, disp: c, st: st0, x: rand() * H.vw, y: -st0.size * 2 - rand() * 80, w: st0.size * 0.6, h: st0.size * 1.2, synthetic: true });
            item = { li: H.letters.length - 1, ch: c, line: li }; used[H.letters.length - 1] = true;
          }
        }
        msg.push(item);
      }
    });

    // choose the flock: all message letters + a sample of the rest, bigger letters first
    var rest = [];
    for (var i = 0; i < H.letters.length; i++) if (!used[i]) rest.push(i);
    if (rest.length > cap) {
      rest.forEach(function (idx) { var L = H.letters[idx]; L._k = rand() * (0.6 + Math.min(L.st.size, 48) / 48); });
      rest.sort(function (a, b) { return H.letters[b]._k - H.letters[a]._k; });
      rest.length = cap;
    }
    var pick = rest.concat(Object.keys(used).map(Number));

    // build flying letters
    var sprites = new Map(), self2 = this;
    function sprite(font, color, ch, halo, fx, fy) {
      var key = font + '|' + color + '|' + ch + '|' + (halo || '') + '|' + (fx || 0) + '|' + (fy || 0);
      var s = sprites.get(key);
      if (!s) { s = makeSprite(font, color, ch, dpr, halo, fx, fy); sprites.set(key, s); }
      return s;
    }
    var lightPage = lum(this.bg) > 0.5;
    this.birds = [];
    this._liMap = new Map();
    var msgIndex = {};
    msg.forEach(function (m, k) { if (!m.space) msgIndex[m.li] = k; });
    var hlRanges = [];
    if (reduced) pick = Object.keys(used).map(Number);
    for (var p = 0; p < pick.length; p++) {
      var L2 = H.letters[pick[p]];
      var halo = null;
      if (contrast(L2.st.rgb, this.bg) < 1.6) halo = lightPage ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.35)';
      // glyph origin in device pixels, and its sub-pixel phase in quarters
      // browsers place the baseline at the box top + the font ascent rounded to whole pixels
      // text is drawn with sub-pixel x but a baseline snapped to whole device pixels
      var gx = L2.x * dpr, gy = Math.round((L2.y + Math.round(metrics(L2.st.font, L2.disp).asc)) * dpr);
      var qx = Math.round((gx - Math.floor(gx)) * 4) / 4;
      var sp = sprite(L2.st.font, L2.st.color, L2.disp, halo, qx % 1, 0);
      var X0 = Math.floor(gx) + (qx >= 1 ? 1 : 0) - (sp.oxD - (qx % 1)), Y0 = gy - sp.oyD;
      var range = null;
      if (L2.node && !reduced) {
        range = d.createRange();
        range.setStart(L2.node, L2.off); range.setEnd(L2.node, L2.off + L2.len);
        hlRanges.push(range);
      }
      var hx = (X0 + sp.c.width / 2) / dpr, hy = (Y0 + sp.c.height / 2) / dpr;   // home centre of the sprite
      var b = {
        L: L2, sp: sp, range: range, hx: hx, hy: hy, x: hx, y: hy, vx: 0, vy: 0, a: 0, s: 1, z: 0,
        alpha: L2.far || L2.synthetic ? 0 : 1, landed: false, msg: msgIndex[pick[p]],
        launch: 0, ph: this.rand() * 6.283, zw: 0.4 + this.rand() * 0.9, r0: this.rand(),
        cr: Math.sqrt(this.rand()), ca: this.rand() * 6.283
      };
      this.birds.push(b);
      this._liMap.set(pick[p], b);
    }
    this.hlRanges = hlRanges;

    // message layout
    this.layout(msg, lines, sprite);
    this.msg = msg;

    // timeline
    var hold = o.hold;
    this.T = { lift: 0.55, flockEnd: 4.4, formDur: 1.15, hold: hold };
    this.T.formStart = this.T.flockEnd;
    this.T.holdStart = this.T.formStart + this.T.formDur + 0.15;
    this.T.home = this.T.holdStart + hold;
    this.T.end = this.T.home + 4.2;
    if (reduced) { this.T = { lift: 0, flockEnd: 0, formStart: 0, formDur: 0.01, holdStart: 0.3, hold: 2.5, home: 2.8, end: 3.3 }; }

    // launch wave from origin (click) or from the top centre
    var ox = o.origin ? o.origin.x : this.vw / 2, oy = o.origin ? o.origin.y : -this.vh * 0.1;
    var maxD = Math.hypot(Math.max(ox, this.vw - ox), Math.max(oy, this.vh - oy)) || 1;
    for (var n = 0; n < this.birds.length; n++) {
      var bb = this.birds[n];
      var dist = Math.hypot(bb.hx - ox, bb.hy - oy) / maxD;
      bb.launch = this.T.lift + dist * 1.15 + this.rand() * 0.14;
      if (bb.L.far || bb.L.synthetic) bb.launch = this.T.lift + 0.8 + this.rand() * 0.6;
    }

    this.field = makeField(this.rand, this.vw, this.vh);
    this.t = 0; this.raf = 0; this.done = false; this.landedCount = 0;
    this.sound = (o.sound && !reduced) ? Sound(o.audioContext, o.audioOffset) : null;
    this.mount();
    this.draw();                       // same frame as hiding the originals: no flicker
    if (!o.manual) this.loop();
    this.controller = { step: function (dt) { self.step(dt); self.draw(); return !self.done; }, skip: function () { self.skip(); } };
    if (o.manual) this.promise.controller = this.controller;
  }

  Show.prototype.layout = function (msg, lines, sprite) {
    var vw = this.vw, vh = this.vh, ctx = mctx(), dpr = this.dpr;
    // width of each line at 100px, every letter in its own font
    var lineW = lines.map(function () { return 0; }), gap = 0.06;
    var self = this;
    msg.forEach(function (m) {
      var ref = m.space ? null : self.birdsFor(m.li);
      var adv;
      if (m.space) adv = 32;
      else {
        var st = ref.L.st;
        ctx.font = (st.style || 'normal') + ' ' + st.weight + ' 100px ' + st.family;
        adv = ctx.measureText(m.ch).width;
      }
      m.adv100 = adv;
      lineW[m.line] += adv + (m.space ? 0 : 100 * gap);
    });
    var widest = Math.max.apply(null, lineW) || 1;
    var S = Math.min(vw * 0.84 / widest * 100, vh * 0.46 / (lines.length * 1.08));
    S = clamp(S, 28, 300);
    var blockH = lines.length * S * 1.08;
    var top = vh * 0.46 - blockH / 2;
    var cursor = lines.map(function (_, li) { return (vw - lineW[li] * S / 100) / 2; });
    this.S = S;
    msg.forEach(function (m) {
      if (m.space) { cursor[m.line] += m.adv100 * S / 100; return; }
      var b = self.birdsFor(m.li), st = b.L.st;
      var font = (st.style || 'normal') + ' ' + st.weight + ' ' + S + 'px ' + st.family;
      var big = sprite(font, st.color, m.ch, contrast(st.rgb, self.bg) < 2.4 ? (lum(self.bg) > 0.5 ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.45)') : null);
      var baseline = top + S * 0.86 + m.line * S * 1.08;
      var left = cursor[m.line];
      cursor[m.line] += m.adv100 * S / 100 + S * gap;
      b.big = big;
      b.glow = makeGlow(big, st.color, S);
      b.morph = b.L.disp !== m.ch;              // lower-case letter becomes upper-case in flight
      b.tx = left - big.oxD / dpr + big.w / 2;
      b.ty = baseline - big.oyD / dpr + big.h / 2;
      b.ts = 1;                                  // big sprite drawn at 1 when it arrives
      b.k0 = b.sp.w / big.w;                     // big sprite scale that matches the small glyph
      b.order = m.line * 100 + (left / vw) * 99;
    });
    this.msgCenter = { x: vw / 2, y: top + blockH / 2, w: widest * S / 100, h: blockH };
  };

  Show.prototype.birdsFor = function (li) { return this._liMap.get(li) || null; };

  Show.prototype.mount = function () {
    var self = this;
    var c = this.canvas = d.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:' + this.vw + 'px;height:' + this.vh + 'px;pointer-events:none;z-index:2147483647;contain:strict;';
    c.width = Math.round(this.vw * this.dpr); c.height = Math.round(this.vh * this.dpr);
    this.ctx = c.getContext('2d');
    d.documentElement.appendChild(c);

    // hide the originals without touching the DOM
    this.hl = null;
    if (w.CSS && CSS.highlights && w.Highlight) {
      this.style = d.createElement('style');
      this.style.textContent = '::highlight(' + HL + '){color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;}';
      d.head.appendChild(this.style);
      // shadow roots need the rule too; adoptedStyleSheets leaves their DOM untouched
      this.adopted = [];
      if (this.shadows && this.shadows.length && w.CSSStyleSheet && 'adoptedStyleSheets' in Document.prototype) {
        try {
          var sheet = new CSSStyleSheet();
          sheet.replaceSync(this.style.textContent);
          for (var si = 0; si < this.shadows.length; si++) {
            var sr = this.shadows[si];
            sr.adoptedStyleSheets = sr.adoptedStyleSheets.concat([sheet]);
            this.adopted.push(sr);
          }
          this.sheet = sheet;
        } catch (e) {}
      }
      this.hl = new Highlight();
      for (var i = 0; i < this.hlRanges.length; i++) this.hl.add(this.hlRanges[i]);
      CSS.highlights.set(HL, this.hl);
    }

    // during the show the page should not scroll under the letters
    this.block = function (e) {
      if (e.type === 'keydown') {
        if (e.key === 'Escape') { self.skip(); return; }
        if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(e.key)) return;
      }
      if (e.cancelable) e.preventDefault();
    };
    this.onDown = function (e) { if (self.creditEl && e.target === self.creditEl) return; self.skip(); };
    this.onResize = function () { self.finish(); };
    this.onVis = function () { if (d.hidden) self.finish(); };
    w.addEventListener('wheel', this.block, { passive: false, capture: true });
    w.addEventListener('touchmove', this.block, { passive: false, capture: true });
    w.addEventListener('keydown', this.block, { capture: true });
    w.addEventListener('pointerdown', this.onDown, { capture: true, passive: true });
    w.addEventListener('resize', this.onResize);
    d.addEventListener('visibilitychange', this.onVis);

    if (this.o.credit) {
      var a = this.creditEl = d.createElement('a'), dark = lum(this.bg) < 0.5;
      a.href = HOME; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '\u2726 LetterFlock';
      a.style.cssText = 'all:initial;position:fixed;right:14px;bottom:12px;z-index:2147483647;cursor:pointer;opacity:0;transition:opacity .5s;' +
        'font:600 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.03em;padding:7px 9px;border-radius:7px;' +
        'color:' + (dark ? 'rgba(255,255,255,.72)' : 'rgba(0,0,0,.6)') + ';background:' + (dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)') + ';';
      d.documentElement.appendChild(a);
    }

    if (this.sound) {
      this.sound.flutter(this.T.lift, this.T.formStart + 0.6 - this.T.lift);
      this.sound.chime(this.T.holdStart - 0.12);
    }
  };

  Show.prototype.loop = function () {
    var self = this, last = 0;
    var f = function (now) {
      if (self.done) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      self.step(dt); self.draw();
      if (!self.done) self.raf = w.requestAnimationFrame(f);
    };
    this.raf = w.requestAnimationFrame(f);
  };

  Show.prototype.skip = function () {
    if (this.done || this.skipping) return;
    this.skipping = true;
    var t = this.t;
    for (var i = 0; i < this.birds.length; i++) {
      var b = this.birds[i];
      if (b.landed) continue;
      if (b.ret0 === undefined) { b.ret0 = t; b.retDur = 0.55 + this.rand() * 0.2; b.rx = b.x; b.ry = b.y; b.ra = b.a; b.rs = b.s; b.bend = 0; }
      else b.retDur = Math.min(b.retDur, Math.max(0.3, t - b.ret0 + 0.35));
    }
    this.T.end = t + 1.0;
  };

  Show.prototype.step = function (dt) {
    if (this.done) return;
    var T = this.T, t = (this.t += dt), u = this.u, rand = this.rand;
    var vw = this.vw, vh = this.vh, field = this.field, fv = [0, 0];
    var mc = this.msgCenter, i, b;

    if (this.creditEl) {
      var on = t > T.holdStart - 0.2 && t < T.home + 0.4;
      if (on !== this.creditOn) { this.creditOn = on; this.creditEl.style.opacity = on ? '1' : '0'; }
    }

    if (this.reduced) {
      // no flight: the message just fades in over the page and out again
      var al = smooth(t / 0.3) * (1 - smooth((t - T.home) / 0.4));
      for (i = 0; i < this.birds.length; i++) {
        b = this.birds[i]; b.x = b.tx; b.y = b.ty; b.a = 0; b.s = 1; b.form = 1; b.alpha = al;
      }
      if (t >= T.end) this.finish();
      return;
    }

    // the centre of the murmuration wanders around the screen
    var ax = vw * (0.5 + 0.26 * Math.sin(t * 0.61 + 1.3) + 0.08 * Math.sin(t * 1.7));
    var ay = vh * (0.42 + 0.2 * Math.sin(t * 0.83 + 0.4) + 0.05 * Math.cos(t * 2.1));
    var speed = 230 * u * (0.9 + 0.3 * Math.sin(t * 0.7));
    var pull = this.o.pull;
    var cloudW = vw * (0.2 + 0.07 * Math.sin(t * 0.47)), cloudH = vh * (0.13 + 0.05 * Math.cos(t * 0.71));
    var cloudR = Math.sin(t * 0.3) * 0.6, cosR = Math.cos(cloudR), sinR = Math.sin(cloudR);

    for (i = 0; i < this.birds.length; i++) {
      b = this.birds[i];
      if (b.landed) continue;
      var isMsg = b.msg !== undefined;

      // time to go home?
      if (b.ret0 === undefined) {
        var homeAt = T.home + (isMsg ? 0.5 + (b.order || 0) / 420 : (1 - b.r0) * 0.9);
        if (t >= homeAt) {
          b.ret0 = t; b.retDur = (isMsg ? 1.35 : 1.1) + rand() * 0.5;
          b.rx = b.x; b.ry = b.y; b.ra = b.a; b.rs = b.s; b.rf = b.form || 0;
          b.bend = (rand() - 0.5) * 0.7;
        }
      }
      if (b.ret0 !== undefined) {
        var k = clamp((t - b.ret0) / b.retDur, 0, 1), e = easeInOut(k);
        var mx = (b.rx + b.hx) / 2, my = (b.ry + b.hy) / 2;
        var cx = mx - (b.hy - b.ry) * b.bend, cy = my + (b.hx - b.rx) * b.bend;
        var e1 = 1 - e;
        b.x = e1 * e1 * b.rx + 2 * e1 * e * cx + e * e * b.hx;
        b.y = e1 * e1 * b.ry + 2 * e1 * e * cy + e * e * b.hy;
        b.a = b.ra * (1 - e);
        b.s = lerp(b.rs, 1, e) + Math.sin(k * Math.PI) * 0.05;
        if (k >= 1) b.s = 1;
        b.z = lerp(b.z, 0, e);
        b.dim = (b.dim || 0) * (1 - e);
        if (isMsg) b.form = b.rf * (1 - easeInOut(clamp(k * 1.15, 0, 1)));
        if (b.L.far || b.L.synthetic) b.alpha = 1 - smooth((k - 0.55) / 0.45);
        if (k >= 1) {
          b.landed = true; this.landedCount++;
          if (this.hl && b.range) this.hl.delete(b.range);
          if (this.sound && !b.L.far && !b.L.synthetic) this.sound.tick(this.t);
        }
        continue;
      }

      // still on the page: a small shiver before take-off
      if (t < b.launch) {
        var shiver = smooth((t - (b.launch - 0.6)) / 0.6) * 0.8;
        b.x = b.hx + Math.sin(t * 47 + b.ph) * shiver;
        b.y = b.hy + Math.cos(t * 39 + b.ph) * shiver;
        continue;
      }
      if (!b.flying) {
        b.flying = true;
        b.vx = (rand() - 0.5) * 120 * u;
        b.vy = -(110 + rand() * 170) * u;
        b.va = (rand() - 0.5) * 3.2;
      }
      var age = t - b.launch;
      var gather = smooth(age / 1.1);

      // message letters swoop into place
      if (isMsg && t >= T.formStart) {
        var fk = clamp((t - T.formStart - (b.order || 0) / 260) / T.formDur, 0, 1);
        var fe = easeInOut(fk);
        if (!b.f0) { b.f0 = true; b.fx = b.x; b.fy = b.y; b.fa = b.a; b.fs = b.s; b.fz = b.z; b.fvx = b.vx; b.fvy = b.vy; }
        // carry the flight momentum into the swoop
        b.fx += b.fvx * dt * (1 - fe); b.fy += b.fvy * dt * (1 - fe);
        var bob = t > T.holdStart ? Math.sin(t * 2.2 + b.ph) * 2.5 * u : 0;
        b.x = lerp(b.fx, b.tx, fe);
        b.y = lerp(b.fy, b.ty, fe) + bob * smooth((t - T.holdStart) / 0.5);
        b.a = lerp(b.fa, Math.sin(t * 1.6 + b.ph) * 0.02, fe);
        b.s = lerp(b.fs, 1, fe);
        b.z = lerp(b.fz, 0, fe);
        b.form = fe;
        if (b.L.far || b.L.synthetic) b.alpha = Math.max(b.alpha, smooth(fk * 3));
        continue;
      }

      var tx, ty;
      if (t < T.formStart) {
        // a place inside the cloud: the cloud turns, stretches and breathes
        var rot = t * (0.15 + 0.5 * (1 - b.cr)) + b.ca, cr = b.cr * (1 + 0.25 * Math.sin(t * 0.9 + b.ph));
        var ox = Math.cos(rot) * cr * cloudW, oy = Math.sin(rot) * cr * cloudH;
        var px = ax + ox * cosR - oy * sinR, py = ay + ox * sinR + oy * cosR;
        if (b.r0 < 0.33) {
          // a part of the flock peels off and comes back, as real murmurations do
          var split = smooth(Math.sin(t * 0.9 + 0.6) * 1.4 - 0.2);
          px += split * vw * 0.22 * Math.sin(t * 0.5 + 2); py += split * vh * 0.18 * Math.cos(t * 0.65);
        }
        field(b.x, b.y, t * 0.55, fv);
        var fl = Math.hypot(fv[0], fv[1]) || 1;
        tx = fv[0] / fl * speed * 0.75 + (px - b.x) * pull;
        ty = fv[1] / fl * speed * 0.75 + (py - b.y) * pull;
      } else {
        // once the message is up the flock circles it, like starlings around a tower
        var rx = b.x - mc.x, ry = b.y - mc.y, rr = Math.hypot(rx, ry) || 1;
        var R = Math.max(mc.w * 0.56, Math.min(vw, vh) * 0.34) * (0.78 + b.r0 * 0.55);
        var tang = 150 * u * (b.r0 > 0.5 ? 1 : -1) * (0.7 + b.r0 * 0.6);
        field(b.x, b.y, t * 0.5, fv);
        tx = (-ry / rr) * tang + (rx / rr) * (R - rr) * 1.3 + fv[0] * 0.3;
        ty = (rx / rr) * tang + (ry / rr) * (R - rr) * 1.3 + fv[1] * 0.3;
      }
      var blend = 1 - Math.exp(-dt * (1.0 + 2.4 * gather));
      b.vx += (tx - b.vx) * blend * gather;
      b.vy += (ty - b.vy) * blend * gather + (1 - gather) * 40 * u * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      var heading = Math.atan2(b.vy, b.vx);
      if (heading > Math.PI / 2) heading -= Math.PI; else if (heading < -Math.PI / 2) heading += Math.PI;
      var aimA = heading * 0.55 + Math.sin(t * 3 + b.ph) * 0.12;
      b.a += (aimA - b.a) * (1 - Math.exp(-dt * 4)) * gather + (b.va || 0) * dt * (1 - gather);
      b.z = Math.sin(t * b.zw + b.ph) * gather;
      var after = t >= T.formStart ? smooth((t - T.formStart) / 0.8) : 0;
      b.s = (1 + 0.22 * b.z * gather) * (1 - 0.16 * after);
      b.dim = after;
      if (b.L.far || b.L.synthetic) b.alpha = smooth(age / 0.5);
    }

    if (t >= T.end || this.landedCount >= this.birds.length) this.finish();
  };

  Show.prototype.draw = function () {
    if (this.done) return;
    var x = this.ctx, T = this.T, t = this.t, dpr = this.dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, this.vw, this.vh);

    // veil: the page fades behind the message
    var v;
    if (!this.reduced) {
      v = 0.1 * smooth((t - T.lift) / 1.2)
        + (this.o.veil - 0.1) * smooth((t - T.formStart) / 1.0)
        - this.o.veil * smooth((t - T.home - 0.3) / 1.5);
    } else {
      v = this.o.veil * smooth(t / 0.3) - this.o.veil * smooth((t - T.home) / 0.4);
    }
    if (v > 0.002) {
      var bg = this.bg;
      x.fillStyle = 'rgba(' + bg.r + ',' + bg.g + ',' + bg.b + ',' + clamp(v, 0, 0.95).toFixed(3) + ')';
      x.fillRect(0, 0, this.vw, this.vh);
    }

    var birds = this.birds;
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < birds.length; i++) {
        var b = birds[i];
        if (b.landed) continue;
        var isMsg = b.msg !== undefined;
        if ((pass === 1) !== isMsg) continue;
        var f = isMsg ? (b.form || 0) : 0;
        var shade = b.flying && b.ret0 === undefined ? 0.8 + 0.2 * ((b.z || 0) + 1) / 2 : 1;
        var alpha = b.alpha * (1 - 0.45 * (b.dim || 0)) * lerp(shade, 1, f);
        if (alpha <= 0.01) continue;
        var ca = Math.cos(b.a || 0), sa = Math.sin(b.a || 0);
        x.setTransform(dpr * ca, dpr * sa, -dpr * sa, dpr * ca, dpr * b.x, dpr * b.y);
        if (!isMsg || f <= 0.001) {
          x.globalAlpha = alpha;
          var sw = b.sp.w * b.s, sh = b.sp.h * b.s;
          x.drawImage(b.sp.c, -sw / 2, -sh / 2, sw, sh);
          continue;
        }
        // message letter: grows from its glyph size to banner size, crisp big sprite takes over
        var g = lerp(1, 1 / b.k0, easeOut(f)) * b.s;           // scale relative to the original glyph
        var wBig = smooth((f - 0.06) / 0.28);
        if (wBig < 1) {
          x.globalAlpha = alpha * (1 - wBig);
          var sw0 = b.sp.w * g, sh0 = b.sp.h * g;
          x.drawImage(b.sp.c, -sw0 / 2, -sh0 / 2, sw0, sh0);
        }
        var bw = b.big.w * g * b.k0, bh = b.big.h * g * b.k0;
        if (f > 0.3 && t > T.formStart) {
          var hs = t - T.holdStart;
          var pulse = 0.5 + 0.5 * Math.sin(hs * 2.4 + (b.tx / this.vw) * 6);
          var sweepPos = (hs * 0.75) % 2.2 - 0.3;
          var sweep = Math.max(0, 1 - Math.abs(sweepPos - (b.tx / this.vw)) * 5);
          x.globalAlpha = alpha * smooth((f - 0.3) / 0.7) * (0.3 + 0.25 * pulse + 0.6 * sweep);
          var ge = b.glow.extra / (b.big.c.width / b.big.w) * g * b.k0;
          x.drawImage(b.glow.c, -bw / 2 - ge, -bh / 2 - ge, bw + ge * 2, bh + ge * 2);
        }
        if (wBig > 0) {
          x.globalAlpha = alpha * wBig;
          x.drawImage(b.big.c, -bw / 2, -bh / 2, bw, bh);
        }
      }
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
  };

  Show.prototype.finish = function () {
    if (this.done) return;
    this.done = true;
    if (this.raf) w.cancelAnimationFrame(this.raf);
    try { if (w.CSS && CSS.highlights) CSS.highlights.delete(HL); } catch (e) {}
    if (this.style && this.style.parentNode) this.style.parentNode.removeChild(this.style);
    if (this.adopted) {
      var sheet = this.sheet;
      this.adopted.forEach(function (sr) { try { sr.adoptedStyleSheets = sr.adoptedStyleSheets.filter(function (x) { return x !== sheet; }); } catch (e) {} });
    }
    if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
    if (this.creditEl && this.creditEl.parentNode) this.creditEl.parentNode.removeChild(this.creditEl);
    w.removeEventListener('wheel', this.block, { capture: true });
    w.removeEventListener('touchmove', this.block, { capture: true });
    w.removeEventListener('keydown', this.block, { capture: true });
    w.removeEventListener('pointerdown', this.onDown, { capture: true });
    w.removeEventListener('resize', this.onResize);
    d.removeEventListener('visibilitychange', this.onVis);
    if (this.sound) this.sound.close();
    active = null;
    if (typeof this.o.onDone === 'function') { try { this.o.onDone(); } catch (e) {} }
    this.resolve(true);
  };

  /* ------------------------------------------------------------------ triggers from the script tag */
  function typing(e) {
    var t = e.target;
    return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
  }
  function autoInit(el) {
    if (!el || !el.hasAttribute('data-when') && !el.hasAttribute('data-text')) return;
    var ds = el.dataset;
    var whenList = (ds.when || 'click').split(/[\s,]+/);
    var base = { text: ds.text || defaultText(), sound: ds.sound !== 'off' };
    if (ds.hold) base.hold = parseFloat(ds.hold);
    if (ds.veil) base.veil = parseFloat(ds.veil);
    if (ds.credit === 'off') base.credit = false;
    var until = ds.until;
    if (until && new Date() > new Date(until + 'T23:59:59')) return;
    var storeKey = 'letterflock:' + location.pathname + ':' + base.text;
    function once(tag) {
      try { var k = storeKey + ':' + tag + ':' + new Date().toDateString(); if (localStorage.getItem(k)) return false; localStorage.setItem(k, '1'); } catch (e) {}
      return true;
    }
    function go(extra) { play(Object.assign({}, base, extra || {})); }
    whenList.forEach(function (when) {
      if (when === 'load') {
        var start = function () { if (once('load')) setTimeout(function () { go({ sound: false }); }, parseFloat(ds.delay || '1200')); };
        if (d.readyState === 'complete') start(); else w.addEventListener('load', start);
      } else if (when === 'midnight') {
        var now = new Date(), ny = new Date(now.getFullYear() + 1, 0, 1);
        var ms = ny - now;
        if (ms < 8 * 86400000) setTimeout(function () { go({ text: 'HAPPY NEW YEAR|' + ny.getFullYear(), sound: false }); }, ms);
        if (now.getMonth() === 0 && now.getDate() <= 2) {
          var st = function () { if (once('newyear')) setTimeout(function () { go({ text: 'HAPPY NEW YEAR|' + now.getFullYear(), sound: false }); }, 1500); };
          if (d.readyState === 'complete') st(); else w.addEventListener('load', st);
        }
      } else if (when === 'konami') {
        var seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], pos = 0;
        w.addEventListener('keydown', function (e) {
          if (typing(e)) return;
          var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
          pos = k === seq[pos] ? pos + 1 : (k === seq[0] ? 1 : 0);
          if (pos === seq.length) { pos = 0; go(); }
        });
      } else if (when === 'click') {
        d.addEventListener('click', function (e) {
          var t = e.target && e.target.closest && e.target.closest('[data-letterflock]');
          if (!t) return;
          e.preventDefault();
          var txt = t.getAttribute('data-letterflock');
          go({ text: txt && txt !== 'true' ? txt : base.text, origin: { x: e.clientX, y: e.clientY } });
        });
      } else if (when.indexOf('word:') === 0) {
        var secret = when.slice(5).toLowerCase(), buf = '';
        w.addEventListener('keydown', function (e) {
          if (!e.key || e.key.length !== 1 || typing(e)) return;
          buf = (buf + e.key.toLowerCase()).slice(-secret.length);
          if (buf === secret) { buf = ''; go(); }
        });
      }
    });
  }
  if (d && currentScript) {
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { autoInit(currentScript); });
    else autoInit(currentScript);
  }

  return { play: play, stop: stop, version: VERSION, isPlaying: function () { return !!active; }, defaultText: defaultText };
};

const LetterFlock = factory(typeof window !== 'undefined' ? window : undefined);
export default LetterFlock;
export const play = LetterFlock.play;
export const stop = LetterFlock.stop;
export const isPlaying = LetterFlock.isPlaying;
export const defaultText = LetterFlock.defaultText;
export const version = LetterFlock.version;
