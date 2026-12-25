  /* ------------------------------------------------------------------ the stages. plan: when things happen, from the length of the spoken lines. draw: one frame */
  var SKITS = {};
  function note(x, X, Y, s, rot, al, i) { if (al <= 0) return; x.save(); x.globalAlpha *= Math.min(1, al); x.translate(X, Y); x.rotate(rot); x.font = '900 ' + s + 'px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * 0.24; x.strokeStyle = INK; x.strokeText(i % 2 ? '\u266b' : '\u266a', 0, 0); x.fillStyle = ['#ffd23f', '#5fe3ff', '#ff7ac0'][i % 3]; x.fillText(i % 2 ? '\u266b' : '\u266a', 0, 0); x.restore(); }
  function shade(x, a, col) { var g = x.createRadialGradient(270, 480, 260, 270, 480, 640); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col || 'rgba(0,0,0,' + a + ')'); x.fillStyle = g; x.fillRect(0, 0, 540, 960); }
  function shot(x, z, cx, cy, r) { x.translate(270, 480); if (r) x.rotate(r); x.scale(z, z); x.translate(-cx, -cy); }
  function rot(q, k) { q.flip = Math.cos(k); if (Math.abs(q.flip) < 0.12) q.flip = q.flip < 0 ? -0.12 : 0.12; return q; }

  /* ================================================================== the shopping channel */
  SKITS.shop = {
    packs: ['all', 'shop', 'bed-shop'], still: function (p) { return p.f[1] + 0.62; },
    plan: function (p, t) {
      var n = this.len, d = function (i) { return n[i] || 2; }, i, u; p.bpm = 126; p.t0 = t; this.cue(t - 0.05, 'bed', 0.62, { bed: 1, stop: 1e9 });
      p.a = t + 0.15; this.cue(p.a, 'v0', 1, { duck: 0.42 }); u = p.a + Math.max(2.5, d(0) + 0.25); p.f = [];
      for (i = 0; i < 3; i++) { p.f.push(u); this.cue(u - 0.02, 'ding', 0.45); this.cue(u + 0.06, 'v' + (1 + i), 1, { duck: 0.42 }); u += Math.max(1.25, d(1 + i) + 0.16); }
      p.more = u + 0.1; this.cue(p.more - 0.05, 'whoosh', 0.6); this.cue(p.more + 0.05, 'v4', 1.05, { duck: 0.42 }); this.cue(p.more + 0.75, 'cheer', 0.35); u = p.more + Math.max(2.9, d(4) + 0.9);
      p.sold = u; this.cue(u, 'phones', 0.22); p.stamp = u + 0.75; this.cue(p.stamp - 0.02, 'thud', 0.9); this.cue(p.stamp + 0.02, 'till', 1); this.cue(p.stamp + 0.12, 'v5', 1.05, { duck: 0.42 }); p.end = p.stamp + Math.max(2.5, d(5) + 0.45);
      this.cues.forEach(function (c) { if (c.stop === 1e9) { c.stop = p.end; c.fall = 0.25; } }); this.cue(p.end + 0.05, 'chord');
    },
    draw: function (x, t, p) {
      var b = (t - p.t0) / 60 * p.bpm, i, G = this.hero, H = 300, Y = 792, sold = t > p.sold, more = t > p.more, q, pop = Math.exp(-(b - Math.floor(b)) * 4), a, k, c = this.crew, self = this;
      var g = x.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, '#ff2f7d'); g.addColorStop(0.75, '#ff8a1f'); g.addColorStop(1, '#ffc21f'); x.fillStyle = g; x.fillRect(0, 0, 540, 960); rays(x, 270, 600, 16, t * 0.35, 'rgba(255,226,64,.55)', 1000);
      for (i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.10 + 0.25 * Math.max(0, Math.sin(t * 5 + i))) + ')'; x.beginPath(); x.arc(this.R[i] * 540, this.R[i + 40] * 700, 2 + 3 * this.R[i + 80], 0, 7); x.fill(); }
      x.save(); k = more ? 1 + 0.05 * Math.exp(-(t - p.more) * 5) : 1; a = t - p.stamp; if (a > 0) k += 0.05 * Math.exp(-a * 9); shot(x, k, 270, 480, a > 0 ? 0.02 * Math.exp(-a * 9) * Math.sin(a * 60) : 0);
      // the turntable
      x.fillStyle = '#8c1052'; x.fillRect(0, 800, 540, 200); x.fillStyle = '#6d0b45'; x.fillRect(0, 800, 540, 8); x.fillStyle = '#5a0a3c'; x.beginPath(); x.ellipse(270, 838, 196, 44, 0, 0, 7); x.fill(); x.fillStyle = '#e0147a'; x.beginPath(); x.rect(74, 800, 392, 38); x.ellipse(270, 838, 196, 44, 0, 0, Math.PI); x.fill(); x.fillStyle = '#ff62ad'; x.beginPath(); x.ellipse(270, 800, 196, 44, 0, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke();
      for (i = 0; i < 11; i++) { a = Math.PI * (i + 0.5) / 11; x.fillStyle = (i + Math.floor(b * 2)) % 2 ? '#fff6c2' : '#ffb300'; x.beginPath(); x.arc(270 + Math.cos(a) * 190, 822 + Math.sin(a) * 40, 6.5, 0, 7); x.fill(); }
      // free gifts
      if (more) for (i = 0; i < Math.min(4, c.length); i++) { var P = [[88, 772], [452, 772], [66, 640], [474, 640]][i], u = t - p.more - 0.40 - i * 0.16; if (u < 0) continue; k = 1 - Math.pow(1 - clamp(u / 0.42, 0, 1), 2); var y = lerp(-160, P[1], k * k) - Math.abs(Math.sin(clamp((u - 0.42) / 0.5, 0, 1) * Math.PI)) * 46 * (u > 0.42 ? 1 : 0); this.act(x, c[i], P[0], y, i < 2 ? 128 : 112, sold ? gasp(t - p.sold) : moved(c[i], [5, 1, 0, 2], b), { look: sold ? [0, 0.6] : [P[0] < 270 ? 0.5 : -0.5, 0], shout: 1 }); if (u > 0.5 && !sold) this.text(x, this.w[1], P[0], P[1] - (i < 2 ? 206 : 182), { size: 21, rows: 1, w: 120, box: '#19c37d', rim: '#fff', rimw: 3, rot: P[0] < 270 ? -0.12 : 0.12, pop: u - 0.5 }); }
      // the goods
      if (t < p.f[0]) q = rot(pose({ lh: [-0.60, 0.80], rh: [0.60, 0.80], bend: 0.15 + 0.1 * pop, lift: 0.02 }), (t - p.t0) * 4.2);
      else if (t < p.f[1]) { k = Math.abs(Math.sin((t - p.f[0]) * 15)); q = pose({ sy: 1 + 0.07 * k, sx: 1 - 0.05 * k, lean: 0.12 * Math.sin((t - p.f[0]) * 7), lh: [-0.18, 0.30], rh: [0.18, 0.26], bend: 0.3 * k }); }
      else if (t < p.f[2]) { k = Math.abs(Math.sin((t - p.f[1]) * 10)); q = pose({ rh: [0.14 + 0.1 * k, G.f.fy - 0.20 * (G.suit ? 1 : 0) - 0.1 * k], lh: [-0.5, 0.2], sy: 1 - 0.05 * k, sx: 1 + 0.05 * k }); }
      else if (!more) { q = walk((t - p.f[2]) * 9); q.lean = 0.16; q.lh = [-0.55, 0.5 + 0.3 * Math.sin(t * 28)]; q.rh = [0.55, 0.5 - 0.3 * Math.sin(t * 28)]; }
      else if (!sold) q = moved(G, [2, 5, 3], b); else if (t < p.stamp) q = gasp(t - p.sold); else q = pose({ lh: [-0.62, 0.95], rh: [0.62, 0.95], bend: 0.2 * pop, sy: 1 + 0.03 * pop });
      this.act(x, G, 270, Y + 4, H, q);
      if (t > p.f[1] && t < p.f[2]) { var h = grip(G, H, 270, Y + 4, q, q.rh); emo(x, E.pizza, h[0], h[1], 96, -0.4); for (i = 0; i < 9; i++) { k = ((t - p.f[1]) * 2.2 + this.R[i]) % 1; x.fillStyle = i % 2 ? '#ffd23f' : '#c4561a'; x.beginPath(); x.arc(270 + (this.R[i + 9] - 0.5) * 170 * k, 480 + 260 * k * k, 5, 0, 7); x.fill(); } }
      if (t > p.f[0] && t < p.f[1]) for (i = 0; i < 6; i++) { k = ((t - p.f[0]) * 0.9 + i / 6) % 1; emo(x, E.laugh, 270 + (i % 2 ? 1 : -1) * (120 + 90 * k), 620 - 200 * k, 46 * (0.7 + 0.5 * this.R[i]), Math.sin(t * 6 + i) * 0.3, 2 - 2 * k); }
      if (t > p.f[2] && !more) { emo(x, E.clock, 270 + 160, 560 - 12 * Math.abs(Math.sin(t * 12)), 92, 0.25 * Math.sin(t * 40)); for (i = 0; i < 5; i++) { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 5; x.lineCap = 'round'; k = (t * 3 + this.R[i]) % 1; x.beginPath(); x.moveTo(170 - 100 * k, 560 + i * 44); x.lineTo(110 - 100 * k, 560 + i * 44); x.stroke(); } }
      // the mob with money
      if (sold) { for (i = 0; i < this.crowd.length; i++) { u = t - p.sold - this.R[i + 60] * 0.45; k = back(u / 0.35); if (u > 0) this.act(x, this.crowd[i], 270 + ((i % 8) - 3.5) * 72 + (i > 7 ? 30 : 0), 905 + (i > 7 ? 34 : 0) + (1 - k) * 200, 60, moved(this.crowd[i], 1, b + this.R[i]), { shout: 1, eyes: 1, big: 1.2, look: [0, -0.8] }); } for (i = 0; i < 16; i++) { k = ((t - p.sold) * 0.55 + this.R[i + 100]) % 1; emo(x, E.cash, this.R[i + 120] * 540, 940 - 860 * k, 34 + 16 * this.R[i], Math.sin(t * 3 + i), smooth((t - p.sold) / 0.4)); } }
      x.restore();
      // words of the seller
      if (t < p.f[0]) { this.text(x, this.w[0], 270, 146, { size: 74, rows: 2, w: 480, fill: '#fff', line: '#a30b4e', lw: 0.20, rot: -0.05, pop: t - p.a, k: 1 + 0.03 * pop }); this.text(x, this.say[0].replace(/^[^!\uff01]*[!\uff01]\s*/, '').replace(/^\u00a1/, '\u00a1'), 270, 292, { size: 42, rows: 2, w: 450, fill: INK, box: '#ffe23f', pop: t - p.a - Math.min(1.1, (this.len[0] || 2) * 0.38), rot: 0.02 }); }
      else if (!more) for (i = 0; i < 3; i++) if (t > p.f[i]) this.text(x, this.say[1 + i].replace(/^\u00a1/, '').replace(/[\s\u00a0]*[!\uff01]$/, ''), 270, 128 + i * 86, { size: 38, rows: 1, w: 440, fill: INK, box: '#fff', rim: ['#ff3b5c', '#ff9d1f', '#2ec4ff'][i], rimw: 6, r: 18, pop: t - p.f[i], rot: [-0.03, 0.02, -0.015][i] });
      if (t > p.f[2] + 0.5 && !sold) { x.save(); x.translate(454, more ? 366 : 408); x.rotate(0.16 + 0.05 * Math.sin(t * 4)); k = back((t - p.f[2] - 0.5) / 0.25); x.scale(k, k); burst(x, 0, 0, 66, 82, 14, t * 0.4); x.fillStyle = '#ffe23f'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#e8203f'; x.stroke(); this.text(x, this.w[3], 0, 0, { size: 29, rows: 2, w: 114, fill: '#c4123a' }); x.restore(); }
      if (more && !sold) this.text(x, this.say[4], 270, 186, { size: 68, rows: 3, w: 480, fill: '#ffe23f', line: '#7a0c3f', lw: 0.20, rot: -0.04, pop: t - p.more - 0.05, k: 1 + 0.03 * pop });
      if (sold && t > p.stamp) { x.save(); x.translate(270, 236); x.rotate(-0.12); a = 1 + 1.6 * Math.pow(1 - clamp((t - p.stamp + 0.10) / 0.12, 0, 1), 2); x.scale(a, a); var F = this.fit(this.w[2], 400, 92, 1); x.fillStyle = 'rgba(255,255,255,.94)'; box(x, -F.w / 2 - 30, -F.s * 0.72, F.w + 60, F.s * 1.44, 16); x.fill(); x.lineWidth = 9; x.strokeStyle = '#e8102f'; x.stroke(); this.text(x, this.w[2], 0, 0, { size: 92, rows: 1, w: 400, fill: '#e8102f' }); x.restore(); this.text(x, this.say[5].split(/[!\uff01]\s*\u00a1?/)[1] || '', 270, 372, { size: 34, rows: 2, w: 430, fill: '#fff', box: INK, pop: t - p.stamp - Math.min(1.2, (this.len[5] || 2) * 0.40) }); }
      // the channel
      x.fillStyle = '#e8102f'; box(x, 18, 18, 88, 30, 6); x.fill(); x.fillStyle = Math.floor(t * 2) % 2 ? '#fff' : 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(35, 33, 6, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 18px ' + SANS; x.textAlign = 'left'; x.direction = 'ltr'; x.fillText('LIVE', 48, 39.5);
      x.textAlign = 'right'; x.font = '900 24px ' + SANS; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = '#7a0c3f'; x.strokeText('SHOP 27', 522, 42); x.fillStyle = '#ffe23f'; x.fillText('SHOP 27', 522, 42);
      if (!sold) { x.fillStyle = INK; x.fillRect(0, 904, 540, 56); x.fillStyle = '#ffe23f'; x.fillRect(0, 900, 540, 5); x.font = '800 27px ' + SANS; x.textAlign = 'left'; x.textBaseline = 'middle'; var s = (this.name ? this.name + '   \u2605   ' : '') + '0-800-' + this.year + '   \u2605   ' + this.w[0] + '   \u2605   '; k = x.measureText(s).width; for (a = -((t * 90) % k); a < 540; a += k) { x.fillStyle = '#fff'; x.fillText(s, a, 934); } x.textBaseline = 'alphabetic'; }
    }
  };

  /* ================================================================== the wildlife programme */
  SKITS.wild = {
    packs: ['all', 'wild', 'bed-wild', 'bed-drop'], still: function (p) { return p.drop + 60 / 138 * 4.4; },
    plan: function (p, t) {
      var n = this.len, d = function (i) { return n[i] || 2.4; }; p.bpm = 138; p.a = t + 0.35; this.cue(t - 0.1, 'savanna', 0.38, { stop: 1e9 }); this.cue(t, 'bed', 0.34, { bed: 1, stop: 2e9 }); this.cue(p.a, 'v0', 1.05);
      p.eat = p.a + d(0) + 0.35; this.cue(p.eat + 0.05, 'v1', 1.05); p.nap = p.eat + d(1) * (this.tl === 'de' || this.tl === 'zh' ? 0.52 : 0.55); this.cue(p.eat + 0.1, 'munch', 0.5, { stop: p.nap - 0.1 }); this.cue(p.nap + 0.45, 'snore', 0.42);
      p.wake = Math.max(p.eat + d(1) + 0.5, p.nap + 1.7); this.cue(p.wake + 0.02, 'pop', 0.5); this.cue(p.wake + 0.15, 'v2', 1.05); p.drop = p.wake + d(2) + 0.40; this.cue(p.drop, 'drop', 0.80, { bed: 1, stop: 3e9, vol: [] });
      p.far = p.drop + 60 / 138 * 6; p.near = p.far + d(3) + 0.40; this.cue(p.far + 0.15, 'v3', 1.15); p.end = p.near + 60 / 138 * 4; this.cue(p.near, 'cheer', 0.35); this.cue(p.end + 0.35, 'v4', 1.05); this.cards = Math.max(2.9, d(4) + 1.1);
      this.cues.forEach(function (c) { if (c.id === 'drop') { c.vol = [[p.far, 0.16, 0.02], [p.near, 0.80, 0.02]]; c.stop = p.end + 0.1; c.fall = 0.25; } if (c.stop === 2e9) { c.stop = p.wake; c.fall = 0.04; } if (c.stop === 1e9) { c.stop = p.end + 1.5; c.fall = 0.5; } }); this.cue(p.end + 0.05, 'chord');
    },
    set: function () {                                                     // the evening, painted once
      var c = this.sky = d.createElement('canvas'), x, g, i, j, self = this, r = this.R; c.width = 1520; c.height = 1920; x = c.getContext('2d'); x.scale(2, 2); g = x.createLinearGradient(0, 0, 0, 640); [[0, '#54307f'], [0.35, '#c8447a'], [0.68, '#ff8a4c'], [1, '#ffd878']].forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, 760, 960);
      g = x.createRadialGradient(420, 500, 20, 420, 500, 330); g.addColorStop(0, 'rgba(255,240,170,.9)'); g.addColorStop(1, 'rgba(255,200,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 760, 960); x.fillStyle = '#fff2b8'; x.beginPath(); x.arc(420, 500, 96, 0, 7); x.fill();
      x.fillStyle = '#a8466e'; x.beginPath(); x.moveTo(0, 620); [[60, 560], [130, 600], [230, 520], [330, 610], [450, 575], [560, 610], [650, 540], [760, 600]].forEach(function (p) { x.lineTo(p[0], p[1]); }); x.lineTo(760, 700); x.lineTo(0, 700); x.fill();
      x.fillStyle = '#d9743f'; x.fillRect(0, 612, 760, 400); g = x.createLinearGradient(0, 612, 0, 960); g.addColorStop(0, '#f0994e'); g.addColorStop(0.5, '#a94a3c'); g.addColorStop(1, '#4a1f45'); x.fillStyle = g; x.fillRect(0, 612, 760, 400);
      [[110, 640, 1.1], [660, 632, 0.9], [330, 622, 0.5]].forEach(function (p) { x.save(); x.translate(p[0], p[1]); x.scale(p[2], p[2]); x.fillStyle = x.strokeStyle = '#3a1838'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(6, -70, -8, -110); x.moveTo(0, -60); x.quadraticCurveTo(22, -90, 40, -118); x.stroke(); [[-20, -130, 92, 22], [34, -146, 84, 20], [4, -160, 60, 18]].forEach(function (e) { x.beginPath(); x.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); x.fill(); }); x.restore(); });
      this.grass = [['#8a3a3f', 74, 60], ['#5b2a48', 110, 46], ['#2e1436', 170, 40]].map(function (L, n) { var c = d.createElement('canvas'), x = c.getContext('2d'), i; c.width = 1560; c.height = 480; x.scale(2, 2); x.fillStyle = L[0]; for (i = 0; i < L[2] * 4; i++) { var X = self.R[(i * 7 + n) % 260] * 40 + i * 780 / (L[2] * 4) - 20, h = L[1] * (0.55 + 0.6 * self.R[(i * 3 + n * 9) % 260]), w = 5 + 5 * self.R[i % 260], b = (self.R[(i + 50) % 260] - 0.5) * 50; x.beginPath(); x.moveTo(X - w, 240); x.quadraticCurveTo(X, 240 - h * 0.6, X + b, 240 - h); x.quadraticCurveTo(X + w * 0.8, 240 - h * 0.5, X + w, 240); x.fill(); } return c; });
    },
    draw: function (x, t, p) {
      var G = this.hero, b = (t - p.drop) / 60 * p.bpm, wild = t >= p.drop, far = t >= p.far && t < p.near, i, q, k, u, self = this, H = 300, X = 270, Y = 900, S = {}, z = 1, cx = 270, cy = 480, tune = wild ? Math.exp(-(b - Math.floor(b)) * 5) : 0, sleep = 0, eat = 0;
      function grass(n, y) { x.save(); x.translate(270, y); x.transform(1, 0, (wild ? 0.16 * Math.sin(b * Math.PI) : 0.05 * Math.sin(t * 1.3 + n)) * (n === 2 ? 1 : 0.7), 1, 0, 0); x.drawImage(self.grass[n], -390, -240, 780, 240); x.restore(); }
      if (t < p.eat) { k = ease((t - p.a - 1.2) / 1.1); Y = 900 + 330 * (1 - k); q = idle(t * 2); q.lh = [-0.42, 0.2]; q.rh = [0.42, 0.2]; u = t - p.a - 2.2; q = u > 0 ? rot(q, Math.PI * ease(Math.sin(u * 2.4) * 0.5 + 0.5)) : q; z = lerp(1.0, 1.25, ease((t - p.a - 0.8) / 2.2)); cy = lerp(480, 560, ease((t - p.a - 0.8) / 2.2)); }
      else if (t < p.nap) { eat = 1; k = Math.abs(Math.sin((t - p.eat) * 9)); q = pose({ rh: [0.16 + 0.10 * k, G.f.fy - 0.22 * (G.suit ? 1 : 0) - 0.08 * k], lh: [-0.36, 0.16], sy: 1 - 0.045 * k, sx: 1 + 0.05 * k, lean: 0.03 * Math.sin(t * 9) }); z = 1.32; cy = 610; Y = 910; }
      else if (t < p.wake) { sleep = t - p.nap; k = ease(sleep / 0.35); u = 0.5 + 0.5 * Math.sin((t - p.nap - 0.45) * 2.8); q = pose({ turn: -Math.PI / 2 * k, lh: [-0.42, 0.10], rh: [0.42, 0.55], sx: 1 + 0.05 * u, sy: 1 - 0.02 * u, lf: [-0.17, 0.02], rf: [0.17, 0.02] }); Y = 930 - 30 * k + 60 * k; z = 1.32; cy = 610; }
      else if (!wild) { u = t - p.wake; k = Math.exp(-u * 6) * Math.sin(u * 30); q = pose({ sy: 1.05 + 0.2 * k, sx: 0.97 - 0.12 * k, lh: [-0.44, 0.30], rh: [0.40, G.f.fy + 0.02], bend: 0.05 }); if (u > 0.9) q.lean = 0.06 * Math.sin(u * 9); z = lerp(1.32, 1.62, ease(u / (p.drop - p.wake))); cy = lerp(610, 640, ease(u / 1.5)); Y = 910; }
      else { q = moved(G, [2, 5, 1, 3], b); H = far ? 238 : 330; Y = 905; z = 1 + 0.03 * tune; if (!far) q.turn = q.turn || 0; if (t > p.near) { q = moved(G, [1, 2], b); q.flip = q.flip * (Math.floor(b / 2) % 2 ? -1 : 1); } }
      x.save();
      if (far) { x.beginPath(); x.rect(0, 0, 540, 960); x.clip(); z = 0.72; cy = 708; }
      shot(x, z, cx, cy, wild && !far ? 0.015 * Math.sin(b * Math.PI / 2) : 0);
      x.drawImage(this.sky, -110, -40, 760, 960); if (far) { x.fillStyle = '#4a1f45'; x.fillRect(-300, 900, 1200, 400); }
      if (wild) { x.save(); x.globalCompositeOperation = 'overlay'; x.fillStyle = ['#ff2f7d', '#2ec4ff', '#ffd23f', '#7b5cff'][Math.floor(b) % 4 < 0 ? 0 : Math.floor(b) % 4]; x.globalAlpha = 0.35 + 0.25 * tune; x.fillRect(-300, -300, 1200, 1500); x.restore(); x.save(); x.globalCompositeOperation = 'screen'; for (i = 0; i < 5; i++) { x.fillStyle = 'rgba(' + ['255,90,160', '90,200,255', '255,220,90', '160,110,255', '90,255,170'][i] + ',.28)'; x.beginPath(); u = Math.sin(t * 1.7 + i * 1.9) * 0.5; x.moveTo(70 + i * 100, -40); x.lineTo(70 + i * 100 + Math.sin(u - 0.10) * 1100, 900); x.lineTo(70 + i * 100 + Math.sin(u + 0.10) * 1100, 900); x.fill(); } x.restore(); }
      // the herd
      for (i = 0; i < this.crowd.length; i++) { var g = this.crowd[i], hx = (this.R[i] * 760 - 110 + (wild ? 0 : (t - p.a) * (10 + 8 * this.R[i + 20]))) , hy = 650 + (i % 3) * 26, still = t > p.wake && !wild; if (hx > 640) hx -= 760; this.act(x, g, hx, hy, 40, wild ? moved(g, [0, 1, 5, 2], b + this.R[i] * 0.1) : still ? idle(t) : walk(t * 2.2 + i), { hat: wild ? back((t - p.drop - this.R[i] * 0.6) / 0.3) : 0, look: still || wild ? [0, 0.2] : [0.7, 0.6], big: still ? 1.35 : 1, eyes: 1, shout: wild ? 1 : 0 }); }
      grass(0, 800);
      // the others come out of the grass
      if (wild) for (i = 0; i < Math.min(5, this.crew.length); i++) { var c = this.crew[i], P = [[74, 800], [466, 800], [150, 760], [390, 760], [270, 742]][i]; k = back((t - p.drop - 0.15 - i * 0.14) / 0.4); this.act(x, c, P[0], P[1] + 200 * (1 - k), i < 2 ? 150 : 120, moved(c, [[5, 1], [1, 5], [2, 0], [0, 2], [5, 2]][i], b), { shout: 1 }); }
      grass(1, 880);
      this.act(x, G, X, Y, H, q, { hat: 1 });
      if (eat) { var h = grip(G, H, X, Y, q, q.rh); emo(x, this.tl === 'ru' || this.tl === 'uk' ? E.salad : E.leg, h[0], h[1], 84, -0.5); for (i = 0; i < 9; i++) { k = ((t - p.eat) * 2.4 + this.R[i]) % 1; x.fillStyle = ['#9be15d', '#ffd23f', '#c4561a'][i % 3]; x.beginPath(); x.arc(270 + (this.R[i + 9] - 0.5) * 190 * k, 640 + 230 * k * k - 60 * k, 4.5, 0, 7); x.fill(); } }
      if (sleep > 0.3) for (i = 0; i < 3; i++) { k = ((t - p.nap) * 0.55 + i / 3) % 1; x.save(); x.globalAlpha = Math.min(1, 3 * k) * (1 - k) * 1.6; x.translate(150 + 120 * k, 700 - 170 * k); x.rotate(0.2 * Math.sin(t * 3 + i)); x.font = '900 ' + (26 + 34 * k) + 'px ' + SANS; x.lineWidth = 8; x.strokeStyle = INK; x.lineJoin = 'round'; x.textAlign = 'center'; x.direction = 'ltr'; x.strokeText('Z', 0, 0); x.fillStyle = '#fff'; x.fillText('Z', 0, 0); x.restore(); }
      if (t > p.wake) for (i = 0; i < (wild ? 9 : 2); i++) { k = ((t - p.wake) * (wild ? 0.6 : 0.42) + i / (wild ? 9 : 2)) % 1; note(x, wild ? this.R[i] * 540 : 430 - 40 * i, 640 - 330 * k, 40 + 18 * this.R[i], 0.4 * Math.sin(t * 4 + i), Math.min(k * 5, 2 - 2 * k), i); }
      if (t > p.wake && t < p.wake + 0.7) this.text(x, '!', 270 + 118, 520, { size: 96, rows: 1, fill: '#ffd23f', line: INK, pop: t - p.wake });
      grass(2, 985); if (far) { x.fillStyle = '#2e1436'; x.fillRect(-300, 984, 1200, 400); } x.restore();
      if (wild) { this.sprinkle(x, t - p.drop, far ? 0.5 : 1); if (t - p.drop < 0.15) { x.fillStyle = 'rgba(255,255,255,' + (1 - (t - p.drop) / 0.15) + ')'; x.fillRect(0, 0, 540, 960); } }
      // binoculars
      k = t < p.a + 2.3 ? 1 - ease((t - p.a - 1.7) / 0.6) : far ? 1 : 0;
      if (k > 0) this.lens = [270 + 9 * Math.sin(t * 1.4), 470 + 7 * Math.cos(t * 1.9), lerp(760, 172, k), lerp(0, 104, k)];
      if (k > 0) this.goggles(x, k, far, t);
      // subtitles, and the camera's own marks
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.lineCap = 'butt'; [[24, 24, 1, 1], [516, 24, -1, 1]].forEach(function (c) { x.beginPath(); x.moveTo(c[0], c[1] + 34 * c[3]); x.lineTo(c[0], c[1]); x.lineTo(c[0] + 34 * c[2], c[1]); x.stroke(); });
      x.fillStyle = Math.floor(t * 1.6) % 2 ? '#ff2f45' : 'rgba(255,47,69,.25)'; x.beginPath(); x.arc(46, 50, 7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '700 19px ' + SANS; x.textAlign = 'left'; x.direction = 'ltr'; x.fillText('REC', 60, 57); x.textAlign = 'right'; x.fillText('PLANET ' + this.year, 494, 57);
      var L = [[p.a, p.eat - 0.1, 0], [p.eat + 0.05, p.wake - 0.1, 1], [p.wake + 0.15, p.drop - 0.05, 2], [p.far + 0.15, p.near + 0.5, 3]].filter(function (c) { return t >= c[0] && t < c[1]; })[0]; if (L) this.text(x, this.say[L[2]], 270, 868, { size: 32, rows: 3, w: 440, fill: '#fff', box: 'rgba(10,5,20,.72)', pop: (t - L[0]) * 2, left: L[1] - t });
    }
  };
  // two round windows in the dark
  Skit.prototype.goggles = function (x, k, far, t) {
    var L = this.lens, c = this.mask || (this.mask = d.createElement('canvas')), y; c.width = 540; c.height = 960; y = c.getContext('2d'); y.fillStyle = '#07040d'; y.fillRect(0, 0, 540, 960); y.globalCompositeOperation = 'destination-out'; [-1, 1].forEach(function (s) { y.beginPath(); y.arc(L[0] + s * L[3], L[1], L[2], 0, 7); y.fill(); }); x.drawImage(c, 0, 0, 540, 960);
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(L[0] - 60, L[1]); x.lineTo(L[0] + 60, L[1]); for (var i = -5; i < 6; i++) { x.moveTo(L[0] + i * 12, L[1] - (i % 5 ? 4 : 9)); x.lineTo(L[0] + i * 12, L[1] + (i % 5 ? 4 : 9)); } x.stroke();
  };
  Skit.prototype.sprinkle = function (x, t, al, hearts) {
    for (var i = 0; i < 70; i++) { var r = this.R, k = (t * (0.22 + 0.2 * r[i]) + r[i + 70]) % 1, X = r[i + 140] * 560 - 10 + 24 * Math.sin(t * 3 + i), Y = -20 + 1000 * k; if (t < 3 && k * 1000 > t * 520) continue; if (hearts && i % 5 === 0) { emo(x, E.heart, X, Y, 22, 0, al); continue; } x.save(); x.globalAlpha = al; x.translate(X, Y); x.rotate(i + t * 4); x.scale(1, Math.cos(t * 7 + i)); x.fillStyle = SHOES[i % 6]; x.fillRect(-6, -4, 12, 8); x.restore(); }
  };

  /* ================================================================== the soap opera */
  SKITS.soap = {
    packs: ['all', 'soap', 'bed-soap'], still: function (p) { return p.b + 0.9; },
    plan: function (p, t) {
      var n = this.len, d = function (i) { return n[i] || 2.2; }, i; this.cue(t - 0.1, 'bed', 0.55, { bed: 1, stop: 1e9 }); this.cue(t + 0.15, 'thunder', 0.55); p.t0 = t;
      p.a = t + 1.35; this.cue(p.a, 'v0', 1.05, { duck: 0.55 }); p.b = p.a + d(0) + 0.15; this.cue(p.b + 0.05, 'v1', 1.05, { duck: 0.55 }); p.c = p.b + d(1) + 0.15; this.cue(p.c + 0.05, 'v2', 1.05, { duck: 0.5 });
      p.dun = p.c + d(2) + 0.12; for (i = 0; i < 3; i++) this.cue(p.dun + i * 0.46, 'dun', 0.60 + 0.12 * i, { rate: [1, 1.06, 0.82][i], stop: i < 2 ? p.dun + i * 0.46 + 0.42 : undefined }); this.cue(p.dun + 0.95, 'gasp', 0.36); this.cue(p.dun + 0.9, 'thunder', 0.5);
      p.faint = p.dun + 2.05; p.thud = p.faint + 0.62; this.cue(p.thud, 'thud', 1); p.d = p.thud + 0.75; this.cue(p.d + 0.05, 'v3', 1.05); p.door = p.d + d(3) + 0.05; this.cue(p.door, 'door', 0.75); p.e = p.door + 1.15; this.cue(p.e, 'v4', 1.05); p.hug = p.e + 0.95; this.cue(p.hug, 'cheer', 0.45); p.end = Math.max(p.hug + 1.5, p.e + d(4) + 0.35);
      this.cues.forEach(function (c) { if (c.stop === 1e9) { c.stop = p.dun; c.fall = 0.03; } }); this.cue(p.end + 0.05, 'chord'); this.cards = 2.9;
    },
    set: function () {                                                     // a very rich living room
      var c = this.room = d.createElement('canvas'), x, g, i, j, self = this; c.width = 1080; c.height = 1920; x = c.getContext('2d'); x.scale(2, 2); g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#4a0f2a'); g.addColorStop(1, '#8a1f3f'); x.fillStyle = g; x.fillRect(0, 0, 540, 960);
      x.fillStyle = 'rgba(255,190,110,.10)'; for (i = 0; i < 9; i++) for (j = 0; j < 13; j++) { x.save(); x.translate(i * 68 + (j % 2 ? 34 : 0), j * 60 + 10); x.beginPath(); x.ellipse(0, 0, 9, 20, 0, 0, 7); x.ellipse(0, 0, 20, 7, 0, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = '#5a2a17'; x.fillRect(0, 742, 540, 18); x.fillStyle = '#7a3d1f'; x.fillRect(0, 760, 540, 200); x.strokeStyle = 'rgba(40,14,8,.5)'; x.lineWidth = 2; for (i = -6; i < 16; i++) { x.beginPath(); x.moveTo(270 + (i - 5) * 62, 760); x.lineTo(270 + (i - 5) * 128, 960); x.stroke(); }
      x.fillStyle = 'rgba(190,30,60,.75)'; x.beginPath(); x.ellipse(270, 880, 250, 56, 0, 0, 7); x.fill(); x.strokeStyle = '#ffcf7a'; x.lineWidth = 4; x.beginPath(); x.ellipse(270, 880, 232, 48, 0, 0, 7); x.stroke();
      // gold frame with the last photo of the profile
      var P = this.crew[this.crew.length - 1]; x.fillStyle = '#c98f2e'; box(x, 292, 180, 196, 226, 8); x.fill(); x.strokeStyle = '#ffe0a0'; x.lineWidth = 4; box(x, 302, 190, 176, 206, 5); x.stroke(); x.fillStyle = '#2b0d1c'; x.fillRect(310, 198, 160, 190); x.save(); x.beginPath(); x.rect(310, 198, 160, 190); x.clip(); var k = Math.max(160 / P.W, 190 / P.H); x.drawImage(P.cv, 390 - (P.W / 2 + P.pad) * k, 293 - (P.H / 2 + P.pad) * k, (P.W + 2 * P.pad) * k, (P.H + 2 * P.pad) * k); x.fillStyle = 'rgba(120,60,20,.25)'; x.fillRect(310, 198, 160, 190); x.restore();
      // the little table with a candle
      x.fillStyle = '#3b1710'; x.fillRect(476, 640, 8, 130); x.beginPath(); x.ellipse(480, 640, 48, 11, 0, 0, 7); x.fill(); x.fillStyle = '#fff3d0'; x.fillRect(473, 588, 14, 48);
    },
    draw: function (x, t, p) {
      var G = this.hero, A = this.crew[0], B = this.crew[1], self = this, i, k, u, q, day = ease((t - p.door) / 0.5), fl = [p.t0 + 0.2, p.dun + 0.92, p.dun + 1.10].reduce(function (m, a) { var u = t - a; return u > 0 && u < 0.5 ? Math.max(m, Math.exp(-u * 9) * (Math.sin(u * 70) > -0.4 ? 1 : 0.3)) : m; }, 0);
      function room() {
        x.drawImage(self.room, 0, 0, 540, 960);
        // the window
        var g = x.createLinearGradient(0, 170, 0, 540); if (day > 0.5) { g.addColorStop(0, '#ff9ecb'); g.addColorStop(1, '#ffe08a'); } else { g.addColorStop(0, '#16204d'); g.addColorStop(1, '#33427f'); } x.fillStyle = '#e9dcc4'; box(x, 46, 162, 196, 396, 98); x.fill(); x.save(); box(x, 58, 174, 172, 372, 86); x.clip(); x.fillStyle = g; x.fillRect(50, 160, 200, 400); if (fl > 0.05) { x.fillStyle = 'rgba(220,230,255,' + fl + ')'; x.fillRect(50, 160, 200, 400); }
        if (day < 0.5) { x.strokeStyle = 'rgba(200,215,255,.6)'; x.lineWidth = 2; x.beginPath(); for (var i = 0; i < 34; i++) { var a = (t * 2.2 + self.R[i]) % 1, X = 50 + self.R[i + 40] * 200; x.moveTo(X, 160 + a * 420); x.lineTo(X - 6, 160 + a * 420 + 26); } x.stroke(); } else emo(x, E.heart, 144, 330, 90, 0.05 * Math.sin(t * 4)); x.restore(); x.fillStyle = '#e9dcc4'; x.fillRect(139, 170, 9, 380); x.fillRect(56, 340, 176, 9);
        x.fillStyle = '#b3123c'; [[0, 74], [212, 60]].forEach(function (c, n) { x.beginPath(); x.moveTo(c[0], 130); x.lineTo(c[0] + c[1], 130); x.quadraticCurveTo(c[0] + c[1] * (n ? 1.0 : 0.9) + 6 * Math.sin(t * 1.5), 400, c[0] + (n ? c[1] : c[1] * 0.45), 640); x.lineTo(c[0] + (n ? c[1] * 0.45 : 0), 640); x.quadraticCurveTo(c[0] + (n ? 6 : 0), 400, c[0], 130); x.fill(); }); x.fillStyle = '#d8952f'; box(x, -10, 118, 300, 16, 8); x.fill();
        emo(x, '\ud83d\udd25', 480, 572, 26 + 3 * Math.sin(t * 17), 0.1 * Math.sin(t * 11));
        x.fillStyle = 'rgba(16,4,30,' + (0.34 * (1 - day)) + ')'; x.fillRect(0, 0, 540, 960); if (fl > 0.05) { x.fillStyle = 'rgba(210,220,255,' + 0.5 * fl + ')'; x.fillRect(0, 0, 540, 960); }
      }
      function lines(col) { x.save(); x.globalAlpha = 0.5; for (var i = 0; i < 46; i++) { var a = i / 46 * TAU + self.R[(i + Math.floor(t * 14)) % 260] * 0.1, r = 330 + 120 * self.R[(i * 3 + Math.floor(t * 14)) % 260]; x.fillStyle = col; x.beginPath(); x.moveTo(270 + Math.cos(a) * r, 480 + Math.sin(a) * r * 1.3); x.lineTo(270 + Math.cos(a - 0.025) * 900, 480 + Math.sin(a - 0.025) * 1200); x.lineTo(270 + Math.cos(a + 0.025) * 900, 480 + Math.sin(a + 0.025) * 1200); x.fill(); } x.restore(); }
      var sit = function (s, a, n) { if (t > a) self.text(x, self.say[n], 270, 868, { size: 36, rows: 3, w: 450, fill: '#ffe9a8', line: '#1a0610', lw: 0.24, pop: (t - a) * 1.6 }); };
      x.save();
      if (t < p.b) {                                                       // two of them, the rain, a secret
        k = ease((t - p.t0) / (p.b - p.t0)); shot(x, lerp(1, 1.13, k), 270, lerp(480, 560, k)); room(); this.act(x, A, 148, 880, 178, talk(t, t > p.a && t < p.a + (this.len[0] || 2)), { hat: 0, look: [0.8, 0], eyes: 1 }); q = idle(t * 1.4); q.lh = [-0.40, 0.50]; q.lean = -0.06; if (t > p.b - 0.35) q = gasp(t - p.b + 0.35); this.act(x, G, 384, 892, 258, q);
      } else if (t < p.c) {                                                // the star does not want to hear it
        k = (t - p.b) / (p.c - p.b); shot(x, 1.06 + 0.10 * k, 270, 480, 0.03 * Math.sin(t * 2)); x.save(); shot(x, 1.7, 330, 380); room(); x.restore(); x.fillStyle = 'rgba(30,4,30,.35)'; x.fillRect(-60, -60, 660, 1080); q = talk(t, true); q.rh = [0.62 + 0.05 * Math.sin(t * 16), 0.86]; q.lh = [-0.30, G.f.fy + 0.30]; q.lean = 0.10 * Math.sin(t * 5); this.act(x, G, 270, 1080, 560, q);
        for (i = 0; i < 10; i++) { u = ((t - p.b) * 1.1 + i / 10) % 1; var s = i % 2 ? 1 : -1; emo(x, E.drop, 270 + s * (90 + 190 * u), 470 - 190 * u + 560 * u * u, 40, s * 0.5, 1); }
      } else if (t < p.dun) {
        k = (t - p.c) / (p.dun - p.c); shot(x, 1 + 0.16 * k, 270, 520); x.save(); shot(x, 1.7, 200, 420); room(); x.restore(); x.fillStyle = 'rgba(30,4,30,.35)'; x.fillRect(-60, -60, 660, 1080); q = talk(t, true); q.rh = [0.75, 0.75 + 0.1 * Math.sin(t * 18)]; this.act(x, A, 270, 1010, 440, q, { hat: 0, look: [0, 0.1], eyes: 1, big: 1.25 });
      } else if (t < p.faint) {                                            // dun, dun, DUN
        i = Math.min(2, Math.floor((t - p.dun) / 0.46)); u = t - p.dun - i * 0.46; var who = [G, B, this.wow || (this.wow = this.type('?', 300, '#ffd23f'))][i === 2 && t - p.dun > 1.5 ? 0 : i], big = who === G ? 520 : who === B ? 400 : 330; k = 1 + 0.38 * back(u / 0.12) + 0.06 * u; x.fillStyle = ['#5b0f3a', '#3a0f5b', '#5b0f1a'][i]; x.fillRect(0, 0, 540, 960); rays(x, 270, 480, 18, i * 0.4 + t * 0.2, ['#7d1650', '#54208a', '#8a1626'][i], 1000); x.save(); shot(x, k, 270, 480, [-0.05, 0.06, -0.04][i]); this.act(x, who, 270, who === G ? 960 : 860, big, gasp(u), { hat: 0, eyes: 1, big: 1.4, look: [0, 0], shout: 1 }); x.restore(); lines('#fff'); if (u < 0.07) { x.fillStyle = 'rgba(255,255,255,' + (0.9 - u * 12) + ')'; x.fillRect(0, 0, 540, 960); }
      } else {                                                             // down it goes; then the door
        k = ease((t - p.d) / 0.6); u = t - p.thud; shot(x, lerp(1, 1.06, k), lerp(270, 285, k), lerp(480, 510, k), u > 0 ? 0.012 * Math.exp(-u * 8) * Math.sin(u * 60) : 0); room();
        if (t > p.door) { x.save(); var g = x.createRadialGradient(540, 640, 20, 540, 640, 620); g.addColorStop(0, 'rgba(255,248,214,' + 0.95 * day + ')'); g.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 600, 960); x.globalAlpha = 0.5 * day; x.beginPath(); x.rect(0, 0, 600, 960); x.clip(); rays(x, 545, 640, 16, t * 0.25, 'rgba(255,240,180,.55)', 900); x.restore(); }
        this.act(x, A, lerp(84, 70, k), 850, 150, u > 0 && t < p.e ? pose({ lean: 0.12, lh: [-0.4, 0.3], rh: [0.4, 0.6] }) : moved(A, 5, t * 2), { hat: 0, look: u > 0 && t < p.d ? [0.3, 0.9] : [0.8, 0], eyes: 1, big: u > 0 && u < 0.7 ? 1.3 : 1 });
        // the news comes from the side
        u = t - p.d; if (u > -0.1) { q = t < p.door ? talk(t, true) : moved(B, 5, t * 2); q.lean += -0.10; this.act(x, B, 540 - 128 * back((u + 0.1) / 0.3) + (t > p.door ? -150 * ease((t - p.door) / 0.5) : 0), 806 - 10 * day, 140, q, { hat: 1, look: [-0.8, 0.3], eyes: 1, shout: 1 }); }
        // the star
        if (t < p.e) { k = clamp((t - p.faint) / 0.62, 0, 1); k = k * k; u = t - p.thud; q = pose({ turn: Math.PI / 2 * (k + (u > 0 ? 0.05 * Math.exp(-u * 7) * Math.sin(u * 30) : 0)), lh: [-0.30, 0.75], rh: [0.36, 0.92], bend: 0.05, lf: [-0.17, 0], rf: [0.17, 0.1 * k] }); this.act(x, G, lerp(250, 225, k), 900 + 34 * k, 270, q); if (u > 0 && u < 0.6) for (i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,196,150,' + 0.40 * (1 - u / 0.6) + ')'; x.beginPath(); x.arc(225 + (i - 4) * 46 * (1 + u), 912 - 34 * u - 10 * (i % 2), 10 + 20 * u, 0, 7); x.fill(); } if (u > 0.3) for (i = 0; i < 4; i++) emo(x, E.star, 345 + Math.cos(t * 4 + i * 1.57) * 66, 704 + Math.sin(t * 4 + i * 1.57) * 18, 30, 0); }
        else { u = t - p.e; k = ease(u / 0.35); var hop = Math.abs(Math.sin(clamp(u / 0.95, 0, 1) * Math.PI * 2)) * 44, hugging = t > p.hug; q = hugging ? pose({ lh: [0.45, 0.62], rh: [0.72, 0.55], lean: 0.10 + 0.05 * Math.sin(t * 7), bend: 0.2 + 0.1 * Math.sin(t * 14) }) : pose({ turn: Math.PI / 2 * (1 - k), lh: [-0.55, 0.9], rh: [0.7, 0.85], lean: 0.08, lf: [-0.25, 0.1], rf: [0.25, 0.1] }); this.act(x, G, lerp(225, 158, ease(u / 0.9)), 912 - hop, 264, q);   }
        // 2, 0, 2, 7
        for (i = 0; i < 4; i++) { var n = this.nums || (this.nums = this.year.split('').map(function (c, i) { return self.type(c, 120, ['#ffb703', '#ff3b5c', '#19c37d', '#2e8bff'][i % 4]); })); if (t < p.door + 0.1) break; u = t - p.door - 0.15; k = ease(u / 1.4); var X = 800 - 215 * k + (i - 1.5) * 78, hug = t > p.hug, wx = lerp(X, 378 + (i - 1.5) * 70, ease((t - p.e) / 0.8)); q = hug ? moved(n[i], 5, t * 2.4 + i * 0.3) : walk(t * 5 + i); if (!hug) { q.lh = [-0.60, 0.72]; q.rh = [0.60, 0.72]; } this.act(x, n[i], wx, 902 + (i % 2) * 12, 100, q, { eyes: 1, look: [-0.7, 0], hat: 0, shout: 1 }); }
        if (t > p.hug) for (i = 0; i < 12; i++) { u = ((t - p.hug) * 0.7 + this.R[i]) % 1; emo(x, E.heart, 270 + (this.R[i + 30] - 0.5) * 420, 760 - 620 * u, 30 + 44 * this.R[i + 60], 0.3 * Math.sin(t * 3 + i), Math.min((t - p.hug) * 4, 2 - 2 * u)); }
      }
      x.restore(); shade(x, 0.5);
      if (t < p.b) sit(x, p.a, 0); else if (t < p.c) sit(x, p.b, 1); else if (t < p.dun) sit(x, p.c, 2); else if (t > p.d && t < p.door + 0.3) sit(x, p.d, 3); else if (t > p.e) sit(x, p.e, 4);
      if (t < p.a + 0.05) { k = t - p.t0; this.text(x, this.name || this.lines[0], 270, 250, { size: 82, rows: 1, w: 470, fancy: 1, fill: '#ffd98a', line: '#3a0716', lw: 0.12, pop: k - 0.1, left: p.a - t }); this.text(x, this.w[4] + ' ' + this.year, 270, 340, { size: 30, rows: 1, fill: '#fff', pop: k - 0.35, left: p.a - t }); }
    },
    over: function (x, u) { if (u > 0.4) this.text(x, this.w[5], 270, 90, { size: 44, rows: 1, w: 460, fancy: 1, fill: '#fff', line: '#3a0716', lw: 0.12, pop: u - 0.4 }); }
  };

  /* ================================================================== the boy band */
  var DISH = { hi: '\ud83e\udd5f', ar: '\ud83e\uded3' };
  SKITS.band = {
    packs: ['all', 'band'], still: function (p) { return p.t0 + 1.35; },
    plan: function (p, t) { p.bpm = 108; p.t0 = t; this.cue(t - 0.02, 'song', 0.95); this.cue(t - 0.3, 'fans', 0.30); p.line = 8 * 60 / 108; p.end = t + p.line * 4 - 0.15; this.cue(p.end - 0.1, 'fans', 0.32); this.cards = 2.6; },
    set: function () { this.big = this.rows([this.name || this.lines[0].replace(/[,\u060c\uff0c\u3001]$/, '')], 400, [150], 0); },
    draw: function (x, t, p) {
      var b = (t - p.t0) / 60 * p.bpm, L = clamp(Math.floor(b / 8), 0, 3), v = b - L * 8, G = this.hero, i, k, q, u, self = this, beat = Math.exp(-(b - Math.floor(b)) * 4), close = (L === 0 || L === 2) && v >= 4, rain = L === 3, z = 1, cy = 480, hue = [[72, 20, 130], [150, 20, 96], [22, 40, 130], [110, 16, 60]][L];
      var g = x.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, '#0b0626'); g.addColorStop(0.7, 'rgb(' + hue.join(',') + ')'); g.addColorStop(1, '#0b0626'); x.fillStyle = g; x.fillRect(0, 0, 540, 960); x.save();
      if (close) { z = 1.0 + 0.05 * (v - 4) / 4; } else { z = 1 + 0.04 * v / 8 + 0.012 * beat; if (rain) { z = 1.08 - 0.05 * v / 8; } }
      shot(x, z, 270, cy, close ? 0.02 * Math.sin(b * 0.6) : 0);
      // screen with the name, beams
      x.save(); if (close) { x.translate(270, 330); x.scale(1.5, 1.5); x.translate(-270, -250); } x.fillStyle = '#160a3e'; box(x, 40, 96, 460, 260, 18); x.fill(); x.save(); box(x, 48, 104, 444, 244, 12); x.clip(); x.fillStyle = 'rgba(255,80,160,.18)'; x.fillRect(40, 96, 460, 260); for (i = 0; i < 12; i++) { u = (t * 0.22 + this.R[i]) % 1; emo(x, L === 1 && v < 6 ? DISH[this.tl] || E.salad : E.heart, 48 + this.R[i + 20] * 444, 370 - 290 * u, 26 + 34 * this.R[i + 40], 0.3 * Math.sin(t * 2 + i), 0.55); } x.save(); x.translate(270, 226); k = 1 + 0.05 * beat; x.scale(k, k); g = x.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ff9fd0'); x.shadowColor = '#ff3b9d'; x.shadowBlur = 40; this.big.draw(x, 0, -this.big.h / 2, g); x.restore(); x.fillStyle = 'rgba(0,0,20,.16)'; for (i = 0; i < 62; i++) x.fillRect(48, 104 + i * 4, 444, 1.4); x.restore(); x.lineWidth = 5; x.strokeStyle = '#ff62ad'; box(x, 40, 96, 460, 260, 18); x.stroke();
      for (i = 0; i < 16; i++) { x.fillStyle = (i + Math.floor(b * 2)) % 2 ? '#fff3b0' : '#ff9d1f'; x.beginPath(); x.arc(54 + i * 28.8, 90, 5, 0, 7); x.fill(); x.beginPath(); x.arc(54 + i * 28.8, 362, 5, 0, 7); x.fill(); } x.restore();
      x.save(); x.globalCompositeOperation = 'screen'; for (i = 0; i < 6; i++) { u = Math.sin(b * 0.39 + i * 1.3) * 0.42; k = 30 + i * 96; g = x.createLinearGradient(k, -20, k + Math.sin(u) * 800, 800); g.addColorStop(0, 'rgba(' + ['255,120,200', '120,190,255', '255,225,130'][i % 3] + ',.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(k - 8, -20); x.lineTo(k + 8, -20); x.lineTo(k + Math.sin(u + 0.09) * 1100, 960); x.lineTo(k + Math.sin(u - 0.09) * 1100, 960); x.fill(); } x.restore();
      // the floor
      g = x.createLinearGradient(0, 640, 0, 960); g.addColorStop(0, '#2b1263'); g.addColorStop(1, '#6d1f8f'); x.fillStyle = g; x.beginPath(); x.moveTo(-60, 660); x.lineTo(600, 660); x.lineTo(700, 1000); x.lineTo(-160, 1000); x.fill(); x.fillStyle = 'rgba(255,150,220,.8)'; x.fillRect(-60, 657, 660, 4);
      for (i = 0; i < 14; i++) { u = this.R[i + 90]; k = (this.R[i] * 700 + t * 22 * (u - 0.3)) % 700 - 80; g = x.createRadialGradient(k, 690 + 60 * u, 0, k, 690 + 60 * u, 90 + 60 * u); g.addColorStop(0, 'rgba(230,200,255,.20)'); g.addColorStop(1, 'rgba(230,200,255,0)'); x.fillStyle = g; x.fillRect(k - 160, 540, 320, 320); }
      // the group: one choreography
      var kneel = rain && v > 0.4, final = L === 3 && v > 6.2;
      function step(G, n) {
        var m = L === 0 ? [5, 3] : L === 1 ? [2, 0] : [3, 5]; if (final) return pose({ lh: [-0.62, 0.98], rh: [0.62, 0.98], lf: [-0.28, 0], rf: [0.28, 0], bend: 0.12, sy: 1.03 });
        if (L === 1 && v >= 6 || L === 0 && v >= 6.5) { var h = pose({ lh: [-0.12, 1.22], rh: [0.12, 1.22], bend: 0.2 + 0.1 * Math.cos(b * TAU), lean: 0.10 * Math.sin(b * Math.PI) }); h.heart = 1; return h; }
        if (L === 2 && v < 4 || L === 2) { var a = v % 2 / 2; return pose({ dx: 0.22 * Math.sin(v * Math.PI / 2), lean: 0.10 * Math.cos(v * Math.PI / 2), bend: 0.3 + 0.2 * Math.cos(v * Math.PI), rh: [0.65, 0.55 + 0.4 * smooth(a)], lh: [-0.18, 0.42] }); }
        if (rain) return pose({ flip: Math.cos(clamp((v - 1) / 1.6, 0, 1) * TAU) || 0.1, lh: [-0.5, 0.95], rh: [0.5, 0.95], bend: 0.35 + 0.2 * Math.cos(b * Math.PI), lean: 0.06 * Math.sin(b * Math.PI / 2) });
        return moved(G, m, v);
      }
      if (final) { u = t - p.t0 - (24 + 6.2) * 60 / 108; for (i = 0; i < 4; i++) { k = [30, 128, 412, 510][i]; for (var n = 0; n < 12; n++) { var f = (u * 1.7 + n / 12) % 1; x.fillStyle = 'rgba(255,' + (240 - 120 * f | 0) + ',' + (150 - 130 * f | 0) + ',' + (1 - f) * Math.min(1, u * 8) + ')'; x.beginPath(); x.arc(k + (this.R[n + i * 12] - 0.5) * 70 * f, 700 - 430 * f, 15 - 9 * f, 0, 7); x.fill(); } } }
      if (!close || L === 2) for (i = 0; i < 4; i++) { var c = this.crew[i], P = [[64, 756], [476, 756], [146, 706], [394, 706]][i], al = close ? 0.5 : 1; x.save(); if (close) { x.globalAlpha = al; } q = step(c, i); q.dx *= 0.8; this.act(x, c, P[0], P[1], i < 2 ? 152 : 136, q, { shout: v % 4 > 2.6 ? 1 : 0, look: [Math.sin(b * Math.PI / 4) * 0.7, 0] }); if (q.heart) { u = grip(c, i < 2 ? 152 : 136, P[0], P[1], q, [0, 1.42]); emo(x, E.heart, u[0], u[1], 34 + 8 * beat, 0); } x.restore(); }
      function petals(front) { for (var i = 0; i < 16; i++) { var u = (t * 0.35 + self.R[i]) % 1, y = 170 + 740 * self.R[i + 30] + 90 * Math.sin(u * 5 + i); if ((y > 700) == !!front) emo(x, L === 0 ? E.rose : E.drop, 600 - 700 * u + 60 * self.R[i + 9], y, 36 + 22 * self.R[i + 5], u * 6 + i, 0.95); } }
      if (close) petals(0);
      // the star
      var H = close ? 500 : 250, Y = close ? 1010 : 806, X = 270, mic = !(L === 1 && v >= 6) && !final;
      if (close) { q = pose({ rh: [0.20, G.f.fy - (G.suit ? 0.25 : 0.34)], lh: L === 2 ? [-0.62 - 0.1 * smooth((v - 4) / 2), 0.60 + 0.12 * Math.sin(b * Math.PI / 2)] : [-0.52, 0.70 + 0.15 * Math.sin(b * Math.PI / 2)], lean: 0.08 * Math.sin(b * Math.PI / 2), sy: 1 + 0.02 * Math.sin(b * Math.PI), bend: 0.2 }); }
      else { q = step(G, 9); if (kneel && !final) { q = pose({ bend: 1, lift: -0.10, lh: [-0.70, 0.80 + 0.08 * Math.sin(b * Math.PI)], lean: 0.10 * Math.sin(b * Math.PI / 2), lf: [-0.30, 0], rf: [0.30, 0] }); } if (mic) q.rh = [0.20, G.f.fy - (G.suit ? 0.25 : 0.34)]; }
      if (!close && !rain) X += 26 * Math.sin(b * Math.PI / 4); this.act(x, G, X, Y, H, q, { hat: 1 });
      if (mic) { u = grip(G, H, X, Y, q, q.rh); x.save(); x.translate(u[0], u[1]); x.rotate(-0.55); x.scale(H / 268, H / 268); x.fillStyle = '#17132e'; x.strokeStyle = '#fff'; x.lineWidth = 5; box(x, -7, -6, 14, 52, 6); x.stroke(); x.fill(); x.beginPath(); x.arc(0, -18, 15, 0, 7); x.stroke(); x.fillStyle = '#c9cfe0'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#6f7690'; for (i = -1; i < 2; i++) { x.beginPath(); x.moveTo(-14, -18 + i * 7); x.lineTo(14, -18 + i * 7); x.moveTo(i * 7, -32); x.lineTo(i * 7, -4); x.stroke(); } x.restore(); x.beginPath(); x.arc(u[0], u[1] + 6 * H / 268, 0.085 * H, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 0.028 * H; x.strokeStyle = INK; x.stroke(); }
      if (q.heart) { u = grip(G, H, X, Y, q, [0, 1.40]); emo(x, E.heart, u[0], u[1] - 6, 74 + 16 * beat, 0); }
      if (close) { petals(1); for (i = 0; i < 7; i++) { k = Math.max(0, Math.sin(t * 3.2 + i * 2.1)); this.glint(x, 60 + this.R[i + 50] * 420, 130 + this.R[i + 70] * 520, 26 * k); } }
      if (rain && !final) { x.strokeStyle = 'rgba(190,215,255,.55)'; x.lineWidth = 2.5; x.beginPath(); for (i = 0; i < 70; i++) { u = (t * 1.9 + this.R[i]) % 1; k = this.R[i + 70] * 620 - 30; x.moveTo(k - 20 * u, 1000 * u - 20); x.lineTo(k - 20 * u - 5, 1000 * u + 26); } x.stroke(); }
      if (final) { u = t - p.t0 - (24 + 6.2) * 60 / 108; this.sprinkle(x, u + 1.6, 1, true); if (u < 0.12) { x.fillStyle = 'rgba(255,255,255,' + (0.8 - u * 6.6) + ')'; x.fillRect(-60, -60, 660, 1080); } }
      x.restore();
      // the fans in front
      for (i = 0; i < Math.min(9, this.crowd.length); i++) { c = this.crowd[i]; k = 30 + i * 60; u = Math.sin(b * Math.PI / 2 + i * 0.2); q = pose({ lh: [-0.40 + 0.2 * u, 1.12], rh: [0.40 + 0.2 * u, 1.12], lean: 0.12 * u, bend: 0.2 + 0.2 * beat }); this.act(x, c, k, 1016 + (i % 2) * 10, 72, q, { eyes: 1, look: [(270 - k) / 270 * 0.5, -0.9], shout: 1, big: 1.1, hat: i % 3 ? 0 : 1 }); if (i % 2) { var w = grip(c, 72, k, 1016, q, [0.40 + 0.2 * u, 1.3]); emo(x, E.heart, w[0], w[1], 26, 0.2 * u); } else { w = grip(c, 72, k, 1016, q, [-0.40 + 0.2 * u, 1.25]); x.save(); x.translate(w[0], w[1]); x.rotate(0.35 * u); x.shadowColor = '#5ff'; x.shadowBlur = 24; x.fillStyle = ['#7ff', '#f9f', '#ff9'][i % 3]; box(x, -4, -34, 8, 40, 4); x.fill(); x.restore(); } }
      // karaoke
      g = x.createLinearGradient(0, 740, 0, 900); if (close || rain || L < 4) { var s = this.say[L], F = this.fit(s, 440, 42, 2), m = this.words(L), al2 = clamp((v / 8 * p.line - m[0]) / (m[1] - m[0]), 0, 1); x.fillStyle = 'rgba(16,5,42,.78)'; box(x, 270 - F.w / 2 - 26, 862 - F.h / 2 - 12, F.w + 52, F.h + 26, 22); x.fill(); this.karaoke(x, s, F, 270, 862, al2, Math.min(1, v * 3), v); }
      shade(x, 0.35);
    }
  };
  Skit.prototype.words = function (L) { return (VOICE['sung-' + this.tl] || [])[L] || [0.1, 3.4]; };
  Skit.prototype.glint = function (x, X, Y, r) { if (r < 1) return; x.fillStyle = '#fff'; x.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * 0.16 : r; x[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.fill(); };
  Skit.prototype.karaoke = function (x, s, F, X, Y, k, pop) {
    var rtl = RTL.test(s), n = F.L.length, tot = 0, W = [], i, y, w; x.save(); x.translate(X, Y); x.font = F.f; x.textAlign = 'center'; x.lineJoin = 'round'; x.direction = rtl ? 'rtl' : 'ltr'; for (i = 0; i < n; i++) { w = x.measureText(F.L[i]).width; W.push(w); tot += w; } k *= tot; x.globalAlpha = pop;
    for (i = 0; i < n; i++) { y = -F.h / 2 + F.s * (0.90 + i * 1.16); x.lineWidth = F.s * 0.26; x.strokeStyle = '#12062e'; x.strokeText(F.L[i], 0, y); x.fillStyle = '#fff'; x.fillText(F.L[i], 0, y); w = clamp(k, 0, W[i]); if (w > 0) { x.save(); x.beginPath(); if (rtl) x.rect(W[i] / 2 - w, y - F.s * 1.1, w + 2, F.s * 1.6); else x.rect(-W[i] / 2 - 2, y - F.s * 1.1, w + 2, F.s * 1.6); x.clip(); x.fillStyle = '#ff5fae'; x.fillText(F.L[i], 0, y); x.restore(); } if (k > 0 && k < W[i]) emo(x, E.heart, (rtl ? 1 : -1) * (W[i] / 2 - w), y - F.s * 1.02 - 10 * Math.abs(Math.sin(k / 26)), 26, 0); k -= W[i]; }
    x.restore();
  };
