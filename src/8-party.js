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
