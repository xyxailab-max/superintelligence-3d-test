/* QUASICRYSTALLINE BACKGROUND — TEST look for the homepage (only with ?look=quasicrystal).
   The brain stays exactly as it is; behind it the page background becomes a real Ammann–Beenker quasicrystal tiling
   (8-fold symmetry, squares + rhombuses), made by the cut-and-project method from a 4D cubic lattice and drawn once.
   Luminous lines in electric blue / turquoise / emerald / champagne gold / violet that blend area by area, dark metal tiles,
   darker in the middle so the brain stays the star. No 3D work: one still picture with a slow drift. */
(function () {
  "use strict";

  /* ---------- 1. Build the Ammann–Beenker tiling (cut and project from Z^4) ---------- */
  function buildTiling(R) {
    var c4 = Math.SQRT1_2, E = [], Pp = [], k;
    for (k = 0; k < 4; k++) {
      E.push([Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]);          // real-space directions (8-fold star)
      Pp.push([Math.cos(3 * k * Math.PI / 4), Math.sin(3 * k * Math.PI / 4)]);  // internal-space directions
    }
    // acceptance window: regular octagon = projection of the unit 4-cube into internal space
    var cx = 0, cy = 0; for (k = 0; k < 4; k++) { cx += Pp[k][0] * 0.5; cy += Pp[k][1] * 0.5; }
    var NRM = [], H = [];
    for (k = 0; k < 4; k++) {
      var a = k * Math.PI / 4, u = [Math.cos(a), Math.sin(a)], h = 0;
      for (var j = 0; j < 4; j++) h += Math.abs(Pp[j][0] * u[0] + Pp[j][1] * u[1]) * 0.5;
      NRM.push(u); H.push(h - 1e-9);
    }
    var GX = 0.1372, GY = 0.0581;   // generic shift: no tiling defects, fixed so the pattern is always the same
    var N = Math.ceil(0.5 * (R + 2)) + 1, S = 2 * N + 1, S2 = S * S, S3 = S2 * S;
    var ok = new Uint8Array(S3 * S);
    var n0, n1, n2, n3;
    for (n0 = -N; n0 <= N; n0++) for (n1 = -N; n1 <= N; n1++) for (n2 = -N; n2 <= N; n2++) for (n3 = -N; n3 <= N; n3++) {
      var x = n0 * E[0][0] + n1 * E[1][0] + n2 * E[2][0] + n3 * E[3][0];
      var y = n0 * E[0][1] + n1 * E[1][1] + n2 * E[2][1] + n3 * E[3][1];
      if (Math.abs(x) > R + 1.5 || Math.abs(y) > R + 1.5) continue;
      var wx = n0 * Pp[0][0] + n1 * Pp[1][0] + n2 * Pp[2][0] + n3 * Pp[3][0] + GX - cx;
      var wy = n0 * Pp[0][1] + n1 * Pp[1][1] + n2 * Pp[2][1] + n3 * Pp[3][1] + GY - cy;
      var inside = true;
      for (k = 0; k < 4 && inside; k++) if (Math.abs(wx * NRM[k][0] + wy * NRM[k][1]) > H[k]) inside = false;
      if (inside) ok[(n0 + N) * S3 + (n1 + N) * S2 + (n2 + N) * S + (n3 + N)] = 1;
    }
    var STEP = [S3, S2, S, 1], verts = [], edges = [], tiles = [];
    for (var i = 0; i < ok.length; i++) {
      if (!ok[i]) continue;
      var q0 = Math.floor(i / S3), r0 = i - q0 * S3, q1 = Math.floor(r0 / S2), r1 = r0 - q1 * S2, q2 = Math.floor(r1 / S), q3 = r1 - q2 * S;
      var nn = [q0 - N, q1 - N, q2 - N, q3 - N], X = 0, Y = 0;
      for (k = 0; k < 4; k++) { X += nn[k] * E[k][0]; Y += nn[k] * E[k][1]; }
      verts.push(X, Y);
      var nb = [];
      for (k = 0; k < 4; k++) {
        var stepOk = nn[k] < N && ok[i + STEP[k]] === 1; nb.push(stepOk);
        if (stepOk) edges.push(X, Y, X + E[k][0], Y + E[k][1]);
      }
      for (var a1 = 0; a1 < 4; a1++) for (var b1 = a1 + 1; b1 < 4; b1++) {
        if (!nb[a1] || !nb[b1] || nn[a1] >= N || nn[b1] >= N || ok[i + STEP[a1] + STEP[b1]] !== 1) continue;
        tiles.push({ x: X, y: Y, a: E[a1], b: E[b1], sq: (b1 - a1) === 2 });   // e0⊥e2 and e1⊥e3 give squares, the rest 45° rhombuses
      }
    }
    return { verts: verts, edges: edges, tiles: tiles };
  }

  /* ---------- 2. Draw it behind the brain ---------- */
  var PAL = [[41, 117, 255], [46, 219, 214], [41, 209, 128], [245, 209, 140], [148, 97, 255]];   // blue, turquoise, emerald, champagne gold, violet
  function pal(h) {
    h = ((h % 1) + 1) % 1 * 5; var i = Math.floor(h), f = h - i; f = f * f * (3 - 2 * f);
    var a = PAL[i], b = PAL[(i + 1) % 5];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  window.USI_QUASI_BG = function () {
    if (document.getElementById("quasiBg")) return;
    var DPR = Math.min(window.devicePixelRatio || 1, 2), M = 1.08;   // drawn 8% bigger so the slow drift never shows an edge
    var W = Math.ceil(Math.max(screen.width || 0, window.innerWidth) * M), H = Math.ceil(Math.max(screen.height || 0, window.innerHeight) * M);
    var SIDE = Math.max(W, H);   // square, so turning the iPad still covers the screen
    var L = 30, R = SIDE / 2 / L + 2, T = buildTiling(R);
    var cv = document.createElement("canvas"); cv.id = "quasiBg"; cv.setAttribute("aria-hidden", "true");
    cv.width = Math.round(SIDE * DPR); cv.height = Math.round(SIDE * DPR);
    var g = cv.getContext("2d"), sc = L * DPR, C = SIDE * DPR / 2;
    var X = function (x) { return C + x * sc; }, Y = function (y) { return C - y * sc; };
    var colAt = function (x, y) {   // soft regions of colour across the screen
      return pal(0.022 * x + 0.014 * y + 0.10 * Math.sin(x * 0.07 + y * 0.05) + 0.08 * Math.sin(y * 0.09 - x * 0.03) + 0.1);
    };
    var rgba = function (c, a, k) { k = k || 1; return "rgba(" + Math.round(c[0] * k) + "," + Math.round(c[1] * k) + "," + Math.round(c[2] * k) + "," + a + ")"; };
    g.fillStyle = "#030409"; g.fillRect(0, 0, cv.width, cv.height);
    // dark metal tiles: squares a little lighter than rhombuses, each with a faint tint of its area's colour
    var s = 777; var rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    T.tiles.forEach(function (t) {
      var mx = t.x + (t.a[0] + t.b[0]) / 2, my = t.y + (t.a[1] + t.b[1]) / 2, c = colAt(mx, my);
      var k = (t.sq ? 0.11 : 0.06) + rnd() * 0.04;
      g.fillStyle = "rgb(" + Math.round(10 + c[0] * k) + "," + Math.round(11 + c[1] * k) + "," + Math.round(16 + c[2] * k) + ")";
      g.beginPath(); g.moveTo(X(t.x), Y(t.y)); g.lineTo(X(t.x + t.a[0]), Y(t.y + t.a[1]));
      g.lineTo(X(t.x + t.a[0] + t.b[0]), Y(t.y + t.a[1] + t.b[1])); g.lineTo(X(t.x + t.b[0]), Y(t.y + t.b[1])); g.closePath(); g.fill();
    });
    // glowing lines: a wide soft pass, then a thin bright pass; some edges carry a brighter "energy" glint
    g.globalCompositeOperation = "lighter"; g.lineCap = "round";
    var E = T.edges, i, pass;
    for (pass = 0; pass < 2; pass++) {
      g.lineWidth = (pass ? 1.1 : 5) * DPR;
      for (i = 0; i < E.length; i += 4) {
        var c = colAt((E[i] + E[i + 2]) / 2, (E[i + 1] + E[i + 3]) / 2), hot = rnd() < 0.06;
        g.strokeStyle = pass ? rgba(c, hot ? 0.95 : 0.55, hot ? 1.15 : 1) : rgba(c, hot ? 0.22 : 0.07);
        g.beginPath(); g.moveTo(X(E[i]), Y(E[i + 1])); g.lineTo(X(E[i + 2]), Y(E[i + 3])); g.stroke();
      }
    }
    // small nodes where lines meet
    for (i = 0; i < T.verts.length; i += 2) {
      var vc = colAt(T.verts[i], T.verts[i + 1]);
      g.fillStyle = rgba(vc, 0.6); g.beginPath(); g.arc(X(T.verts[i]), Y(T.verts[i + 1]), 1.5 * DPR, 0, 6.2832); g.fill();
    }
    // darker in the middle (so the brain stands out) and at the far edges
    g.globalCompositeOperation = "source-over";
    var gr = g.createRadialGradient(C, C, 0, C, C, C);
    gr.addColorStop(0, "rgba(2,3,8,0.82)"); gr.addColorStop(0.32, "rgba(2,3,8,0.55)"); gr.addColorStop(0.65, "rgba(2,3,8,0.12)"); gr.addColorStop(1, "rgba(2,3,8,0.5)");
    g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height);
    // place it behind the 3D canvas, centred, with a very slow drift
    var st = document.createElement("style");
    st.textContent = "#quasiBg{position:fixed;left:50%;top:50%;width:" + SIDE + "px;height:" + SIDE + "px;margin:-" + (SIDE / 2) + "px 0 0 -" + (SIDE / 2) + "px;z-index:-1;pointer-events:none;opacity:0;transition:opacity 1.6s ease;animation:quasiDrift 60s ease-in-out infinite alternate}" +
      "@keyframes quasiDrift{from{transform:scale(1) rotate(0deg)}to{transform:scale(1.05) rotate(3deg)}}" +
      "body{background:transparent!important}" +
      "@media (prefers-reduced-motion:reduce){#quasiBg{animation:none}}";
    document.head.appendChild(st);
    document.body.insertBefore(cv, document.body.firstChild);
    requestAnimationFrame(function () { cv.style.opacity = "1"; });
  };
})();
