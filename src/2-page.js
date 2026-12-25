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
