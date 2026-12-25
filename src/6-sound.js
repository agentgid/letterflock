  /* ------------------------------------------------------------------ sound (WebAudio, synthesized) */
  // ctx: optional (Offline)AudioContext to render into, offset: where show time 0 sits on its clock
  function Sound(ctx, offset, rand) {
    var AC = w.AudioContext || w.webkitAudioContext;
    if (!ctx && !AC) return null;
    var ac = ctx || new AC(), own = !ctx, i, ch;
    var master = ac.createGain(), comp = ac.createDynamicsCompressor(), wet = ac.createGain(), verb = ac.createConvolver();
    master.gain.value = 1.25; wet.gain.value = 0.33; comp.threshold.value = -14; comp.ratio.value = 5;
    // a hall made of fading noise
    var len = ac.sampleRate * 2.6 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (ch = 0; ch < 2; ch++) { var q = ir.getChannelData(ch), lp = 0; for (i = 0; i < len; i++) { var k = i / len; lp += ((rand() * 2 - 1) - lp) * (0.75 - 0.6 * k); q[i] = lp * Math.pow(1 - k, 2.6); } }
    verb.buffer = ir; master.connect(comp); master.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ac.destination);
    var noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = noise.getChannelData(0);
    for (i = 0; i < nd.length; i++) nd[i] = rand() * 2 - 1;
    function at(t) { return own ? ac.currentTime + 0.01 : (offset || 0) + t; }
    function env(T, a, peak, dec) { var g = ac.createGain(); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(peak, T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + a + dec); return g; }
    function pan(p) { if (!ac.createStereoPanner) return master; var n = ac.createStereoPanner(); n.pan.value = clamp(p, -1, 1); n.connect(master); return n; }
    function hiss(T, dur, type, f0, f1, Q, g, out) {
      var s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
      var f = ac.createBiquadFilter(); f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + dur);
      s.connect(f); f.connect(g); g.connect(out || master); s.start(T, rand() * 1.5); s.stop(T + dur + 0.1); return s;
    }
    function tone(T, f, peak, a, dec, out, type) { var o = ac.createOscillator(), g = env(T, a, peak, dec); o.type = type || 'sine'; o.frequency.value = f; o.connect(g); g.connect(out || master); o.start(T); o.stop(T + a + dec + 0.05); return o; }
    return {
      ac: ac, out: comp,
      // thousands of small wings
      wings: function (t, dur) {
        var T = at(t), g = ac.createGain(), am = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        am.gain.value = 0.55; lg.gain.value = 0.45; lfo.frequency.setValueAtTime(9, T); lfo.frequency.linearRampToValueAtTime(17, T + 1.4); lfo.connect(lg); lg.connect(am.gain);
        g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.30, T + 1.1); g.gain.setValueAtTime(0.30, T + dur - 1.4); g.gain.linearRampToValueAtTime(0.0001, T + dur);
        g.connect(master); hiss(T, dur, 'bandpass', 700, 1700, 0.7, am, g); lfo.start(T); lfo.stop(T + dur);
        [[0.2, -0.5, 1.6], [1.7, 0.5, 1.5], [3.0, -0.2, 1.4]].forEach(function (s) { if (s[0] + s[2] < dur) hiss(T + s[0], s[2], 'bandpass', 300, 1500, 0.9, env(T + s[0], s[2] * 0.55, 0.20, s[2] * 0.5), pan(s[1])); });
      },
      // grains of light while the message is being written
      shimmer: function (t, dur) {
        var T = at(t), sc = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136], n = dur * 26 | 0;
        for (var i = 0; i < n; i++) { var k = i / n; tone(T + k * dur + rand() * 0.05, sc[Math.min(8, (k * 6 + rand() * 3) | 0)] * (rand() < 0.3 ? 2 : 1), 0.010 + 0.012 * k, 0.003, 0.25 + rand() * 0.5, pan(k * 1.4 - 0.7 + (rand() - 0.5) * 0.4)); }
      },
      chord: function (t) {
        var T = at(t);
        [130.8, 196, 261.6, 329.6, 392, 493.9].forEach(function (f, i) { tone(T, f, 0.055, 0.35, 3.4, master, 'triangle'); tone(T, f * 1.004, 0.03, 0.5, 3.0); });
        [1046.5, 1318.5, 1568, 1975.5, 2637].forEach(function (f, n) { [1, 2.01, 2.76, 5.4].forEach(function (r, j) { tone(T + n * 0.07, f * r, [0.075, 0.028, 0.02, 0.008][j], 0.004, [2.6, 1.6, 1.1, 0.5][j]); }); });
      },
      firework: function (t, p, big) {
        var T = at(t), out = pan(p), o = tone(T, 120, 0.55 * big, 0.004, 0.42, out);
        o.frequency.setValueAtTime(130, T); o.frequency.exponentialRampToValueAtTime(38, T + 0.3);
        hiss(T, 0.5, 'lowpass', 2600, 240, 0.4, env(T, 0.003, 0.42 * big, 0.42), out);
        for (var i = 0; i < 16; i++) { var C = T + 0.22 + rand() * 1.1; hiss(C, 0.03, 'highpass', 3000 + rand() * 3000, 5200, 0.6, env(C, 0.001, 0.05 * rand() + 0.012, 0.03), out); }
      },
      // letters touch the page again
      land: function (t, dur) {
        var T = at(t);
        for (var i = 0; i < 90; i++) { var k = 1 - Math.pow(rand(), 0.7) * 0.9, C = T + k * dur; hiss(C, 0.03, 'highpass', 2200 + rand() * 3000, 5000, 0.5, env(C, 0.001, 0.02 + rand() * 0.03, 0.03), pan(rand() * 1.6 - 0.8)); }
        tone(T + dur, 1568, 0.05, 0.004, 1.6); tone(T + dur + 0.09, 2093, 0.045, 0.004, 1.8);
      },
      // the party band: now = show time, so notes can be placed a little ahead of the clock
      band: function (now) {
        var self = this, bus = this.bus; if (!bus) { bus = this.bus = ac.createGain(); bus.gain.value = 0.9; bus.connect(master); }
        function W(t) { return own ? ac.currentTime + Math.max(0, t - now) + 0.03 : (offset || 0) + t; }
        function hz(n) { return 392 * Math.pow(2, n / 12); }                   // semitones above G
        function bend(T, f0, f1, dur, peak, type, out) { var o = tone(T, f0, peak, 0.004, dur, out, type); o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + dur); }
        return {
          step: function (t, i, tune, roots) {
            var T = W(t), s = i % 4, beat = i / 4, bar = Math.floor(beat / 4), full = beat >= 4, k = roots[(bar - 1 + 8) % 8], f, n;
            if (s === 0) { bend(T, 150, 44, 0.20, 0.52, 'sine', bus); hiss(T, 0.02, 'highpass', 3000, 3000, 0.5, env(T, 0.001, 0.10, 0.02), bus); }
            if (s === 0 && Math.floor(beat) % 2) for (n = 0; n < 3; n++) hiss(T + n * 0.011, 0.14, 'bandpass', 1500, 1300, 0.9, env(T + n * 0.011, 0.001, 0.30, n === 2 ? 0.16 : 0.012), bus);
            hiss(T, 0.05, 'highpass', 8200, 8200, 0.6, env(T, 0.001, s === 2 ? 0.17 : 0.06, s === 2 ? 0.13 : 0.03), bus);
            if (s % 2 === 0) { f = hz(k - 36) * (s === 2 ? 2 : 1); var o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = env(T, 0.005, 0.24, 0.20); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1300, T); lp.frequency.exponentialRampToValueAtTime(220, T + 0.18); lp.Q.value = 5; o.connect(lp); lp.connect(g); g.connect(bus); o.start(T); o.stop(T + 0.3); }
            if (s % 2 === 0) [5230, 6170, 7410].forEach(function (f, j) { tone(T + j * 0.004, f, s ? 0.012 : 0.022, 0.002, 0.13, bus); });   // sleigh bells
            if (!full) return;
            if (i % 16 === 3 || i % 16 === 6 || i % 16 === 11 || i % 16 === 14) [0, 4, 7, 10].forEach(function (c) { tone(T, hz(k - 12 + (c === 10 && k !== 7 ? 9 : c)), 0.030, 0.004, 0.11, bus, 'sawtooth'); });
            var at16 = (beat - 4) % 32; tune.forEach(function (q) { if (q[0] === at16) { tone(T, hz(q[1]), 0.19, 0.006, 0.30, bus, 'square'); tone(T, hz(q[1] + 12), 0.15, 0.004, 0.42, bus, 'triangle'); tone(T, hz(q[1] + 24), 0.05, 0.002, 0.5, bus); } });
          },
          stop: function () { bus.gain.cancelScheduledValues(0); bus.gain.setValueAtTime(0.0001, W(now)); },
          psst: function (t) { var T = W(t); hiss(T, 0.09, 'bandpass', 5200, 6000, 1.2, env(T, 0.02, 0.16, 0.07)); hiss(T + 0.15, 0.24, 'bandpass', 6200, 5000, 1.2, env(T + 0.15, 0.03, 0.19, 0.2)); },
          pop: function (t, f) { bend(W(t), f * 0.6, f * 1.5, 0.07, 0.17, 'sine', master); },
          scratch: function (t) { var T = W(t); [[0, 0.10, 500, 3800], [0.10, 0.16, 3800, 420], [0.27, 0.07, 700, 2600]].forEach(function (q) { hiss(T + q[0], q[1], 'bandpass', q[2], q[3], 3.2, env(T + q[0], 0.01, 0.95, q[1])); bend(T + q[0], q[2] * 0.35, q[3] * 0.35, q[1], 0.10, 'sawtooth', master); }); },
          tick: function (t) { var T = W(t); bend(T, 1900, 2500, 0.05, 0.05, 'sine', master); },
          run: function (t, dur) { var T = W(t); for (var i = 0; i < 120; i++) { var k = i / 120, C = T + k * dur * 0.95 + rand() * 0.02; tone(C, 240 + rand() * 420, 0.05 * (1 - k * 0.6), 0.002, 0.035, pan(rand() * 1.6 - 0.8), 'triangle'); hiss(C, 0.03, 'highpass', 2400, 3600, 0.5, env(C, 0.001, 0.05 * (1 - k * 0.5), 0.025)); } bend(T, 260, 1500, 0.34, 0.09, 'triangle', master); },
          slide: function (t) { bend(W(t), 340, 980, 0.30, 0.13, 'triangle', master); },
          ding: function (t) { var T = W(t); tone(T, 1568, 0.10, 0.004, 1.5); tone(T, 3140, 0.03, 0.004, 0.9); }
        };
      },
      fade: function () { if (own) master.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.5); },
      close: function () { if (own) setTimeout(function () { try { ac.close(); } catch (e) {} }, 3000); }
    };
  }
