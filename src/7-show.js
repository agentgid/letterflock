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
