// Motor 3D do jogo: formas arredondadas, luz de desenho animado e contorno. Usa a biblioteca three.js.
var Motor = (T => {
  const V3 = T.Vector3, C = new T.Color();
  // ---------- formas ----------
  const geo = (pos, idx) => { let v = 0;
    for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3; v += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) + pos[a + 1] * (pos[b + 2] * pos[c] - pos[b] * pos[c + 2]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); }
    if (v < 0) for (let i = 0; i < idx.length; i += 3) { const q = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = q; }   // faces sempre para fora
    const g = { pos, idx, nor: null }; normais(g); return g; };
  function normais(g) {                       // normais suaves, somando as faces que dividem o mesmo ponto
    const { pos, idx } = g, m = new Map(), k = i => Math.round(pos[i * 3] * 2e3) + "," + Math.round(pos[i * 3 + 1] * 2e3) + "," + Math.round(pos[i * 3 + 2] * 2e3), ks = [];
    for (let i = 0; i < pos.length / 3; i++) { const q = k(i); ks.push(q); if (!m.has(q)) m.set(q, [0, 0, 0]); }
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
      const u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const q of [idx[i], idx[i + 1], idx[i + 2]]) { const s = m.get(ks[q]); s[0] += n[0]; s[1] += n[1]; s[2] += n[2]; }
    }
    g.nor = new Array(pos.length);
    ks.forEach((q, i) => { const s = m.get(q), l = Math.hypot(...s) || 1; g.nor[i * 3] = s[0] / l; g.nor[i * 3 + 1] = s[1] / l; g.nor[i * 3 + 2] = s[2] / l; });
  }
  let det = 1;
  const malha = (nu, nv, f) => {              // superfície a partir de f(u,v), u dá a volta, v vai de baixo para cima
    const pos = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...f(i / nu, j / nv));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    return geo(pos, idx);
  };
  const TAU = Math.PI * 2, { sin, cos, abs, pow, sign, max, min, PI, hypot } = Math;
  // bola achatada ou quadradinha: n=2 é esfera, n maior deixa mais quadrada
  const bola = (a, b = a, c = a, n = 2, q = 1) => { const N = max(8, Math.round(22 * q * det)), M = max(6, Math.round(14 * q * det)); return malha(N, M, (u, v) => { const t = u * TAU, p = (v - .5) * PI; let x = -cos(p) * cos(t), y = sin(p), z = cos(p) * sin(t); const k = pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(z), n), -1 / n); return [x * k * a, y * k * b, z * k * c]; }); };
  // tubo que segue uma linha, com raio variável; bom para rabo, chifre, cabelo, sobrancelha
  function tubo(pts, rs, seg = 12, lad = 10, chato = 1) {
    seg = max(3, Math.round(seg * det)); lad = max(6, Math.round(lad * (.4 + .6 * det))); const cv = new T.CatmullRomCurve3(pts.map(p => new V3(...p))), R = t => { const x = t * (rs.length - 1), i = min(rs.length - 2, Math.floor(x)), f = x - i, s = f * f * (3 - 2 * f); return rs[i] * (1 - s) + rs[i + 1] * s; };
    const fr = []; let nn = new V3(0, 0, 1);
    for (let i = 0; i <= seg; i++) { const t = cv.getTangent(i / seg); if (abs(t.dot(nn)) > .98) nn = new V3(1, 0, 0); const b = new V3().crossVectors(t, nn).normalize(), n = new V3().crossVectors(b, t).normalize(); nn = n.clone(); fr.push([cv.getPoint(i / seg), n, b, t]); }
    const E = 3, tot = seg + E * 2;
    return malha(lad, tot, (u, v) => {
      const j = Math.round(v * tot), a = u * TAU; let i = j - E, r, off = 0;
      if (i <= 0) { const q = (E - j) / E * PI / 2; r = rs[0] * cos(q); off = -rs[0] * sin(q); i = 0; }
      else if (i >= seg) { const q = (j - E - seg) / E * PI / 2, z = rs[rs.length - 1]; r = z * cos(q); off = z * sin(q); i = seg; }
      else r = R(i / seg);
      const [p, n, b, t] = fr[i], x = cos(a) * r, y = sin(a) * r * chato;
      return [p.x + b.x * x + n.x * y + t.x * off, p.y + b.y * x + n.y * y + t.y * off, p.z + b.z * x + n.z * y + t.z * off];
    });
  }
  // peça torneada: perfil [raio, altura] de baixo para cima
  const torno = (pf, N = 24, MM) => { const cv = new T.CatmullRomCurve3(pf.map(p => new V3(p[0], p[1], 0)), false, "catmullrom", .15), M = MM || Math.round(pf.length * 3 * (.4 + .6 * det)); N = max(12, Math.round(N * (.3 + .7 * det))); return malha(N, M, (u, v) => { const p = cv.getPoint(v), t = u * TAU; return [-cos(t) * max(0, p.x), p.y, sin(t) * max(0, p.x)]; }); };
  // caixa de cantos redondos
  const caixa = (w, h, d, r = .1) => {
    r = min(r, w / 2, h / 2, d / 2);
    const g = new T.BoxGeometry(1, 1, 1, 6, 6, 6), p = g.attributes.position, pos = [], cl = (v, l) => max(-l, min(l, v));
    const mp = (q, L) => { const s = abs(q) * 2, e = L / 2; return sign(q) * (s > .67 ? e - r + r * (s - .667) * 3 : s / .667 * (e - r)); };
    for (let i = 0; i < p.count; i++) {
      const x = mp(p.getX(i), w), y = mp(p.getY(i), h), z = mp(p.getZ(i), d), a = cl(x, w / 2 - r), b = cl(y, h / 2 - r), c = cl(z, d / 2 - r), l = hypot(x - a, y - b, z - c) || 1, k = max(abs(x - a), abs(y - b), abs(z - c)) / l;
      pos.push(a + (x - a) * k, b + (y - b) * k, c + (z - c) * k);
    }
    return geo(pos, [...g.index.array]);
  };
  // desenho plano com espessura e borda macia
  const placa = (pts, e = .1, b = .03, curvo = false) => {
    const s = new T.Shape(); if (curvo) s.setFromPoints(new T.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], 0)), true).getPoints(36).map(p => new T.Vector2(p.x, p.y))); else s.setFromPoints(pts.map(p => new T.Vector2(...p)));
    const g = new T.ExtrudeGeometry(s, { depth: max(.001, e - b * 2), bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -e / 2 + b);
    const pos = [...g.attributes.position.array], ig = geo(pos, pos.map((_, i) => i).slice(0, pos.length / 3)); ig.nor = [...g.attributes.normal.array]; ig.liso = (() => { const h = { pos, idx: ig.idx }; normais(h); return h.nor; })(); return ig;
  };
  const entorta = (g, f) => { for (let i = 0; i < g.pos.length; i += 3) { const p = f(g.pos[i], g.pos[i + 1], g.pos[i + 2]); g.pos[i] = p[0]; g.pos[i + 1] = p[1]; g.pos[i + 2] = p[2]; } normais(g); return g; };
  const pedra = (a, b, c, s = 1, k = .12) => entorta(bola(a, b, c, 2.6, .7), (x, y, z) => { const n = 1 + k * (sin(x * 5 + s * 3) * cos(y * 4 + s) + sin(z * 6 + s * 7) * .6); return [x * n, y * n, z * n]; });

  // ---------- material ----------
  const N = 128, d = new Uint8Array(N * 4), deg = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let i = 0; i < N; i++) { const x = i / (N - 1), v = .34 + .3 * deg(x, .44, .52) + .36 * deg(x, .62, .74); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v * 255; d[i * 4 + 3] = 255; }
  const rampa = new T.DataTexture(d, N, 1, T.RGBAFormat); rampa.minFilter = rampa.magFilter = T.LinearFilter; rampa.needsUpdate = true;
  function pinta(m, vid) {
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 brilho; varying vec2 vB; varying float vY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvB = brilho;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vB;").replace("#include <opaque_fragment>", `
        vec3 vd = normalize(vViewPosition); float fr = 1. - max(0., dot(normal, vd));
        float cima = normal.y * .5 + .5;
        outgoingLight *= mix(vec3(.80, .74, .96), vec3(1.05), smoothstep(.1, .75, cima));
        outgoingLight += diffuseColor.rgb * smoothstep(.55, .85, fr) * smoothstep(.35, .9, cima) * .55 + vec3(.10, .14, .2) * smoothstep(.62, .9, fr) * cima;
        vec3 hl = normalize(vec3(-.42, .62, .66) + vd); float sp = pow(max(0., dot(normal, hl)), 60.);
        outgoingLight += vec3(1.) * smoothstep(.35, .6, sp) * vB.y * .75;
        outgoingLight = mix(outgoingLight, diffuseColor.rgb * 1.25, vB.x);
        ${vid ? "diffuseColor.a = mix(.10, .85, smoothstep(.45, .95, fr)); outgoingLight = mix(vec3(.55, .88, 1.), vec3(1.), sp);diffuseColor.a = max(diffuseColor.a, smoothstep(.3, .6, sp));" : ""}
        #include <opaque_fragment>`);
    };
    return m;
  }
  const mat = pinta(new T.MeshToonMaterial({ vertexColors: true, gradientMap: rampa }));
  const vidro = pinta(new T.MeshToonMaterial({ vertexColors: true, gradientMap: rampa, transparent: true, depthWrite: false }), true);
  const traco = { value: 1 };
  const linha = new T.ShaderMaterial({
    side: T.BackSide, uniforms: { g: traco }, vertexShader: "attribute vec3 color; attribute vec3 fora; attribute vec2 brilho; uniform float g; varying vec3 vC; void main(){ vC = color; vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * fora); p.xyz += n * .0032 * g * -p.z * (1. - brilho.x * .4); gl_Position = projectionMatrix * p; }",
    fragmentShader: "varying vec3 vC; void main(){ gl_FragColor = vec4(mix(vC * .12, vec3(.010, .012, .035), .55), 1.);\n#include <colorspace_fragment>\n}"
  });

  // ---------- juntas: cada junta vira uma malha só, para rodar leve no celular ----------
  function junta(p = [0, 0, 0]) {
    const g = new T.Group(); g.position.set(...p);
    const J = {
      g, partes: [], filhos: {}, vidros: [],
      // o: p posição, r rotação, s escala, l luz própria (0 a 1), b brilho (0 a 1), v vidro, x sem contorno
      add(ge, cor, o = {}) { J.partes.push([ge, cor, o]); return J; },
      par(f, cor, o = {}) { for (const l of [-1, 1]) J.add(typeof f === "function" ? f(l) : f, cor, { ...o, p: o.p && [o.p[0] * l, o.p[1], o.p[2]], r: o.r && [o.r[0], o.r[1] * l, o.r[2] * l] }); return J; },
      filho(nome, p) { const f = junta(p); J.filhos[nome] = f; g.add(f.g); return f; }
    };
    return J;
  }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E3 = new T.Euler(), NM = new T.Matrix3(), P = new V3();
  function funde(partes) {
    let n = 0, ni = 0; partes.forEach(([g]) => { n += g.pos.length / 3; ni += g.idx.length; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), fora = new Float32Array(n * 3), col = new Float32Array(n * 3), br = new Float32Array(n * 2), idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, oi = 0;
    for (const [g, cor, q] of partes) {
      M4.compose(new V3(...(q.p || [0, 0, 0])), Q.setFromEuler(E3.set(...(q.r || [0, 0, 0]))), new V3(...(typeof q.s === "number" ? [q.s, q.s, q.s] : q.s || [1, 1, 1]))); NM.getNormalMatrix(M4);
      const inv = M4.determinant() < 0, li = g.liso || g.nor, k = g.pos.length / 3;
      for (let i = 0; i < k; i++) {
        P.fromArray(g.pos, i * 3); const cc = typeof cor === "function" ? cor(P.x, P.y, P.z) : cor; C.set(cc); P.applyMatrix4(M4).toArray(pos, (o + i) * 3);
        P.fromArray(g.nor, i * 3).applyMatrix3(NM).normalize().toArray(nor, (o + i) * 3); P.fromArray(li, i * 3).applyMatrix3(NM).normalize().toArray(fora, (o + i) * 3);
        C.toArray(col, (o + i) * 3); br[(o + i) * 2] = q.l || 0; br[(o + i) * 2 + 1] = q.b ?? .25;
      }
      for (let i = 0; i < g.idx.length; i += 3) { idx[oi++] = g.idx[i] + o; idx[oi++] = g.idx[i + (inv ? 2 : 1)] + o; idx[oi++] = g.idx[i + (inv ? 1 : 2)] + o; }
      o += k;
    }
    const b = new T.BufferGeometry(); const A = (n, a, s) => b.setAttribute(n, new T.BufferAttribute(a, s));
    A("position", pos, 3); A("normal", nor, 3); A("fora", fora, 3); A("color", col, 3); A("brilho", br, 2); b.setIndex(new T.BufferAttribute(idx, 1)); return b;
  }
  function pronta(J) {
    const op = J.partes.filter(p => !p[2].v), vi = J.partes.filter(p => p[2].v), com = op.filter(p => !p[2].x), sem = op.filter(p => p[2].x);
    if (com.length) { const b = funde(com), m = new T.Mesh(b, mat); m.castShadow = m.receiveShadow = true; J.g.add(m, new T.Mesh(b, linha)); }
    if (sem.length) { const m = new T.Mesh(funde(sem), mat); m.receiveShadow = true; J.g.add(m); }
    if (vi.length) { const b = funde(vi), m = new T.Mesh(b, vidro); m.renderOrder = 2; J.g.add(m); }
    Object.values(J.filhos).forEach(pronta); return J;
  }
  const solta = g => g.traverse(o => o.geometry && o.geometry.dispose());
  return { T, bola, tubo, torno, caixa, placa, entorta, pedra, malha, junta, pronta, solta, traco, set det(v) { det = v; }, sin, cos, PI, TAU, max, min, abs };
})(typeof THREE !== "undefined" ? THREE : require("three"));
if (typeof module !== "undefined") module.exports = Motor;
