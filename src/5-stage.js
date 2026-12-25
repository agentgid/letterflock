  /* ------------------------------------------------------------------ glyph atlas */
  // fonts are measured and drawn at device size, the way the browser does it
  function deviceFont(font, dpr) { return dpr === 1 ? font : font.replace(/(\d+(?:\.\d+)?)px/, function (_, n) { return +(n * dpr).toFixed(3) + 'px'; }); }
  function metrics(font, ch) {
    var c = measureCtx || (measureCtx = d.createElement('canvas').getContext('2d')); c.font = font;
    var m = c.measureText(ch), size = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)[1]);
    var asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    if (!(asc > 0)) { asc = size * 0.86; desc = size * 0.24; }
    return { w: m.width, asc: asc, desc: desc, size: size, l: m.actualBoundingBoxLeft || 0, r: m.actualBoundingBoxRight || m.width };
  }

  // every look of every letter once, in its own font and colour, at the exact sub-pixel phase of the page
  function* atlasGen(letters, dpr, maxSize) {
    var map = new Map(), list = [], mcache = new Map(), i, L, s;
    for (i = 0; i < letters.length; i++) {
      L = letters[i];
      var mk = L.st.font + '|' + L.disp, mt = mcache.get(mk);
      if (!mt) { mt = metrics(deviceFont(L.st.font, dpr), L.disp); mcache.set(mk, mt); }
      // text is drawn with sub-pixel x but a baseline snapped to whole device pixels
      var gx = L.x * dpr, gy = Math.round(L.y * dpr + Math.round(mt.asc));
      var qx = Math.round((gx - Math.floor(gx)) * 4) / 4, fx = qx % 1;
      var key = mk + '|' + L.st.color + '|' + fx;
      s = map.get(key);
      if (!s) {
        var pad = Math.ceil(2 * dpr) + 2, left = Math.ceil(Math.max(0, mt.l)) + pad;
        var asc = Math.ceil(mt.asc) + 2, desc = Math.ceil(mt.desc) + 2;
        s = { L: L, fx: fx, ox: left, oy: asc, w: left + Math.ceil(Math.max(mt.w, mt.r)) + pad + 1, h: asc + desc, x: 0, y: 0 };
        map.set(key, s); list.push(s);
      }
      L.sp = s; L.gx = Math.floor(gx) + (qx >= 1 ? 1 : 0); L.gy = gy;
      if (i % 1500 === 1499) yield;
    }
    list.sort(function (a, b) { return b.h - a.h; });
    // shelf packing; if the page has too many looks the tallest ones are dropped to a smaller sheet
    var W = 1024, H, PADT = 4;
    for (;;) {
      var x = PADT, y = PADT, row = 0;
      for (i = 0; i < list.length; i++) { s = list[i]; if (x + s.w + PADT > W) { x = PADT; y += row + PADT; row = 0; } s.x = x; s.y = y; x += s.w + PADT; row = Math.max(row, s.h); }
      H = y + row + PADT;
      if (H <= W || W >= maxSize) break;
      W *= 2;
    }
    H = Math.min(maxSize, Math.max(256, Math.pow(2, Math.ceil(Math.log2(H)))));
    var c = d.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'); g.textBaseline = 'alphabetic';
    yield;
    for (i = 0; i < list.length; i++) {
      s = list[i]; if (s.y + s.h > H) { s.bad = true; continue; }
      g.font = deviceFont(s.L.st.font, dpr); g.fillStyle = s.L.st.color;
      pen(g, { rtl: RTL.test(s.L.disp) }); g.fillText(s.L.disp, s.x + s.ox + s.fx, s.y + s.oy);
      if (i % 220 === 219) yield;
    }
    return { canvas: c, w: W, h: H, looks: list.length };
  }

  /* ------------------------------------------------------------------ WebGL helpers */
  function Program(gl, vs, fs) {
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    this.gl = gl; this.p = gl.createProgram(); this.v = sh(gl.VERTEX_SHADER, vs); this.f = sh(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(this.p, this.v); gl.attachShader(this.p, this.f); gl.linkProgram(this.p); this.u = {};
  }
  Program.prototype.check = function () {
    var gl = this.gl;
    if (!gl.getProgramParameter(this.p, gl.LINK_STATUS)) { var m = gl.getShaderInfoLog(this.v) || gl.getShaderInfoLog(this.f) || gl.getProgramInfoLog(this.p); if (!gl.isContextLost() && w.console) console.warn('LetterFlock: ' + m); return false; }
    return true;
  };
  Program.prototype.set = function (vals) {
    var gl = this.gl; gl.useProgram(this.p);
    for (var k in vals) {
      if (!(k in this.u)) this.u[k] = gl.getUniformLocation(this.p, k);
      var l = this.u[k], v = vals[k]; if (l === null) continue;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.unit !== undefined) { gl.activeTexture(gl.TEXTURE0 + v.unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(l, v.unit); }
      else gl['uniform' + v.length + 'fv'](l, v);
    }
  };

  function Stage(vw, vh, dpr) {
    var c = this.canvas = d.createElement('canvas');
    c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
    var gl = this.gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return;
    this.vw = vw; this.vh = vh; this.dpr = dpr;
    this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    this.P = { sharp: new Program(gl, VS, FS), glow: new Program(gl, VS, FSG), fade: new Program(gl, VQ, FFADE), blur: new Program(gl, VQ, FBLUR), sky: new Program(gl, VQ, FSKY), text: new Program(gl, VQ, FTXT) };
  }
  Stage.prototype.compiled = function () {
    if (!this.par) return true;
    for (var k in this.P) if (!this.gl.getProgramParameter(this.P[k].p, this.par.COMPLETION_STATUS_KHR)) return false;
    return true;
  };
  Stage.prototype.init = function () {
    var gl = this.gl, self = this;
    for (var k in this.P) if (!this.P[k].check()) return false;
    this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function target(tw, th) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (self.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, tw, th, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      ['MIN', 'MAG'].forEach(function (m) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + m + '_FILTER'], gl.LINEAR); });
      ['S', 'T'].forEach(function (m) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + m], gl.CLAMP_TO_EDGE); });
      var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t: t, fb: fb, w: tw, h: th };
    }
    // light is drawn small and blurred, so its cost does not depend on the size of the screen
    var gw = Math.round(this.vw / 2), gh = Math.round(this.vh / 2), lim = Math.min(1, 960 / gw);
    gw = Math.round(gw * lim); gh = Math.round(gh * lim); this.gpx = this.vw / gw;
    this.trail = [target(gw, gh), target(gw, gh)]; this.mip = [];
    for (var i = 0; i < 4; i++) { var s = 1 << i; this.mip.push([target(Math.max(2, gw / s | 0), Math.max(2, gh / s | 0)), target(Math.max(2, gw / s | 0), Math.max(2, gh / s | 0))]); }
    return true;
  };
  Stage.prototype.texture = function (src, mips, fw, fh) {
    var gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (!src) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, fw, fh);
    else { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    ['S', 'T'].forEach(function (m) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + m], gl.CLAMP_TO_EDGE); });
    if (mips) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3); gl.generateMipmap(gl.TEXTURE_2D); }
    return t;
  };
  // a big field goes up in strips, one per slice of work
  Stage.prototype.upload = function* (t, data, fw, fh) {
    var gl = this.gl;
    for (var y = 0; y < fh; y += 48) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, fw, Math.min(48, fh - y), gl.RGBA, gl.HALF_FLOAT, data.subarray(y * fw * 4, Math.min(fh, y + 48) * fw * 4));
      yield;
    }
  };
  Stage.prototype.letters = function (A, n) {
    var gl = this.gl; this.n = n;
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, -1, 1, -1, -1, 1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4]), gl.STATIC_DRAW);
    var sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW);
    for (var i = 0; i < 5; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 80, i * 16); gl.vertexAttribDivisor(1 + i, 1); }
    this.sb = sb;
    this.db = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW);
    for (i = 0; i < 2; i++) { gl.enableVertexAttribArray(6 + i); gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(6 + i, 1); }
    gl.bindVertexArray(null);
  };
  Stage.prototype.full = function (prog, vals, to) {
    var gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); gl.viewport(0, 0, to ? to.w : this.canvas.width, to ? to.h : this.canvas.height);
    prog.set(vals); gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  Stage.prototype.draw = function (U, dt, veil, tex) {
    var gl = this.gl, P = this.P, a = this.trail[0], b = this.trail[1], self = this;
    // 1. light: yesterday's light fades, today's letters add theirs
    gl.disable(gl.BLEND);
    this.full(P.fade, { tex: { unit: 0, tex: a.t }, k: Math.exp(-dt / U._tail) }, b);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    U.pass = 1; U.gpx = this.gpx; U.gain = (1 - Math.exp(-Math.max(dt, 1e-3) / U._tail)) * 1.6; P.glow.set(U);
    gl.bindVertexArray(this.vao); gl.drawElementsInstanced(gl.TRIANGLES, 12, gl.UNSIGNED_SHORT, 0, this.n);
    this.trail = [b, a];
    gl.disable(gl.BLEND);
    var src = b;
    this.mip.forEach(function (m) {
      self.full(P.blur, { tex: { unit: 0, tex: src.t }, d: [1 / m[1].w, 0] }, m[1]);
      self.full(P.blur, { tex: { unit: 0, tex: m[1].t }, d: [0, 1 / m[0].h] }, m[0]); src = m[0];
    });
    // 2. night sky, lettering, letters, glow on top
    var sky = { b0: { unit: 0, tex: this.mip[0][0].t }, b1: { unit: 1, tex: this.mip[1][0].t }, b2: { unit: 2, tex: this.mip[2][0].t }, b3: { unit: 3, tex: this.mip[3][0].t }, veil: veil, front: 0 };
    for (var k in U) if (k !== '_tail') sky[k] = U[k];
    this.full(P.sky, sky, null);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (tex.sdf) { var tv = { sdf: { unit: 0, tex: tex.sdf }, rect: tex.rect, px: tex.px, show: tex.show }; for (k in U) if (k !== '_tail') tv[k] = U[k]; this.full(P.text, tv, null); }
    U.pass = 0; var sh = { tex: { unit: 0, tex: tex.atlas }, on: tex.sdf ? 1 : 0, res: this.dpr }; if (tex.sdf) { sh.sdf = { unit: 1, tex: tex.sdf }; sh.rect = tex.rect; } P.sharp.set(U); P.sharp.set(sh);
    gl.bindVertexArray(this.vao); gl.drawElementsInstanced(gl.TRIANGLES, 12, gl.UNSIGNED_SHORT, 0, this.n);
    sky.front = 1; this.full(P.sky, sky, null);
    gl.bindVertexArray(null);
  };
  Stage.prototype.lost = function () { return this.gl.isContextLost(); };
  Stage.prototype.scale = function (dpr) { this.dpr = dpr; this.canvas.width = Math.round(this.vw * dpr); this.canvas.height = Math.round(this.vh * dpr); };
  Stage.prototype.free = function () { var e = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };
