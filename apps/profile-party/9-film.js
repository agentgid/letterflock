  /* ------------------------------------------------------------------ playing it live and saving it as a video */
  var VOICES = '%VOICES%', TABLE = '%TABLE%', packs = {}, RATE = 48000;

  // one file per language, a script, so that it also loads where fetch is not allowed
  function script(url) { return new Promise(function (res, rej) { var s = d.createElement('script'); s.src = url; s.onload = res; s.onerror = rej; d.head.appendChild(s); }); }
  function pack(name, b64) { packs[name] = b64; }
  function voices(lang, base) {
    lang = lang === 'zh-hant' ? 'zh' : lang; var T = TABLE[lang]; if (!T) return Promise.resolve([]);
    var AC = w.OfflineAudioContext || w.webkitOfflineAudioContext;
    return (packs[lang] ? Promise.resolve() : script(base + 'voices/' + lang + '.js')).then(function () {
      var c = new AC(1, RATE, RATE); return new Promise(function (res, rej) { c.decodeAudioData(bytes(packs[lang]), res, rej); }).then(function (b) {
        return T.map(function (p) { var a = Math.round(p[0] * b.sampleRate), n = Math.min(b.length - a, Math.round((p[1] + 0.07) * b.sampleRate)), o = c.createBuffer(1, n, b.sampleRate); o.copyToChannel(b.getChannelData(0).subarray(a, a + n), 0); return o; });
      });
    }).catch(function () { return []; });
  }

  // the sounds of a skit: { id: AudioBuffer }. What does not load is simply not heard
  function sounds(scene, lang, base) {
    var K = SKITS[scene]; if (!SKITS[scene]) { var V; return voices(lang, base).then(function (v) { V = v; return load(['all']); }).then(function (f) { V.fx = f; return V; }); }
    lang = VOICE[scene + '-' + lang] ? lang : lang === 'zh-hant' ? 'zh' : 'en'; return load(K.packs.concat(scene + '-' + lang));
    function load(names) { var AC = w.OfflineAudioContext || w.webkitOfflineAudioContext, out = {}; return Promise.all(names.map(function (n) {
      return (packs['/' + n] ? Promise.resolve() : script(base + 'sounds/' + n + '.js')).then(function () {
        var c = new AC(2, RATE, RATE); return new Promise(function (res, rej) { c.decodeAudioData(bytes(packs['/' + n]), res, rej); }).then(function (b) {
          VOICE[n].forEach(function (p) { var a = Math.round(p[1] * b.sampleRate), l = Math.min(b.length - a, Math.round((p[2] + 0.06) * b.sampleRate)), o = c.createBuffer(b.numberOfChannels, l, b.sampleRate), i; for (i = 0; i < b.numberOfChannels; i++) o.copyToChannel(b.getChannelData(i).subarray(a, a + l), i); out[p[0]] = o; });
        });
      }).catch(function () {});
    })).then(function () { return out; }); }
  }
  function make(o) { return SKITS[o.scene] ? new Skit(o) : new Friend(o); }

  // one good moment of the scene, for the buttons and for the big picture before the start
  function still(o) {
    var s = make(Object.assign({}, o, { sound: null, voices: null })); return s.ready.then(function () { var p = s.plan, t = s.kind ? s.kind.still(p) : s.go + 3.4; if (s.kind) s.t = t; else while (s.t < t) s.step(1 / 30); s.draw(); if (s.hero && s.hero.suit2) { s.hero.puff = -9; s.draw(); } return s.out; });
  }

  // plays on o.canvas in step with the sound clock. Returns { stop, done }, done: true when it ran to the end
  function live(o, ac) {
    var t0 = 0, raf, over, show, S = ac ? Sound(ac, 0, rng(o.seed + 5)) : null, rec = null, done = new Promise(function (r) { over = r; });
    show = make(Object.assign({}, o, { sound: null }));
    show.ready.then(function () {
      if (show.done) return; var clock = function () { return ac && ac.state === 'running' ? ac.currentTime : performance.now() / 1000; }, src = ac && ac.state === 'running';
      if (o.record) rec = recorder(show.out, ac, S);
      t0 = clock() + 0.06; if (S && src) { S = Sound(ac, t0, rng(o.seed + 5)); if (rec) S.out.connect(rec.dest); show.sound = S; show.o.audioOffset = t0; }
      var f = function () {
        if (show.done) return over(rec ? rec.stop() : true);
        var to = clock() - t0; if (to - show.t > 1) { t0 += to - show.t - 0.05; to = show.t + 0.05; }              // the tab was asleep
        while (show.t < to - 1e-4 && !show.done) show.step(Math.min(1 / 60, to - show.t));
        show.draw(); raf = w.requestAnimationFrame(f);
      };
      f();
    });
    return { done: done, show: show, stop: function () { if (show.done && !raf) return; show.done = true; w.cancelAnimationFrame(raf); if (show.sound) { show.sound.fade(); try { show.sound.out.disconnect(); } catch (e) {} } if (rec) rec.stop(); over(false); } };
  }

  // the slow way, for browsers without WebCodecs: record while it plays
  function mime() { return ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].filter(function (m) { return w.MediaRecorder && MediaRecorder.isTypeSupported(m); })[0]; }
  function recorder(cv, ac) {
    var dest = ac.createMediaStreamDestination(), st = cv.captureStream(30), type = mime(), parts = []; dest.stream.getAudioTracks().forEach(function (t) { st.addTrack(t); });
    var r = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 7e6, audioBitsPerSecond: 160000 }), end = new Promise(function (res) { r.onstop = function () { res(new Blob(parts, { type: type.split(';')[0] })); }; });
    r.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); }; r.start(500);
    return { dest: dest, stop: function () { if (r.state !== 'inactive') r.stop(); return end; } };
  }

  // the good way: every frame is drawn and encoded one after another, so a slow computer gets the same smooth film
  function codecs(W, H) {
    if (!w.VideoEncoder || !w.AudioEncoder) return Promise.resolve(null);
    var pick = function (list, test) { return list.reduce(function (p, c) { return p.then(function (r) { return r || test(c).then(function (s) { return s.supported ? c : null; }, function () { return null; }); }); }, Promise.resolve(null)); };
    return Promise.all([
      pick([['avc1.640028', 'avc'], ['avc1.64002a', 'avc'], ['avc1.4d0028', 'avc'], ['avc1.42e028', 'avc'], ['vp09.00.40.08', 'vp9']], function (c) { return VideoEncoder.isConfigSupported(vconf(c[0], W, H)); }),
      pick([['mp4a.40.2', 'aac'], ['opus', 'opus']], function (c) { return AudioEncoder.isConfigSupported(aconf(c[0])); })
    ]).then(function (r) { return r[0] && r[1] ? { v: r[0], a: r[1] } : null; });
  }
  function vconf(c, W, H) { return { codec: c, width: W, height: H, bitrate: 7e6, framerate: 30, latencyMode: 'quality' }; }
  function aconf(c) { return { codec: c, sampleRate: RATE, numberOfChannels: 2, bitrate: 160000 }; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function render(o, C, base, progress, stopped) {
    if (!w.Mp4Muxer) await script(base + 'mp4-muxer.js');
    var AC = w.OfflineAudioContext || w.webkitOfflineAudioContext, W, H, len = 0, err = null, show, ac, S, i, n, vf, FPS = o.fps || 30;
    show = make(Object.assign({}, o, { canvas: null, sound: null })); W = show.out.width; H = show.out.height; len = show.length; ac = new AC(2, Math.ceil(len * RATE), RATE);
    show.sound = S = Sound(ac, 0, rng(o.seed + 5)); await show.ready;
    var M = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), fastStart: 'in-memory', firstTimestampBehavior: 'offset', video: { codec: C.v[1], width: W, height: H, frameRate: FPS }, audio: { codec: C.a[1], sampleRate: RATE, numberOfChannels: 2 } });
    var ve = new VideoEncoder({ output: function (c, m) { M.addVideoChunk(c, m); }, error: function (e) { err = e; } }), ae = new AudioEncoder({ output: function (c, m) { M.addAudioChunk(c, m); }, error: function (e) { err = e; } });
    ve.configure(vconf(C.v[0], W, H)); ae.configure(aconf(C.a[0])); n = Math.floor(len * FPS);
    for (i = 0; i < n; i++) {
      if (stopped && stopped()) { ve.close(); ae.close(); return null; } if (err) throw err;
      if (i) { show.step(1 / FPS / 2); show.step(1 / FPS / 2); } show.draw();
      vf = new VideoFrame(show.out, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
      while (ve.encodeQueueSize > 3) await wait(4); if (i % 6 === 0) { progress(i / n * 0.96); await wait(0); }
    }
    await ve.flush(); var buf = await ac.startRendering(), step = 4800, L = buf.getChannelData(0), R = buf.getChannelData(1), top = 0.01, vol;
    for (i = 0; i < L.length; i++) top = Math.max(top, Math.abs(L[i]), Math.abs(R[i])); vol = Math.min(1.3, 0.86 / top); for (i = 0; i < L.length; i++) { L[i] *= vol; R[i] *= vol; }
    for (i = 0; i < buf.length; i += step) { var m = Math.min(step, buf.length - i), pcm = new Float32Array(m * 2); pcm.set(L.subarray(i, i + m), 0); pcm.set(R.subarray(i, i + m), m); var ad = new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / RATE), data: pcm }); ae.encode(ad); ad.close(); }
    await ae.flush(); if (err) throw err; ve.close(); ae.close(); M.finalize(); progress(1);
    return new Blob([M.target.buffer], { type: 'video/mp4' });
  }

  // the dance floor on its own, for the page around the film
  function floorOf(cv, beat, W, H, dpr) {
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); var x = cv.getContext('2d'); x.scale(dpr, dpr); x.translate(0, 8);
    Party.prototype.tiles.call({ vw: W, vh: W > 700 ? H + 0.1 : H * 9, floor: W > 700 ? 0.1 : H * 8, day: false }, x, beat + 0.55, 0, false);
  }

  return { Friend: Friend, frame: frame, cut: cutProfile, greeting: greeting, Sound: Sound, rng: rng, pickLang: pickLang, known: known, voices: voices, sounds: sounds, make: make, still: still, thumb: thumb, scenes: ['party'].concat(Object.keys(SKITS)), pack: pack, live: live, codecs: codecs, render: render, mime: mime, script: script, floor: floorOf, costume: costume, who: WHO };
});
