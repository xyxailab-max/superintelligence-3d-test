/* QUASICRYSTALLINE INTELLIGENCE — TEST look for the homepage brain (only with ?look=quasicrystal).
   Covers the brain's glass surface with a real Ammann–Beenker quasicrystal tiling (8-fold symmetry, squares + rhombuses),
   made by the cut-and-project method from a 4D cubic lattice, drawn once into a texture and wrapped onto the brain.
   Dark metallic surface, luminous tile lines in blue / turquoise / emerald / champagne gold / violet, soft energy pulses.
   Nothing changes without the URL parameter. */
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

  /* ---------- 2. Draw it into one texture: R = lines + nodes, G = tile type + random, B = pulse phase per edge ---------- */
  function drawTexture(THREE, small) {
    var R = 22, SZ = small ? 1024 : 2048, T = buildTiling(R), sc = SZ / (2 * R);
    var cv = document.createElement("canvas"); cv.width = cv.height = SZ;
    var g = cv.getContext("2d");
    var P = function (x, y) { return [(x + R) * sc, (R - y) * sc]; };
    g.fillStyle = "#000"; g.fillRect(0, 0, SZ, SZ);
    var rnd = (function () { var s = 20111; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
    // tile faces (green): squares 150..255, rhombuses 20..120
    T.tiles.forEach(function (t) {
      var p0 = P(t.x, t.y), p1 = P(t.x + t.a[0], t.y + t.a[1]), p2 = P(t.x + t.a[0] + t.b[0], t.y + t.a[1] + t.b[1]), p3 = P(t.x + t.b[0], t.y + t.b[1]);
      var v = t.sq ? 150 + Math.floor(rnd() * 105) : 20 + Math.floor(rnd() * 100);
      g.fillStyle = "rgb(0," + v + ",0)";
      g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.closePath(); g.fill();
    });
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    // pulse phase per edge (blue), a little wider than the line
    var E = T.edges, i, lw = Math.max(1.4, SZ / 1100);
    g.lineWidth = lw * 3.2;
    for (i = 0; i < E.length; i += 4) {
      var a = P(E[i], E[i + 1]), b = P(E[i + 2], E[i + 3]);
      g.strokeStyle = "rgb(0,0," + Math.floor(rnd() * 255) + ")";
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    // crisp lines (red)
    g.strokeStyle = "rgb(255,0,0)"; g.lineWidth = lw; g.beginPath();
    for (i = 0; i < E.length; i += 4) { var c = P(E[i], E[i + 1]), d = P(E[i + 2], E[i + 3]); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); }
    g.stroke();
    // nodes where lines meet (red)
    g.fillStyle = "rgb(255,0,0)";
    for (i = 0; i < T.verts.length; i += 2) { var v2 = P(T.verts[i], T.verts[i + 1]); g.beginPath(); g.arc(v2[0], v2[1], lw * 1.25, 0, 6.2832); g.fill(); }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true;
    tex.anisotropy = 4;
    return tex;
  }

  /* ---------- 3. The quasicrystal surface material ---------- */
  window.USI_QUASI = function (glass, THREE, small) {
    if (!glass || !glass.material || !glass.material.uniforms) return;
    var old = glass.material.uniforms, tex = drawTexture(THREE, small);
    var uni = {
      uTime: old.uTime, uCortex: old.uCortex, uAssemble: old.uAssemble, uTouchC: old.uTouchC, uTouchAge: old.uTouchAge,
      uQ: { value: tex }, uSpan: { value: 1 / 5.0 }
    };
    var mat = new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,   // premultiplied: dark metal covers, lines glow
      vertexShader: [
        "uniform float uTime, uTouchAge; uniform vec3 uTouchC; attribute float aPart;",
        "varying vec3 vN, vW, vL, vNL; varying float vRip, vPart, vOut;",
        "void main(){",
        "  vec3 p = position;",
        "  float td = distance(p, uTouchC), front = uTouchAge * 1.4;",
        "  float rip = sin((td - front) * 26.0) * exp(-abs(td - front) * 5.0) * exp(-uTouchAge * 0.8) * smoothstep(0.0, 0.15, uTouchAge + 0.01);",
        "  p += normal * rip * 0.018;",
        "  vRip = abs(rip); vL = position; vNL = normal; vPart = aPart;",
        "  vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);",
        "  float sc = length(mat3(modelMatrix)[0]); vOut = smoothstep(2.6, 3.6, distance(cameraPosition, (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz) / max(sc, 0.0001));",
        "  gl_Position = projectionMatrix * viewMatrix * w;",
        "}"].join("\n"),
      fragmentShader: [
        "uniform float uTime, uCortex, uAssemble, uSpan; uniform sampler2D uQ;",
        "varying vec3 vN, vW, vL, vNL; varying float vRip, vPart, vOut;",
        "const vec3 BLUE = vec3(0.16, 0.46, 1.0), TURQ = vec3(0.18, 0.86, 0.84), EMER = vec3(0.16, 0.82, 0.50), GOLD = vec3(0.96, 0.82, 0.55), VIOL = vec3(0.58, 0.38, 1.0);",
        "vec3 pal(float h){ h = fract(h) * 5.0; float i = floor(h), f = smoothstep(0.0, 1.0, fract(h));",
        "  vec3 a = i < 1.0 ? BLUE : (i < 2.0 ? TURQ : (i < 3.0 ? EMER : (i < 4.0 ? GOLD : VIOL)));",
        "  vec3 b = i < 1.0 ? TURQ : (i < 2.0 ? EMER : (i < 3.0 ? GOLD : (i < 4.0 ? VIOL : BLUE)));",
        "  return mix(a, b, f); }",
        "void main(){",
        // triplanar: the flat tiling is projected from three sides and blended sharply, so it follows the folds
        "  vec3 nl = normalize(vNL), w = pow(abs(nl), vec3(8.0)); w /= (w.x + w.y + w.z);",
        "  vec2 ux = vL.zy * uSpan + 0.5, uy = vL.xz * uSpan + 0.5, uz = vL.xy * uSpan + 0.5;",
        "  vec4 t = texture2D(uQ, ux) * w.x + texture2D(uQ, uy) * w.y + texture2D(uQ, uz) * w.z;",
        "  float glow = texture2D(uQ, ux, 2.5).r * w.x + texture2D(uQ, uy, 2.5).r * w.y + texture2D(uQ, uz, 2.5).r * w.z;",
        "  float line = t.r, sq = step(0.55, t.g), tr = fract(t.g * 3.7), ph = t.b;",
        // region colour: slow, soft transitions across the brain
        "  float h = 0.16 * vL.y + 0.10 * sin(vL.x * 1.3 + vL.z * 0.9) + 0.08 * sin(vL.z * 1.7 - vL.y * 0.8) + uTime * 0.01;",
        "  vec3 col = pal(h);",
        "  col = mix(col, EMER, vPart > 0.5 && vPart < 1.5 ? 0.6 : 0.0);",   // cerebellum leans emerald
        "  col = mix(col, GOLD, vPart > 1.5 ? 0.75 : 0.0);",                  // brainstem champagne gold
        "  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 0.85);",  // a touch less saturated: premium, not rainbow
        // dark metal
        "  vec3 V = normalize(cameraPosition - vW), N = normalize(vN); N *= sign(dot(N, V) + 1e-4);",
        "  float ndv = max(dot(N, V), 0.0);",
        "  vec3 L1 = normalize(vec3(0.45, 0.85, 0.55)), L2 = normalize(vec3(-0.6, 0.3, 0.75));",
        "  float dif = 0.3 + 0.7 * max(dot(N, L1), 0.0);",
        "  float sp = pow(max(dot(N, normalize(L1 + V)), 0.0), 64.0) + 0.4 * pow(max(dot(N, normalize(L2 + V)), 0.0), 24.0);",
        "  vec3 metal = vec3(0.050, 0.056, 0.072) * dif * mix(0.85, 1.15, sq) * (0.92 + 0.16 * tr);",
        "  metal += vec3(0.95, 0.88, 0.74) * sp * 0.22 + col * pow(1.0 - ndv, 3.0) * 0.22;",
        // energy pulses hopping edge to edge along the geometry
        "  float j = ph * 1.4;",
        "  float w1 = pow(0.5 + 0.5 * sin(dot(vL, vec3(0.35, 0.9, 0.25)) * 2.4 - uTime * 1.05 + j), 26.0);",
        "  float w2 = pow(0.5 + 0.5 * sin(dot(vL, vec3(-0.8, 0.2, 0.55)) * 1.8 + uTime * 0.7 + j * 1.3), 30.0);",
        "  float spark = smoothstep(0.985, 1.0, fract(ph * 7.0 + uTime * 0.09));",   // now and then a single edge flashes
        "  float pulse = w1 + 0.7 * w2 + spark * 0.8;",
        "  vec3 pcol = mix(col, GOLD, 0.35) * 1.4;",
        "  vec3 glowC = col * (line * (0.55 + 0.25 * sin(uTime * 0.8 + tr * 6.28)) + glow * 0.32) + pcol * (line * pulse * 1.5 + glow * pulse * 0.6);",
        "  glowC += GOLD * line * vRip * 1.5;",
        "  float inner = mix(0.35, 1.0, vOut);",   // flying inside: the shell gets lighter so the inside stays clear
        "  float aBase = mix(0.55, 0.92, pow(1.0 - ndv, 1.5)) * inner;",
        "  float fade = uCortex * clamp(uAssemble, 0.0, 1.0);",
        "  gl_FragColor = vec4((metal * aBase + glowC * inner) * fade, aBase * fade);",
        "}"].join("\n")
    });
    var oldMat = glass.material;
    glass.material = mat;
    oldMat.dispose();
    window.__quasi = { material: mat, texture: tex };
  };
})();
