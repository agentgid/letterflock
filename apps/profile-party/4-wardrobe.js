  /* ------------------------------------------------------------------ the wardrobe
     Costumes like the ones at a photo stand on the beach: a drawing with a round hole for the face.
     The face is the avatar as it is, nothing is ever drawn on it. Unit: height of the costume, 0,0 is the
     middle of its lower edge, y goes down. */
  var INK = '#17132e', TAU = Math.PI * 2;
  function shape(x, fill, line, path) { x.beginPath(); path(x); if (fill) { x.fillStyle = fill; x.fill(); } if (line) { x.lineWidth = line === true ? 0.016 : line; x.strokeStyle = INK; x.stroke(); } }
  function blob(x, cx, cy, rx, ry, a) { x.ellipse(cx, cy, rx, ry, a || 0, 0, TAU); }
  // a closed curve made of bumps: wool, lettuce, tutu
  function bumps(x, cx, cy, rx, ry, n, d0, a0) { for (var i = 0; i <= n; i++) { var a = (a0 || 0) + i / n * TAU, b = a - TAU / n / 2, X = cx + Math.cos(a) * rx, Y = cy + Math.sin(a) * ry; if (!i) x.moveTo(X, Y); else x.quadraticCurveTo(cx + Math.cos(b) * rx * d0, cy + Math.sin(b) * ry * d0, X, Y); } x.closePath(); }
  function googly(x, cx, cy, r, px, py) { shape(x, '#fff', true, function () { blob(x, cx, cy, r, r); }); shape(x, INK, 0, function () { blob(x, cx + (px || 0) * r, cy + (py || 0) * r, r * 0.48, r * 0.48); }); }

  var SUITS = {
    banana: { w: 0.62, face: [0.02, -0.60, 0.215], shoe: '#8a5a18', arm: 0.27, hip: 0.10, back: function (x) {
      shape(x, '#ffd52e', true, function () { x.moveTo(-0.05, -1.0); x.bezierCurveTo(-0.30, -0.92, -0.42, -0.42, -0.22, -0.05); x.quadraticCurveTo(-0.02, 0.07, 0.19, -0.04); x.bezierCurveTo(0.36, -0.30, 0.38, -0.80, 0.09, -1.01); x.closePath(); });
      x.save(); x.clip(); shape(x, '#f2b705', 0, function () { x.moveTo(0.10, -1.05); x.bezierCurveTo(0.30, -0.8, 0.28, -0.3, 0.06, 0.1); x.lineTo(0.5, 0.1); x.lineTo(0.5, -1.05); x.closePath(); });
      shape(x, '#ffe98a', 0, function () { x.moveTo(-0.12, -0.9); x.bezierCurveTo(-0.32, -0.6, -0.30, -0.3, -0.18, -0.06); x.bezierCurveTo(-0.24, -0.3, -0.26, -0.6, -0.12, -0.9); });
      [[-0.17, -0.22, 0.020], [-0.10, -0.12, 0.013], [0.14, -0.17, 0.022], [0.20, -0.28, 0.012], [0.02, -0.24, 0.012], [-0.24, -0.38, 0.012]].forEach(function (p) { shape(x, '#7a4a12', 0, function () { blob(x, p[0], p[1], p[2], p[2] * 1.5, 0.4); }); }); x.restore();
      shape(x, '#6d4a16', true, function () { x.moveTo(-0.055, -0.985); x.lineTo(0.00, -1.13); x.quadraticCurveTo(0.05, -1.16, 0.10, -1.12); x.lineTo(0.09, -0.995); x.quadraticCurveTo(0.02, -0.96, -0.055, -0.985); });
      // two strips of peel, half open, frame the face
      shape(x, '#fff3b8', 0, function () { blob(x, 0.02, -0.60, 0.265, 0.285); });
      shape(x, '#ffe05a', true, function () { x.moveTo(-0.22, -0.42); x.bezierCurveTo(-0.44, -0.50, -0.52, -0.36, -0.50, -0.20); x.bezierCurveTo(-0.42, -0.30, -0.32, -0.28, -0.22, -0.26); x.closePath(); });
      shape(x, '#f2b705', true, function () { x.moveTo(0.25, -0.42); x.bezierCurveTo(0.46, -0.52, 0.54, -0.38, 0.53, -0.21); x.bezierCurveTo(0.44, -0.31, 0.35, -0.28, 0.25, -0.26); x.closePath(); });
    } },
    shrimp: { w: 0.66, face: [-0.04, -0.70, 0.205], shoe: '#d9402b', arm: 0.24, hip: 0.10, back: function (x) {
      shape(x, 0, 0.020, function () { x.moveTo(-0.10, -0.98); x.bezierCurveTo(-0.22, -1.30, -0.50, -1.22, -0.56, -1.02); x.moveTo(0.02, -0.99); x.bezierCurveTo(0.04, -1.34, 0.36, -1.36, 0.50, -1.14); });   // whiskers
      // tail fan
      shape(x, '#ff6a4d', true, function () { x.moveTo(0.24, -0.12); x.bezierCurveTo(0.40, -0.22, 0.54, -0.18, 0.60, -0.28); x.bezierCurveTo(0.62, -0.12, 0.60, 0.00, 0.50, 0.05); x.bezierCurveTo(0.40, 0.06, 0.30, 0.02, 0.22, -0.02); x.closePath(); });
      shape(x, 0, 0.012, function () { x.moveTo(0.30, -0.08); x.lineTo(0.56, -0.15); x.moveTo(0.30, -0.05); x.lineTo(0.52, -0.01); });
      shape(x, '#ff9480', true, function () { x.moveTo(-0.26, -0.80); x.bezierCurveTo(-0.24, -1.02, 0.14, -1.06, 0.26, -0.82); x.bezierCurveTo(0.36, -0.60, 0.36, -0.30, 0.30, -0.10); x.bezierCurveTo(0.16, 0.05, -0.10, 0.04, -0.20, -0.06); x.bezierCurveTo(-0.14, -0.22, -0.12, -0.32, -0.18, -0.46); x.bezierCurveTo(-0.28, -0.56, -0.29, -0.70, -0.26, -0.80); });
      x.save(); x.clip(); [-0.44, -0.32, -0.20, -0.08].forEach(function (y, i) { shape(x, i % 2 ? '#ffb3a3' : '#ff7a62', 0.012, function () { x.moveTo(-0.3, y + 0.04); x.quadraticCurveTo(0.12, y - 0.07, 0.42, y - 0.05); x.lineTo(0.42, y + 0.09); x.quadraticCurveTo(0.12, y + 0.05, -0.3, y + 0.16); x.closePath(); }); });
      shape(x, 'rgba(255,255,255,.35)', 0, function () { x.moveTo(0.16, -0.94); x.bezierCurveTo(0.30, -0.75, 0.32, -0.5, 0.28, -0.2); x.bezierCurveTo(0.26, -0.5, 0.24, -0.75, 0.12, -0.92); }); x.restore();
      shape(x, 0, 0.018, function () { [-0.36, -0.27, -0.18].forEach(function (y) { x.moveTo(-0.15, y); x.quadraticCurveTo(-0.24, y + 0.02, -0.25, y + 0.09); }); });          // the little legs
      shape(x, '#ff6a4d', true, function () { x.moveTo(-0.20, -0.93); x.lineTo(-0.30, -1.12); x.lineTo(-0.11, -1.02); x.lineTo(-0.08, -1.15); x.lineTo(0.02, -1.00); x.closePath(); });
      googly(x, -0.19, -1.02, 0.060, -0.2, 0.1); googly(x, 0.11, -1.04, 0.060, 0.25, 0.1);
    } },
    goat: { w: 0.66, face: [0, -0.64, 0.205], shoe: '#4a3b33', arm: 0.27, hip: 0.12, back: function (x) {
      [-1, 1].forEach(function (s) {                                       // horns, ears
        shape(x, '#c79a5b', true, function () { x.moveTo(s * 0.06, -0.93); x.bezierCurveTo(s * 0.10, -1.22, s * 0.36, -1.26, s * 0.42, -1.02); x.bezierCurveTo(s * 0.44, -0.92, s * 0.36, -0.86, s * 0.31, -0.92); x.bezierCurveTo(s * 0.35, -0.98, s * 0.30, -1.08, s * 0.22, -1.04); x.bezierCurveTo(s * 0.17, -1.01, s * 0.17, -0.96, s * 0.17, -0.90); x.closePath(); });
        shape(x, 0, 0.011, function () { x.moveTo(s * 0.115, -1.05); x.lineTo(s * 0.185, -0.99); x.moveTo(s * 0.18, -1.14); x.lineTo(s * 0.215, -1.05); x.moveTo(s * 0.30, -1.15); x.lineTo(s * 0.27, -1.06); x.moveTo(s * 0.40, -1.06); x.lineTo(s * 0.32, -1.00); });
        shape(x, '#fff', true, function () { x.moveTo(s * 0.24, -0.80); x.bezierCurveTo(s * 0.40, -0.92, s * 0.52, -0.82, s * 0.54, -0.70); x.bezierCurveTo(s * 0.44, -0.66, s * 0.32, -0.66, s * 0.24, -0.70); x.closePath(); });
        shape(x, '#ffb9c4', 0, function () { x.moveTo(s * 0.30, -0.78); x.bezierCurveTo(s * 0.40, -0.85, s * 0.46, -0.79, s * 0.48, -0.72); x.bezierCurveTo(s * 0.42, -0.70, s * 0.34, -0.70, s * 0.30, -0.73); x.closePath(); });
      });
      shape(x, '#f7f3ea', true, function () { bumps(x, 0, -0.27, 0.31, 0.27, 13, 1.22, 0.2); });
      shape(x, '#e4dccb', 0, function () { x.moveTo(-0.16, -0.17); x.quadraticCurveTo(-0.11, -0.12, -0.06, -0.17); x.moveTo(0.04, -0.12); x.quadraticCurveTo(0.09, -0.07, 0.14, -0.12); x.moveTo(-0.24, -0.29); x.quadraticCurveTo(-0.20, -0.24, -0.15, -0.29); });
      shape(x, '#fffdf6', true, function () { bumps(x, 0, -0.66, 0.255, 0.26, 12, 1.20, 0.1); });
      shape(x, '#fffdf6', true, function () { bumps(x, 0, -0.945, 0.13, 0.075, 7, 1.35, 0.3); });   // the fringe
    }, front: function (x) {                                               // the beard hangs under the chin, a bell on a ribbon
      shape(x, '#fffdf6', true, function () { x.moveTo(-0.11, -0.46); x.quadraticCurveTo(-0.12, -0.34, -0.05, -0.27); x.lineTo(-0.03, -0.31); x.lineTo(0.00, -0.21); x.lineTo(0.035, -0.31); x.lineTo(0.06, -0.27); x.quadraticCurveTo(0.12, -0.34, 0.11, -0.46); x.quadraticCurveTo(0, -0.41, -0.11, -0.46); });
    } },
    chicken: { w: 0.74, face: [0, -0.55, 0.200], shoe: '#ff9d1f', arm: 0.31, hip: 0.12, back: function (x) {
      shape(x, '#ffffff', true, function () { x.moveTo(0.22, -0.20); x.bezierCurveTo(0.42, -0.20, 0.44, -0.46, 0.60, -0.50); x.bezierCurveTo(0.56, -0.38, 0.62, -0.34, 0.64, -0.30); x.bezierCurveTo(0.56, -0.26, 0.60, -0.18, 0.60, -0.14); x.bezierCurveTo(0.48, -0.02, 0.32, 0.00, 0.20, -0.04); x.closePath(); });      // tail
      [[-0.14, 0.085], [-0.02, 0.105], [0.11, 0.085]].forEach(function (p) { shape(x, '#e8203f', true, function () { blob(x, p[0], -1.02, p[1], p[1] * 1.15); }); });
      shape(x, '#fff', true, function () { x.moveTo(-0.24, -0.80); x.bezierCurveTo(-0.24, -1.10, 0.24, -1.10, 0.24, -0.80); x.bezierCurveTo(0.26, -0.62, 0.40, -0.46, 0.38, -0.24); x.bezierCurveTo(0.34, 0.06, -0.34, 0.06, -0.38, -0.24); x.bezierCurveTo(-0.40, -0.46, -0.26, -0.62, -0.24, -0.80); });
      shape(x, 0, 0.013, function () { [[-0.10, -0.20], [0.06, -0.20], [-0.02, -0.11], [-0.20, -0.12], [0.16, -0.11]].forEach(function (p) { x.moveTo(p[0] - 0.035, p[1]); x.quadraticCurveTo(p[0], p[1] + 0.05, p[0] + 0.035, p[1]); }); });
      googly(x, -0.095, -0.90, 0.072, 0.30, 0.15); googly(x, 0.095, -0.90, 0.072, -0.30, 0.15);
    }, front: function (x) {                                               // the beak is the peak of the cap
      shape(x, '#ff9d1f', true, function () { x.moveTo(-0.11, -0.82); x.quadraticCurveTo(0, -0.875, 0.11, -0.82); x.quadraticCurveTo(0.07, -0.75, 0, -0.705); x.quadraticCurveTo(-0.07, -0.75, -0.11, -0.82); });
      shape(x, 0, 0.011, function () { x.moveTo(-0.028, -0.812); x.lineTo(-0.020, -0.802); x.moveTo(0.028, -0.812); x.lineTo(0.020, -0.802); });
      [-1, 1].forEach(function (s) { shape(x, '#e8203f', true, function () { blob(x, s * 0.045, -0.315, 0.042, 0.062, s * 0.2); }); });
    } },
    tree: { w: 0.80, face: [0, -0.52, 0.190], shoe: '#8a5a2b', arm: 0.27, hip: 0.08, back: function (x) {
      shape(x, '#8a5a2b', true, function () { x.rect(-0.08, -0.10, 0.16, 0.11); });
      function tier(y0, y1, w, c, c2) {
        shape(x, c, true, function () { var n = 5, i; x.moveTo(0, y0); x.quadraticCurveTo(-w * 0.35, (y0 + y1) / 2, -w, y1); for (i = 0; i < n; i++) x.quadraticCurveTo(-w + 2 * w * (i + 0.5) / n, y1 + 0.055, -w + 2 * w * (i + 1) / n, y1); x.quadraticCurveTo(w * 0.35, (y0 + y1) / 2, 0, y0); });
        x.save(); x.clip(); shape(x, c2, 0, function () { x.moveTo(0, y0); x.quadraticCurveTo(w * 0.3, (y0 + y1) / 2, w * 0.45, y1 + 0.1); x.lineTo(w * 1.2, y1 + 0.1); x.lineTo(w, y0); x.closePath(); }); x.restore();
      }
      tier(-0.62, -0.09, 0.42, '#0f9d58', '#0b7d46'); tier(-0.86, -0.34, 0.345, '#16b364', '#0f9455'); tier(-1.04, -0.62, 0.25, '#25c974', '#17a65c');
      shape(x, 0, 0, function () {}); x.lineWidth = 0.020; x.strokeStyle = '#ffd75e'; x.beginPath(); x.moveTo(-0.30, -0.37); x.quadraticCurveTo(-0.02, -0.18, 0.33, -0.36); x.moveTo(-0.37, -0.14); x.quadraticCurveTo(0, 0.02, 0.38, -0.14); x.moveTo(-0.16, -0.73); x.quadraticCurveTo(0, -0.66, 0.17, -0.74); x.stroke();
      [[-0.27, -0.20, '#ff3b5c'], [0.27, -0.21, '#2ec4ff'], [-0.12, -0.12, '#ffb703'], [0.13, -0.12, '#ff5fa2'], [-0.27, -0.42, '#7b5cff'], [0.27, -0.43, '#ff3b5c'], [-0.13, -0.80, '#ffb703'], [0.14, -0.82, '#2ec4ff']].forEach(function (b) { shape(x, b[2], 0.012, function () { blob(x, b[0], b[1], 0.037, 0.037); }); shape(x, 'rgba(255,255,255,.75)', 0, function () { blob(x, b[0] - 0.012, b[1] - 0.013, 0.010, 0.010); }); });
      shape(x, '#ffd23f', true, function () { for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.048 : 0.112; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -1.08 + Math.sin(a) * r); } x.closePath(); });
    } },
    star: { w: 0.62, face: [0, -0.735, 0.195], shoe: '#fff', arm: 0.25, hip: 0.13, back: function (x) {          // the king of the karaoke bar
      shape(x, '#c4173a', true, function () { x.moveTo(-0.20, -0.54); x.bezierCurveTo(-0.42, -0.40, -0.46, -0.10, -0.42, 0.02); x.lineTo(0.42, 0.02); x.bezierCurveTo(0.46, -0.10, 0.42, -0.40, 0.20, -0.54); x.closePath(); });
      shape(x, '#15132b', true, function () { x.moveTo(-0.23, -0.62); x.bezierCurveTo(-0.32, -0.86, -0.28, -1.04, -0.12, -1.08); x.bezierCurveTo(-0.04, -1.24, 0.36, -1.26, 0.34, -1.04); x.bezierCurveTo(0.30, -0.98, 0.26, -0.84, 0.23, -0.62); x.closePath(); });
      shape(x, '#fff', true, function () { x.moveTo(-0.24, -0.50); x.quadraticCurveTo(0, -0.58, 0.24, -0.50); x.lineTo(0.27, -0.24); x.lineTo(0.23, 0.02); x.lineTo(-0.23, 0.02); x.lineTo(-0.27, -0.24); x.closePath(); });
      shape(x, '#ffd23f', 0.012, function () { x.moveTo(-0.13, -0.54); x.lineTo(0, -0.27); x.lineTo(0.13, -0.54); x.closePath(); });
      shape(x, '#e8203f', 0.010, function () { x.moveTo(-0.085, -0.54); x.lineTo(0, -0.34); x.lineTo(0.085, -0.54); x.closePath(); });
      [-1, 1].forEach(function (s) { shape(x, '#fff', true, function () { x.moveTo(s * 0.09, -0.53); x.lineTo(s * 0.33, -0.70); x.lineTo(s * 0.31, -0.45); x.lineTo(s * 0.15, -0.40); x.closePath(); }); [[0.19, -0.36], [0.21, -0.29], [0.17, -0.10], [0.17, -0.04]].forEach(function (p, i) { shape(x, ['#2ec4ff', '#ff3b5c', '#ffb703', '#7b5cff'][i], 0, function () { blob(x, s * p[0], p[1], 0.017, 0.017); }); }); });
      shape(x, '#ffd23f', true, function () { x.rect(-0.265, -0.23, 0.53, 0.075); }); shape(x, '#fff6d8', true, function () { blob(x, 0, -0.193, 0.085, 0.062); });
      x.fillStyle = INK; x.font = '900 0.075px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(0, -0.190); x.scale(0.01, 0.01); x.font = '900 7px system-ui,Arial,sans-serif'; x.fillText('27', 0, 0); x.restore();
    }, front: function (x) {                                               // sideburns and the quiff over the forehead edge
      shape(x, '#2a2650', true, function () { x.moveTo(-0.235, -0.86); x.bezierCurveTo(-0.24, -1.06, 0.00, -1.00, 0.10, -0.99); x.bezierCurveTo(0.24, -0.98, 0.38, -1.06, 0.33, -1.18); x.bezierCurveTo(0.26, -1.30, -0.06, -1.26, -0.16, -1.16); x.bezierCurveTo(-0.28, -1.10, -0.28, -0.96, -0.235, -0.86); });
      shape(x, 0, 0, function () {}); x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 0.014; x.beginPath(); x.moveTo(-0.10, -1.13); x.bezierCurveTo(0.02, -1.21, 0.18, -1.21, 0.26, -1.15); x.moveTo(-0.15, -1.06); x.bezierCurveTo(0.00, -1.12, 0.12, -1.11, 0.22, -1.08); x.stroke();
    } },
    ballet: { w: 0.62, face: [0, -0.72, 0.200], shoe: '#ff8fc0', arm: 0.17, hip: 0.09, back: function (x) {
      shape(x, '#6b3a1e', true, function () { blob(x, 0, -1.02, 0.105, 0.100); }); shape(x, '#6b3a1e', true, function () { blob(x, 0, -0.76, 0.250, 0.235); });
      shape(x, '#ff8fc0', true, function () { x.moveTo(-0.15, -0.50); x.quadraticCurveTo(0, -0.44, 0.15, -0.50); x.lineTo(0.13, -0.20); x.lineTo(-0.13, -0.20); x.closePath(); });
      [[0.50, 0.105, -0.115, '#ffd3e6'], [0.44, 0.090, -0.165, '#ffb6d6'], [0.36, 0.070, -0.210, '#ff9cc8']].forEach(function (p) { shape(x, p[3], true, function () { bumps(x, 0, p[2], p[0], p[1], 18, 1.16, 0.1); }); });
      shape(x, '#ff5fa2', true, function () { x.moveTo(-0.14, -0.25); x.quadraticCurveTo(0, -0.21, 0.14, -0.25); x.lineTo(0.13, -0.19); x.quadraticCurveTo(0, -0.15, -0.13, -0.19); x.closePath(); });
      [[-0.30, -0.12], [-0.12, -0.07], [0.12, -0.07], [0.30, -0.12], [0, -0.35]].forEach(function (p) { shape(x, '#fff', 0, function () { blob(x, p[0], p[1], 0.013, 0.013); }); });
    }, front: function (x) {
      shape(x, '#ffd23f', true, function () { x.moveTo(-0.17, -0.885); x.lineTo(-0.185, -1.02); x.lineTo(-0.10, -0.96); x.lineTo(-0.055, -1.07); x.lineTo(0, -0.965); x.lineTo(0.055, -1.07); x.lineTo(0.10, -0.96); x.lineTo(0.185, -1.02); x.lineTo(0.17, -0.885); x.quadraticCurveTo(0, -0.955, -0.17, -0.885); });
      [[-0.095, '#ff3b5c'], [0, '#2ec4ff'], [0.095, '#ff3b5c']].forEach(function (p) { shape(x, p[1], 0, function () { blob(x, p[0], -0.942 + Math.abs(p[0]) * 0.2, 0.017, 0.017); }); });
    } },
    wrap: { w: 0.54, face: [0, -0.60, 0.195], shoe: '#c43b1d', arm: 0.24, hip: 0.11, back: function (x) {        // shawarma, burrito, durum: every country has one
      [[-0.17, -1.00, 0.085, '#e8432e'], [0.17, -0.99, 0.090, '#e8432e'], [0.02, -1.05, 0.080, '#ffd23f']].forEach(function (p) { shape(x, p[3], true, function () { blob(x, p[0], p[1], p[2], p[2]); }); });
      shape(x, '#a35a2a', true, function () { x.moveTo(-0.13, -0.90); x.lineTo(-0.10, -1.09); x.lineTo(0.00, -1.05); x.lineTo(0.02, -0.9); x.closePath(); });
      shape(x, '#7ed348', true, function () { bumps(x, 0, -0.935, 0.245, 0.070, 9, 1.35, 0.2); });
      shape(x, '#f3d7a2', true, function () { x.moveTo(-0.265, -0.93); x.quadraticCurveTo(0, -0.87, 0.265, -0.95); x.lineTo(0.235, -0.06); x.quadraticCurveTo(0, 0.05, -0.215, -0.06); x.closePath(); });
      x.save(); x.clip(); shape(x, '#e2b877', 0, function () { x.moveTo(0.12, -1.0); x.lineTo(0.09, 0.1); x.lineTo(0.4, 0.1); x.lineTo(0.4, -1.0); x.closePath(); });
      [[-0.20, -0.83], [0.20, -0.80], [-0.215, -0.45], [0.19, -0.42], [0.0, -0.89]].forEach(function (p) { shape(x, 'rgba(150,84,28,.55)', 0, function () { blob(x, p[0], p[1], 0.030, 0.018, 0.5); }); }); x.restore();
      shape(x, '#cfd6e4', true, function () { x.moveTo(-0.265, -0.36); x.lineTo(-0.19, -0.42); x.lineTo(-0.12, -0.34); x.lineTo(-0.03, -0.41); x.lineTo(0.05, -0.34); x.lineTo(0.14, -0.42); x.lineTo(0.20, -0.35); x.lineTo(0.275, -0.40); x.lineTo(0.245, -0.05); x.quadraticCurveTo(0, 0.06, -0.225, -0.05); x.closePath(); });
      x.save(); x.clip(); [['#eef2fa', [[-0.24, -0.30], [-0.10, -0.24], [-0.17, -0.10]]], ['#aeb8cc', [[0.02, -0.28], [0.16, -0.22], [0.05, -0.08]]], ['#eef2fa', [[0.14, -0.14], [0.26, -0.22], [0.22, -0.02]]], ['#aeb8cc', [[-0.12, -0.14], [-0.02, -0.10], [-0.08, 0.02]]]].forEach(function (p) { shape(x, p[0], 0, function () { p[1].forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); }); }); x.restore();
    } }
  };
  var WHO = ['classic', 'banana', 'shrimp', 'goat', 'chicken', 'tree', 'star', 'ballet', 'wrap'];

  // a sticker: the costume with a face in it. Returns the parts drawGuest needs, H is 1
  function costume(who, atlas, at, px) {
    var s = SUITS[who], P = 0.40, c = d.createElement('canvas'), w0 = s.w, W = Math.ceil((w0 + 2 * P) * px), h = Math.ceil((1 + 2 * P) * px), a = d.createElement('canvas'), x = a.getContext('2d'), y = c.getContext('2d'), f = s.face, i, rim = 0.030 * px;
    a.width = c.width = W; a.height = c.height = h; x.lineJoin = x.lineCap = 'round'; x.imageSmoothingQuality = 'high';
    x.save(); x.scale(px, px); x.translate(w0 / 2 + P, 1 + P); s.back(x);
    x.beginPath(); x.arc(f[0], f[1], f[2] + 0.014, 0, TAU); x.fillStyle = INK; x.fill();
    x.save(); x.beginPath(); x.arc(f[0], f[1], f[2], 0, TAU); x.clip(); x.drawImage(atlas, at[0], at[1], at[2], at[3], f[0] - f[2], f[1] - f[2], f[2] * 2, f[2] * 2); x.restore();
    if (s.front) s.front(x); x.restore();
    for (i = 0; i < 28; i++) y.drawImage(a, Math.cos(i / 28 * TAU) * rim, Math.sin(i / 28 * TAU) * rim);
    y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, W, h); y.globalCompositeOperation = 'source-over'; y.drawImage(a, 0, 0);
    return { cv: c, w: w0, pad: P, shoe: s.shoe, f: { x: f[0], sl: -s.arm, sr: s.arm, hl: -s.hip, hr: s.hip, top: 0, fy: -f[1], fr: f[2] } };
  }
