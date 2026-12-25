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
