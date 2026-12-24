// A aventura final: o Céu das Estrelas, as três criaturas que guardam o caminho e a Estrela da Dupla.
(M => {
  const { bola, tubo, torno, entorta, pedra, placa, malha, junta, pronta, sin, cos, PI, max, min, abs } = M, A = Mundo, W = "#ffffff";
  const { _olho: olho, _palpe: palpe, _dente: dente, _boca: boca } = A;
  const pontas = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i * PI / n, q = i % 2 ? r : R; return [sin(a) * q, cos(a) * q]; });
  Object.assign(A._BICHO, {
    // cometa de pedra e gelo, com a cauda acesa
    cometao(R) {
      const C = R.filho("corpo", [0, 1.25, 0]); C.add(entorta(bola(1.05, 1.0, .9, 2.5), (x, y, z) => [x + sin(y * 5) * .04, y + sin(x * 4) * .05, z]), "#5b7fd6", { b: 1.4 });
      [[-.62, .62, .62, .17], [.72, .5, .58, .15], [.08, .72, .72, .14], [-.78, -.4, .58, .16], [.7, -.5, .62, .13]].forEach(([x, y, z, r]) => C.add(bola(r, r, r * .4), "#3d5cad", { p: [x, y, z], x: 1 }));
      for (let i = 0; i < 7; i++) { const a = -1.15 + i * .38, h = 1.25 + (i % 3) * .5; C.add(tubo([[0, 0, 0], [sin(a) * h * .5, cos(a) * h * .5 + .1, -.35], [sin(a) * h + .35, cos(a) * h + .25, -.8]], [.34, .22, .015], 10, 9), i % 2 ? "#7af3ff" : "#ff9d3c", { p: [sin(a) * .65, cos(a) * .6, -.25], l: .75, x: 1 }); }
      for (const l of [-1, 1]) { olho(C, .37 * l, .16, .84, .3, "#ffcf2e", l); palpe(C, .37 * l, .16, .84, .3, "#3d5cad", l); } boca(C, -.36, .9, .42, .2); for (const x of [-.24, 0, .24]) dente(C, x, -.27, 1.0, .16);
    },
    // nuvem de estrelas com tentáculos de luz
    nebulao(R) {
      const C = R.filho("corpo", [0, 1.35, 0]); C.add(entorta(bola(1.15, .95, 1.0, 2.1), (x, y, z) => [x * (y < 0 ? 1.12 : 1), max(y, -.42), z]), "#a24be0", { b: 1.2 }).add(bola(1.18, .2, 1.02), "#ff7ad9", { p: [0, -.36, 0], l: .3 });
      [[-.55, .55, .62], [.6, .5, .6], [0, .82, .42], [-.2, .35, .95], [.85, .1, .5], [-.92, .05, .4]].forEach(([x, y, z], i) => C.add(placa(pontas(.13, .055), .05, .02), i % 2 ? "#8ff4ff" : "#ffe45c", { p: [x, y, z], r: [-y * .7, Math.atan2(x, z), 0], l: 1, x: 1 }));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + .3, x = sin(a) * .72, z = cos(a) * .55, T = C.filho("t" + i, [x, -.4, z]); T.add(tubo([[0, 0, 0], [.1 * sin(a), -.4, .06], [-.08 * sin(a), -.85, .02]], [.17, .12, .03], 10, 8), i % 2 ? "#c777ff" : "#ff7ad9", { l: .25, b: .5 }).add(bola(.1), "#8ff4ff", { p: [-.08 * sin(a), -.86, .02], l: 1 }); }
      for (const l of [-1, 1]) { olho(C, .38 * l, .06, .86, .28, "#43f0ff", l); palpe(C, .38 * l, .06, .86, .28, "#7a2fc0", l); } boca(C, -.24, 1.0, .3, .13);
    },
    // o grande apagador de luzes: escuro como a noite, com a estrela roubada brilhando na barriga
    apagao(R) {
      const C = R.filho("corpo", [0, .1, 0]); C.add(entorta(bola(1.35, 1.55, 1.05, 2.3), (x, y, z) => { const k = y < 0 ? 1 + -y * .14 : 1 - y * .16; return [x * k, max(y, -1.3), z * k]; }), "#241a52", { p: [0, 1.4, 0], b: 1.6 });
      C.par(tubo([[0, 0, 0], [.34, .3, 0], [.3, .85, .05], [.04, 1.15, .1]].map(p => p.map(v => v)), [.26, .22, .14, .015], 14, 10), "#ffcf3a", { p: [.72, 2.35, -.05], b: 1 });
      for (const l of [-1, 1]) { const B = C.filho(l < 0 ? "garraE" : "garraD", [1.2 * l, 1.55, .15]); B.add(tubo([[0, 0, 0], [.42 * l, -.25, .2], [.4 * l, -.72, .5]], [.36, .32, .36], 12, 11), "#34276e", { b: .8 }).add(bola(.42, .36, .42), "#241a52", { p: [.38 * l, -.82, .55], b: .8 }); for (let i = -1; i < 2; i++) B.add(tubo([[0, 0, 0], [0, -.1, .14], [0, -.26, .18]], [.1, .08, .01], 6, 7), "#ffe9b0", { p: [.38 * l + i * .22, -.95, .8], x: 1 }); C.add(bola(.5, .26, .6, 2.4), "#1a1240", { p: [.62 * l, .14, .25], b: .6 }); }
      C.add(bola(.74, .74, .25), "#140d33", { p: [0, 1.15, .92], x: 1 }); const P = C.filho("pulsa", [0, 1.15, 1.14]); P.add(placa(pontas(.5, .23), .14, .05), "#ffe45c", { l: .9, b: 1 });
      for (const l of [-1, 1]) { olho(C, .46 * l, 2.18, .82, .32, "#ff5ad0", l, .5); palpe(C, .46 * l, 2.18, .82, .32, "#34276e", l, .5); } boca(C, 1.86, .98, .5, .16); for (const x of [-.32, -.11, .11, .32]) dente(C, x, 1.92, 1.06, .15);
      for (let i = 0; i < 9; i++) C.add(bola(.045 + (i % 3) * .015), i % 2 ? "#8ff4ff" : W, { p: [(i * 37 % 9 - 4) * .24, 1.0 + (i * 23 % 9) * .19, -.2 + 1.02 * Math.sqrt(max(0, 1 - Math.pow((i * 37 % 9 - 4) * .19, 2))) - .12], l: 1, x: 1 });
    }
  });
  Object.assign(A._ALTO, { cometao: 1.25, nebulao: 1.35, apagao: .1 }); A._VOA.push("cometao", "nebulao"); A.BICHOS2 = ["cometao", "nebulao", "apagao"];
  // a Estrela da Dupla, acesa no céu da ilha, e as pequenas que vêm depois
  A.estrelaDupla = n => {
    const J = junta(), G = J.filho("gira", [0, 0, 0]); G.add(placa(pontas(1, .47), .3, .12), "#ffe04a", { l: .85, b: 1 }).add(placa(pontas(.62, .3), .42, .1), "#fff6c2", { l: 1 });
    for (let i = 0; i < min(12, n || 0); i++) { const a = -2.5 + i * .47, r = 1.75 + (i % 2) * .5; J.add(placa(pontas(.24, .1), .1, .03), i % 3 ? "#ffffff" : "#8ff4ff", { p: [cos(a) * r, sin(a) * r * .75, 0], l: 1, x: 1 }); }
    return pronta(J);
  };
})(typeof Motor !== "undefined" ? Motor : require("./motor3d.js"));
if (typeof module !== "undefined") module.exports = Mundo;
