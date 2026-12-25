  /* ------------------------------------------------------------------ skits: the same guests, other stages
     The avatar jumps out of the profile, puts on a costume and plays in a short scene. Always 9:16. */
  var VOICE = '%VOICE%', WORDS = '%LINES%', INTRO = 2.25, SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif';
  var E = { laugh: '\ud83d\ude02', pizza: '\ud83c\udf55', clock: '\u23f0', cash: '\ud83d\udcb8', leg: '\ud83c\udf57', salad: '\ud83e\udd57', note: '\ud83c\udfb5', heart: '\u2764\ufe0f', rose: '\ud83c\udf39', star: '\u2b50', samosa: '\ud83e\udd5f', bowl: '\ud83e\udd63', drop: '\ud83d\udca7', boom: '\ud83d\udca5' };

  function Skit(o) {
    var self = this, i; this.o = o = Object.assign({ seed: 7, who: 'classic' }, o); this.film = o.image; this.vw = 540; this.vh = 960; this.dpr = 2; this.rand = rng(o.seed); this.t = 0; this.done = false; this.cards = 2.7;
    this.lang = o.lang; this.tl = WORDS.shop[o.lang] ? o.lang : o.lang === 'zh-hant' ? 'zh' : 'en'; this.lines = greeting(o.lang, o.name); this.script = scriptOf(this.lines.join(''), o.lang); this.font = messageFont(null, this.script);
    this.sound = o.sound || null; this.year = String(new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear()); this.name = o.name || '';
    this.out = o.canvas || d.createElement('canvas'); this.out.width = 1080; this.out.height = 1920; this.ox = this.out.getContext('2d', { alpha: false });
    this.kind = SKITS[o.scene]; this.w = WORDS.word[this.tl]; this.say = (WORDS[o.scene] || {})[this.tl] || []; this.len = (VOICE[o.scene + '-' + this.tl] || []).map(function (p) { return p[2]; });
    this.cues = []; this.plan = {}; this.kind.plan.call(this, this.plan, INTRO); this.end = this.plan.end; this.length = this.end + this.cards;
    this.cue(0.50, 'pop', 0.9); this.cue(0.90, 'poof', 1); this.cue(1.02, 'cheer', 0.38, { stop: INTRO - 0.25, fall: 0.12 }); this.cue(INTRO - 0.28, 'whoosh', 0.55); this.cues.sort(function (a, b) { return a.t - b.t; });
    this.R = []; for (i = 0; i < 260; i++) this.R.push(this.rand());
    this.ready = loadFont(this.script, o.fonts).then(function () { self.prepare(); self.draw(); return self; });
  }
  Skit.prototype = Object.create(Friend.prototype);
  Skit.prototype.cue = function (t, id, gain, opt) { this.cues.push(Object.assign({ t: t, id: id, g: gain === undefined ? 1 : gain }, opt)); };

  // a guest in a costume; the avatar looks out of it
  function dressed(who, atlas, s, px) {
    var sq = Math.min(s.w, s.h), c = costume(who, atlas, [s.x + (s.w - sq) / 2, s.y + (s.h - sq) / 2, sq, sq], px), B = 200;
    return { cv: c.cv, H: B, W: c.w * B, pad: c.pad * B, f: c.f, shoe: c.shoe, ink: INK, rim: '#fff', line: 0.030, photo: 'hero', hat: '', cone: '#ffb703', r: 0.5, r2: 0.5, r3: 0.6, suit: true };
  }
  // reading a picture takes a while and gives the same answer every time
  cutProfile = (function (one) {
    var last = []; return function (cv, avatar) { var k = avatar ? [avatar.x, avatar.y, avatar.r].join() : '', hit = last.filter(function (e) { return e.cv === cv && e.k === k; })[0]; if (hit) return hit.C; var C = one(cv, avatar); last.unshift({ cv: cv, k: k, C: C }); last.length = Math.min(last.length, 3); return C; };
  })(cutProfile);
  // the friend in a costume, for a button: arms up, or dancing when there is a beat. c: canvas, 4:5
  function thumb(c, who, image, avatar, beat, size) {
    var C = cutProfile(image, avatar), h = C.big.filter(function (t) { return t.kind === 'hero'; })[0] || C.big.filter(function (t) { return t.kind === 'disc'; })[0] || C.big[0], x = c.getContext('2d'), W = c.width, H = c.height, G, q, B, s; x.clearRect(0, 0, W, H); if (!h) return;
    if (c.guest && c.guest.C === C && c.guest.who === who) G = c.guest.G;
    else {
      s = { x: h.at[0], y: h.at[1], w: h.w, h: h.h };
      if (SUITS[who]) G = dressed(who, C.atlas, s, Math.round(H * 0.8)); else { G = { L: { big: h, sp: s, x: 0, y: 0, w: h.w / 2, h: h.h / 2 }, s: 200, photo: 'hero', hat: 'santa', shoe: '#ff3b5c', cone: '#ffb703' }; Friend.prototype.dress.call({ atlas: { canvas: C.atlas }, dpr: 1 }, G); G.r = G.r2 = G.r3 = 0.5; }
      c.guest = { C: C, who: who, G: G };
    }
    q = beat === undefined ? pose({ lh: [-0.50, 0.86], rh: [0.50, 0.86], bend: 0.30, lf: [-0.17, 0], rf: [0.17, 0] }) : moved(G, [5, 2, 0, 3], beat); if (beat !== undefined) { q.lh[0] *= 0.8; q.rh[0] *= 0.8; q.dx *= 0.6; }
    B = H * (who === 'classic' ? 0.44 : who === 'goat' || who === 'star' || who === 'shrimp' ? 0.535 : 0.57); if (G.W / G.H * B > W * 0.80) B = W * 0.80 * G.H / G.W; B *= size || 1; drawGuest(x, G, q, { X: W / 2, Y: H * 0.93, k: B / G.H, w: 1, air: 0, t: 0, big: 1, look: [0, 0], eyes: 0, hat: G.suit ? 0 : 1 });
  }
  /* the party in the profile knows costumes too: the avatar leaps out, puff, and it is a shrimp until it has to go home */
  Friend.prototype.prepare = (function (one) {
    return function () { one.call(this); var G = this.hero, who = this.o.who; if (!G || !SUITS[who]) return; G.suit2 = dressed(who, this.atlas.canvas, G.L.sp, 620); G.suit2.r = G.r; G.on = false; G.puff = -9; };
  })(Friend.prototype.prepare);
  Friend.prototype.play = (function (one) {
    return function (t) { one.call(this, t); var G = this.hero, fx = this.o.voices && this.o.voices.fx; if (!G || !G.suit2 || !fx || !fx.poof || G.puff < 0 || G.heard === G.puff) return; G.heard = G.puff; var ac = this.sound.ac, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = fx.poof; g.gain.value = 0.8; s.connect(g); g.connect(this.sound.out); s.start(Math.max(ac.currentTime, (this.o.audioOffset || 0) + G.puff)); };
  })(Friend.prototype.play);
  drawGuest = (function (one) {
    return function (x, G, q, S) {
      if (!G.suit2) return one(x, G, q, S);
      if (!G.on && S.w > 0.97) { G.on = true; G.puff = S.t; } else if (G.on && S.w < 0.93) { G.on = false; G.puff = S.t; }
      if (G.on) one(x, G.suit2, q, Object.assign({}, S, { k: S.k * G.H * 1.16 / G.suit2.H, hat: 0 })); else one(x, G, q, S);
      var u = S.t - G.puff, i, a, H = G.H * S.k; if (u < 0.55) for (i = 0; i < 12; i++) { a = i / 12 * TAU + 0.4; x.globalAlpha = 1 - smooth((u - 0.25) / 0.3); x.fillStyle = i % 3 ? '#fff' : '#e0d6ff'; x.beginPath(); x.arc(S.X + Math.cos(a) * H * (0.25 + 1.5 * u), S.Y - H * 0.8 + Math.sin(a) * H * (0.35 + 1.5 * u), H * 0.32 * (1 - smooth(u / 0.55)) * (0.7 + 0.5 * ((i * 7) % 5) / 5), 0, 7); x.fill(); x.globalAlpha = 1; }
    };
  })(drawGuest);

  Skit.prototype.prepare = function () {
    var self = this, o = this.o, C = this.cut = cutProfile(this.film, o.avatar), rand = this.rand, W = C.W, H = C.H; this.atlas = { canvas: C.atlas }; this.day = !C.dark;
    var pic = function (t) { return { big: t, x: t.x / 2, y: t.y / 2, w: t.w / 2, h: t.h / 2, sp: { x: t.at[0], y: t.at[1], w: t.w, h: t.h }, st: { size: t.h / 2 } }; }, pics = C.big.map(pic);
    var hero = pics.filter(function (L) { return L.big.kind === 'hero'; })[0], tiles = pics.filter(function (L) { return L.big.kind === 'tile' && L.h > 24; }), discs = pics.filter(function (L) { return L.big.kind === 'disc'; });
    if (!hero) hero = discs.shift() || tiles.shift() || pic({ kind: 'hero', x: W * 0.3, y: H * 0.3, w: W * 0.4, h: W * 0.4, at: null }); if (hero.big.kind !== 'tile') hero.big.kind = 'hero';
    if (!hero.big.at) { this.atlas = { canvas: this.film }; hero.sp = { x: hero.big.x, y: hero.big.y, w: hero.big.w, h: hero.big.h }; }
    function guest(L, s, hat) { var G = { L: L, s: s, x: 0, y: 0, move: 0, r: rand(), r2: rand(), r3: rand(), photo: L.big ? L.big.kind : '', hat: hat, shoe: SHOES[rand() * 6 | 0], cone: SHOES[rand() * 6 | 0] }; self.dress(G); return G; }
    // the page the film starts on: fills the picture, with the avatar in view
    var z = Math.max(1080 / W, 1920 / H), px = clamp(540 - (hero.big.x + hero.big.w / 2) * z, 1080 - W * z, 0) / 2, py = clamp(760 - (hero.big.y + hero.big.h / 2) * z, 1920 - H * z, 0) / 2; this.page = { z: z / 2, x: px, y: py };
    this.plain = guest(hero, 200, 'santa'); this.home = { x: px + (hero.x + hero.w / 2) * z, y: py + (hero.y + hero.h) * z, k: hero.h * z / this.plain.H };
    if (SUITS[o.who]) this.hero = dressed(o.who, this.atlas.canvas, hero.sp, 860);
    else { this.hero = this.plain; this.hero.f.fr = 0.40; this.hero.f.fy = 0.5; }
    // photos, then round pictures, then letters if the profile is empty
    this.atlas = { canvas: C.atlas }; var crew = this.crew = tiles.slice(0, 6).concat(discs).slice(0, 6).map(function (L, i) { return guest(L, L.big.kind === 'disc' ? 120 : 150, i % 2 ? 'cone' : 'santa'); });
    var lets = C.letters.map(function (g) { var h = g.y1 - g.y0 + 1, w = g.x1 - g.x0 + 1; return { g: g, x: g.x0 / 2, y: g.y0 / 2, w: w / 2, h: h / 2, sp: { x: g.at[0], y: g.at[1], w: g.aw, h: g.ah, ox: g.px, oy: h + g.py, fx: 0 }, st: { size: g.lh / 2 / 0.72, rgb: g.ink, color: 'rgba(' + g.ink.r + ',' + g.ink.g + ',' + g.ink.b + ',1)', weight: 700 }, bright: lum(g.ink) > 0.6 }; })
      .filter(function (L) { return !L.g.dot && !L.g.pic && L.h > 5 && L.w < L.h * 2.2; }).sort(function (a, b) { return b.st.size - a.st.size || a.g.line - b.g.line || a.x - b.x; });
    var big = lets.slice(0, 9), more = lets.slice(9).sort(function () { return rand() - 0.5; }); this.crowd = big.concat(more).slice(0, 15).map(function (L, i) { return guest(L, 64, ['cone', '', 'santa', '', 'shades'][i % 5]); });
    while (this.crew.length < 4 && this.crowd.length > 6) { var g = this.crowd.pop(); g.big2 = true; this.crew.push(guest(g.L, 120, 'cone')); }
    while (this.crowd.length < 9) this.crowd.push(this.type('27HAPYNW'[this.crowd.length % 8], 64, SHOES[this.crowd.length % 6]));
    while (this.crew.length < 4) this.crew.push(this.type('2027'[this.crew.length], 130, SHOES[this.crew.length]));
    this.final = this.card(); if (this.kind.set) this.kind.set.call(this);
  };
  // a guest made of any character, for numbers that come in through the door
  Skit.prototype.type = function (ch, s, fill) {
    var q = this.dpr * 2, c2 = d.createElement('canvas'), x = c2.getContext('2d', { willReadFrequently: true }), F = '900 ' + 100 + 'px ' + SANS; x.font = F; var m = x.measureText(ch), a = m.actualBoundingBoxAscent, l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, k = s / a, G = { H: s, W: (l + r) * k, r: this.rand(), r2: this.rand(), r3: this.rand(), hat: '', shoe: '#ff3b5c', cone: '#ffb703', rim: '#fff', ink: INK, photo: '' };
    var rim = s * 0.055, p = G.pad = rim + 3, c = d.createElement('canvas'), i, y; c.width = c2.width = Math.ceil((G.W + 2 * p) * q); c.height = c2.height = Math.ceil((s + 2 * p) * q); x.scale(q, q); x.font = F.replace('100px', (100 * k) + 'px'); x.fillStyle = fill; x.fillText(ch, p + l * k, p + s);
    y = c.getContext('2d'); for (i = 0; i < 24; i++) y.drawImage(c2, Math.cos(i / 24 * TAU) * rim * q, Math.sin(i / 24 * TAU) * rim * q); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, c.width, c.height); y.globalCompositeOperation = 'source-over';
    for (i = 0; i < 12; i++) y.drawImage(c2, Math.cos(i / 12 * TAU) * 2.2 * q, Math.sin(i / 12 * TAU) * 2.2 * q); y.globalCompositeOperation = 'source-atop'; var e = d.createElement('canvas'); e.width = c.width; e.height = c.height; y.globalCompositeOperation = 'source-over'; y.drawImage(c2, 0, 0);
    G.cv = c; var dp = this.dpr; this.dpr = q; this.limbs(G, c2); this.dpr = dp; return G;
  };

  Skit.prototype.step = function (dt) { this.t += dt; if (this.sound) this.play(this.t); if (this.t >= this.length) this.done = true; };

  /* ---- drawing helpers */
  function pose(over) { return Object.assign(q0(), over); }
  function moved(G, m, b) { var q = q0(), s = G.seq, m0 = G.move; G.seq = Array.isArray(m) ? m : null; G.move = G.seq ? m[0] : m; dance(G, b, q); G.seq = s; G.move = m0; return q; }
  function idle(b, amp) { var c = Math.cos(b * TAU / 2); return pose({ bend: 0.16 + 0.08 * c, sy: 1 + 0.015 * c, sx: 1 - 0.015 * c, lh: [-0.50, 0.12 + 0.02 * c], rh: [0.50, 0.12 + 0.02 * c], lean: 0.02 * Math.sin(b) * (amp || 1) }); }
  // talks with the whole body, because the face is a picture
  function talk(t, on) { var a = on ? Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0; return pose({ bend: 0.25 - 0.2 * a, lift: 0.03 * a, sy: 1 + 0.06 * a, sx: 1 - 0.05 * a, lean: 0.05 * Math.sin(t * 6), lh: [-0.55, 0.25 + 0.25 * a], rh: [0.62, 0.55 + 0.25 * Math.sin(t * 7) * (on ? 1 : 0.1)] }); }
  function gasp(t) { var s = Math.exp(-t * 7) * Math.cos(t * 40); return pose({ bend: 0.05, sy: 1.10 + 0.10 * s, sx: 0.94 - 0.06 * s, lh: [-0.36, 0.66], rh: [0.36, 0.66], lf: [-0.14, 0], rf: [0.14, 0] }); }
  function walk(b) { var a = Math.sin(b * Math.PI), c = Math.cos(b * Math.PI); return pose({ bend: 0.2 + 0.15 * Math.abs(a), lean: 0.05 * a, lf: [-0.17 + 0.16 * a, 0.10 * Math.max(0, c)], rf: [0.17 - 0.16 * a, 0.10 * Math.max(0, -c)], lh: [-0.5, 0.3 + 0.12 * a], rh: [0.5, 0.3 - 0.12 * a] }); }
  Skit.prototype.act = function (x, G, X, Y, H, q, S) {
    S = Object.assign({ X: X, Y: Y, k: H / G.H, w: 1, air: 0, t: this.t, big: 1, look: [0, 0.1], eyes: 1, hat: G.hat ? 1 : 0, free: 1 }, S); if (G.suit) S.hat = 0; if (G.wide && !Array.isArray(G.seq)) { q.lh = [q.lh[0] * 1.1, q.lh[1]]; q.rh = [q.rh[0] * 1.1, q.rh[1]]; }
    drawGuest(x, G, q, S); return S;
  };
  // where a point of the body is in the picture
  function grip(G, H, X, Y, q, p) { var oy = -(LEG * (1 - 0.48 * q.bend) + q.lift) * H, ox = q.dx * H, a = p[0] * q.sx * H, b = -p[1] * q.sy * H, c = Math.cos(q.lean), s = Math.sin(q.lean); return [X + (ox + a * c - b * s) * (q.flip < 0 ? -1 : 1), Y + oy + a * s + b * c]; }
  function emo(x, ch, X, Y, s, rot, al) { if (al !== undefined && al <= 0) return; x.save(); if (al !== undefined) x.globalAlpha *= Math.min(1, al); x.translate(X, Y); if (rot) x.rotate(rot); x.font = s + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr'; x.fillStyle = '#000'; x.fillText(ch, 0, 0); x.restore(); }
  function rays(x, X, Y, n, rot, col, R) { x.fillStyle = col; x.beginPath(); for (var i = 0; i < n; i++) { var a = rot + i / n * TAU; x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); x.lineTo(X + Math.cos(a + Math.PI / n) * R, Y + Math.sin(a + Math.PI / n) * R); } x.fill(); }
  function burst(x, X, Y, r0, r1, n, rot) { x.beginPath(); for (var i = 0; i < n * 2; i++) { var a = rot + i / n * Math.PI, r = i % 2 ? r0 : r1; x[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.closePath(); }
  function box(x, X, Y, W, H, r) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, H, r); else x.rect(X, Y, W, H); }

  // text that wraps and fits. Returns { L: lines, s: size, w, h }
  Skit.prototype.fit = function (s, maxW, size, rows, fancy) {
    s = s.replace(/ ([!?:;\u00bb])/g, '\u00a0$1'); var key = s + maxW + size + rows + fancy, C = this.fits || (this.fits = {}); if (C[key]) return C[key];
    var x = this.mx || (this.mx = d.createElement('canvas').getContext('2d')), cjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(s), words = cjk ? s.replace(/([\uff0c\u3001\u3002\uff01\uff1f!?])/g, '$1\u200b').split('\u200b').filter(Boolean) : s.split(' '), sep = cjk ? '' : ' ', best;
    var f = function (z) { return fancy ? this.font.replace('$', z.toFixed(1) + 'px') : '800 ' + z.toFixed(1) + 'px ' + SANS; }.bind(this);
    for (var z = size; z > 9; z *= 0.94) { x.font = f(z); var L = [], cur = ''; words.forEach(function (w) { var n = cur ? cur + sep + w : w; if (cur && x.measureText(n).width > maxW) { L.push(cur); cur = w; } else cur = n; }); L.push(cur); var W = Math.max.apply(null, L.map(function (l) { return x.measureText(l).width; })); best = { L: L, s: z, w: W, h: z * 1.16 * L.length, f: f(z) }; if (W <= maxW && L.length <= rows) break; }
    // no lonely last word
    if (best.L.length > 1 && !cjk) { var lo = best.w * 0.45, target = best.L.length; for (var m = maxW; m > maxW * 0.45; m -= 6) { x.font = best.f; var L2 = [], c2 = ''; words.forEach(function (w) { var n = c2 ? c2 + sep + w : w; if (c2 && x.measureText(n).width > m) { L2.push(c2); c2 = w; } else c2 = n; }); L2.push(c2); if (L2.length > target) break; best.L = L2; } best.w = Math.max.apply(null, best.L.map(function (l) { return x.measureText(l).width; })); }
    return C[key] = best;
  };
  // o: size, rows, w, fill, line, lw, pop: seconds since it came, rot, box, fancy
  Skit.prototype.text = function (x, s, X, Y, o) {
    var F = this.fit(s, o.w || 470, o.size || 40, o.rows || 2, o.fancy), k = o.pop === undefined ? 1 : back(o.pop / 0.22), i; if (k <= 0.01) return F; 
    x.save(); if (o.left !== undefined) x.globalAlpha *= smooth(o.left / 0.12); x.translate(X, Y); if (o.rot) x.rotate(o.rot); x.scale(k * (o.k || 1), k * (o.k || 1)); x.font = F.f; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.direction = RTL.test(s) ? 'rtl' : 'ltr'; x.lineJoin = 'round';
    if (o.box) { x.fillStyle = o.box; box(x, -F.w / 2 - F.s * 0.6, -F.h / 2 - F.s * 0.32, F.w + F.s * 1.2, F.h + F.s * 0.60, o.r === undefined ? F.s * 0.45 : o.r); x.fill(); if (o.rim) { x.lineWidth = o.rimw || 4; x.strokeStyle = o.rim; x.stroke(); } }
    for (i = 0; i < F.L.length; i++) { var y = -F.h / 2 + F.s * (0.90 + i * 1.16); if (o.line) { x.lineWidth = F.s * (o.lw || 0.22); x.strokeStyle = o.line; x.strokeText(F.L[i], 0, y); } x.fillStyle = o.fill || '#fff'; x.fillText(F.L[i], 0, y); }
    x.restore(); return F;
  };

  /* ---- the opening: out of the profile, into the costume */
  Skit.prototype.opening = function (x, t) {
    var P = this.page, h = this.home, a = (t - 0.42) / 0.50, k = ease(a), G = this.plain, C = this.cut, cx = 270, cy = 800, B = this.hero.suit ? 340 : 300, i;
    x.save(); x.translate(P.x, P.y); x.scale(P.z, P.z); x.drawImage(this.film, 0, 0);
    if (t > 0.10 && G.L.big.at) { var b = G.L.big, m = 6; x.drawImage(C.base, Math.max(0, b.x - m), Math.max(0, b.y - m), b.w + 2 * m, b.h + 2 * m, Math.max(0, b.x - m), Math.max(0, b.y - m), b.w + 2 * m, b.h + 2 * m); } x.restore();
    x.fillStyle = 'rgba(24,10,56,' + (0.80 * smooth((t - 0.4) / 0.5)).toFixed(3) + ')'; x.fillRect(0, 0, 540, 960);
    var s = t - 0.92;
    if (s > 0) {
      x.save(); x.globalAlpha = smooth(s / 0.15); x.fillStyle = '#5b2be0'; x.fillRect(0, 0, 540, 960); rays(x, 270, 560, 14, t * 0.6, '#7b4dff', 900); x.fillStyle = 'rgba(20,8,50,.35)'; x.beginPath(); x.ellipse(270, cy + 6, 190, 34, 0, 0, 7); x.fill(); x.restore();
      if (this.name) this.text(x, this.name + '!', 270, 150, { size: 86, rows: 1, w: 480, fancy: 1, fill: '#ffd98a', line: INK, lw: 0.14, pop: s - 0.18 });
      var j = Math.exp(-s * 5) * Math.sin(s * 26), q = pose({ sy: 1 + 0.16 * j, sx: 1 - 0.12 * j, bend: 0.12, lh: [-0.62, 0.92 + 0.05 * Math.sin(t * 12)], rh: [0.62, 0.92 - 0.05 * Math.sin(t * 12)], lf: [-0.20, 0], rf: [0.20, 0] }); if (this.hero.suit) { q.lh[1] -= 0.12; q.rh[1] -= 0.12; }
      this.act(x, this.hero, cx, cy, B, q, { hat: back((s - 0.05) / 0.3), hatY: 0 });
      for (i = 0; i < 16; i++) { var an = i / 16 * TAU + 0.3, r = 60 + 230 * (1 - Math.exp(-s * 6)) * (0.7 + 0.6 * this.R[i]), z = 74 * (0.6 + this.R[i + 20]) * (1 - smooth(s / 0.55)); if (z > 1) { x.fillStyle = i % 3 ? '#fff' : '#e4dcff'; x.beginPath(); x.arc(270 + Math.cos(an) * r * 0.8, 560 + Math.sin(an) * r, z, 0, 7); x.fill(); } }
      for (i = 0; i < 12; i++) { var a2 = i / 12 * TAU, r2 = 120 + 330 * ease(s / 0.8), al = 1 - smooth((s - 0.3) / 0.5); if (al > 0) emo(x, E.star, 270 + Math.cos(a2) * r2 * 0.75, 540 + Math.sin(a2) * r2, 30 + 16 * this.R[i + 40], a2 + t * 2, al); }
      if (s < 0.10) { x.fillStyle = 'rgba(255,255,255,' + (1 - s / 0.10) + ')'; x.fillRect(0, 0, 540, 960); }
      return;
    }
    // it shakes, looks around and leaps
    var w = smooth((t - 0.40) / 0.12), sh = t > 0.10 && t < 0.42 ? Math.sin(t * 62) * 0.10 : 0, arc = Math.sin(Math.PI * clamp(a, 0, 1)) * 170;
    this.act(x, G, lerp(h.x, cx, k), lerp(h.y, cy - 60, k) - arc, G.H * lerp(h.k * (1 + 0.10 * smooth((t - 0.1) / 0.1)), 300 / G.H, k), pose({ lean: sh, turn: a > 0 && a < 1 ? TAU * k : 0, lh: [-0.6, 0.8], rh: [0.6, 0.8], lf: [-0.25, 0.1], rf: [0.25, 0.1] }), { w: w, hat: 0, free: 1 });
  };

  Skit.prototype.draw = function () {
    var t = this.t, x = this.ox, e = this.end, w = (t - (INTRO - 0.26)) / 0.50; x.setTransform(2, 0, 0, 2, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingQuality = 'high'; x.textBaseline = 'alphabetic';
    if (w < 1) this.opening(x, t);
    if (w > 0) { x.save(); if (w < 1) { burst(x, 270, 520, 900 * ease(w) * 0.62, 900 * ease(w) + 1, 12, w * 0.8); x.lineWidth = 26; x.strokeStyle = '#ffd23f'; x.stroke(); x.clip(); } x.save(); this.kind.draw.call(this, x, Math.max(t, INTRO), this.plan); x.restore(); x.restore(); }
    var a = smooth((t - e) / 0.45); if (a > 0) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = a; x.drawImage(this.final, 0, (1 - back((t - e) / 0.6)) * 190); x.globalAlpha = 1; x.setTransform(2, 0, 0, 2, 0, 0); if (this.kind.over) this.kind.over.call(this, x, t - e); }
  };

  /* ---- sound: everything is on a list with its time. o.voices: { id: AudioBuffer } */
  Skit.prototype.play = function (t) {
    var S = this.sound, B = this.o.voices || {}, ac = S.ac, off = this.o.audioOffset || 0, self = this, bus = this.bus;
    if (!bus) { bus = this.bus = ac.createGain(); bus.gain.value = 1; bus.connect(S.out); this.next = 0; }
    while (this.next < this.cues.length && t >= this.cues[this.next].t - 0.10) (function (c) {
      var b = B[c.id], T = off + c.t; if (c.id === 'chord') { S.chord(c.t); return; } if (!b) return; var late = Math.max(0, ac.currentTime - T), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (c.rate) s.playbackRate.value = c.rate; if (late >= b.duration) return;
      g.gain.setValueAtTime(c.g, 0); (c.vol || []).forEach(function (v) { var at = Math.max(ac.currentTime, off + v[0]); g.gain.setTargetAtTime(v[1], at, v[2] || 0.06); }); s.connect(g); g.connect(c.bed ? bus : S.out); s.start(Math.max(T, ac.currentTime), late + (c.from || 0)); if (c.stop) { g.gain.setTargetAtTime(0.0001, off + c.stop, c.fall || 0.05); s.stop(off + c.stop + (c.fall || 0.05) * 6); }
      if (c.duck) { bus.gain.setTargetAtTime(c.duck, Math.max(ac.currentTime, T - 0.05), 0.05); bus.gain.setTargetAtTime(1, T + b.duration, 0.12); }
    })(this.cues[this.next++]);
  };
