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
  Friend.prototype.bubble = function (x, s, X, Y, t, left) {              // the camera is close while they talk: keep the bubble well inside
    var k = this.k, w = this.vw, e = w * 0.05; this.k = w > this.vh ? 1.15 : 1.45; this.vw = w - 2 * e; x.save(); x.translate(e, 0);
    Party.prototype.bubble.call(this, x, s, X - e, Y - (this.late && this.late.photo ? 26 : 0), t, left); x.restore(); this.k = k; this.vw = w;
  };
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
