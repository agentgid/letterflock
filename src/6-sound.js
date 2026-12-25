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
      firework: function (t, delay, p, big) {
        var T = at(t) + delay, out = pan(p), o = tone(T, 120, 0.55 * big, 0.004, 0.42, out);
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
      fade: function () { if (own) master.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.5); },
      close: function () { if (own) setTimeout(function () { try { ac.close(); } catch (e) {} }, 3000); }
    };
  }
