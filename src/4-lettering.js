  /* ------------------------------------------------------------------ the lettering */
  // Latin letters travel inside the script (fonts/lf-display.woff2, put here by the build). Every other script has
  // one small file in fonts/, fetched only when a message needs it. Without it the message uses the visitor's own fonts.
  var FONT = '%FONT%';
  var CDN = 'https://cdn.jsdelivr.net/gh/agentgid/letterflock@' + VERSION + '/dist/fonts/';
  var SCRIPTS = [
    { id: 'Arab', re: /[\u0600-\u06ff]/, sys: '"Geeza Pro","Noto Naskh Arabic","Traditional Arabic"' },
    { id: 'Deva', re: /[\u0900-\u097f]/, sys: '"Kohinoor Devanagari","Noto Serif Devanagari","Nirmala UI"' },
    { id: 'Jpan', re: /[\u3040-\u30ff]/, sys: '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP"', has: '%JPAN%' },
    { id: 'Hans', re: /[\u3400-\u9fff]/, sys: '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Noto Serif CJK SC"', has: '%HANS%' },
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
