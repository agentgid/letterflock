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
