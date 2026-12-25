// Palco: um único quadro 3D que muda de lugar na página, e fotos dos personagens para o resto da tela.
var Palco = (() => {
  const T = Motor.T, V3 = T.Vector3, { sin, cos, PI, max, min, abs } = Math;
  const PET = [[-.86, 2.3], [.86, 2.1]];                    // o mascote fica na frente do dono, no caminho: ao lado, a placa e os heróis largos o escondiam
  const LUGAR = { bandeira: [2.75, 1.95, .7], fogueira: [0, 2.5, .7], barraca: [3.05, .55, .72], arvore: [-2.95, -.9, .8], portal: [-3.05, .75, .6], torre: [1.5, -2.65, .76], farol: [2.85, -1.45, .74], castelo: [-1.2, -2.6, .84], lago: [1.45, 2.85, .56], balao: [-4.1, -2.2, .62, .9], nave: [4.35, -3, .7, -.4], arco: [0, -4.3, 1.75, -.9],
    horta: [-3.95, 1.35, .62], cais: [3.05, 3.45, .62], casa: [-4.2, -2.0, .85], cascata: [4.0, -2.75, .85], pista: [4.75, 1.0, .66], moinho: [-2.75, -4.35, .95], vulcao: [2.3, -5.0, 1.0], estatua: [-3.6, 4.0, .62],
    fonte: [0, 2.55, .62], cogumelo: [-2.9, -.7, .86], jardim: [2.95, .55, .66], telesc: [2.5, -2.3, .92], cupula: [-3.6, 1.55, .72], trilho: [3.9, -1.6, .95], palacio: [-1.0, -3.6, 1.2], ovo: [2.6, 3.7, .66] };
  let r = null, cv = null, vista = null, raf = 0, ult = 0, calmo = false, morto = false, t0 = 0, quedas = 0, viu = 0;
  const luzes = (s, alc = 6) => {
    const h = new T.HemisphereLight("#e6f2ff", "#a884d8", 1.9), d = new T.DirectionalLight("#fff2da", 2.7); d.position.set(-4.2, 8, 6.4); d.castShadow = true; d.shadow.mapSize.set(1024, 1024);
    Object.assign(d.shadow.camera, { left: -alc, right: alc, top: alc, bottom: -alc, near: .5, far: 24 }); d.shadow.bias = -.0025; d.shadow.normalBias = .04; s.add(h, d); return { h, d };
  };
  const noite = (l, n) => { l.h.color.set(n ? "#9fb0ff" : "#e6f2ff"); l.h.groundColor.set(n ? "#5a3fa0" : "#a884d8"); l.h.intensity = n ? 1.5 : 1.9; l.d.color.set(n ? "#b9c4ff" : "#fff2da"); l.d.intensity = n ? 1.35 : 2.7; };
  const magia = l => { l.h.color.set("#f1e6ff"); l.h.groundColor.set("#b27dff"); l.h.intensity = 1.95; l.d.color.set("#ffeaf6"); l.d.intensity = 2.35; };
  const chave = o => JSON.stringify([o.hero, o.rar || 0, o.on || {}, o.cls || "", o.clsCor || "", o.chapeu !== false, o.pele, o.cab, o.corte]);
  function escreve(nome, w = 512, h = 128) {      // o nome escrito na tábua
    const c = Palco.papel ? Palco.papel(w, h) : document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); let f = 92;
    x.textAlign = "center"; x.textBaseline = "middle"; do { x.font = `900 ${f}px Rubik, "Arial Rounded MT Bold", Arial, sans-serif`; f -= 4; } while (x.measureText(nome).width > w * .86 && f > 20);
    x.lineJoin = "round"; x.lineWidth = 14; x.strokeStyle = "#5a3115"; x.strokeText(nome, w / 2, h / 2 + 4); x.fillStyle = "#fff7e4"; x.fillText(nome, w / 2, h / 2 + 4);
    const t = Palco.papel ? new T.DataTexture(new Uint8Array(x.getImageData(0, 0, w, h).data.buffer), w, h, T.RGBAFormat) : new T.CanvasTexture(c); t.flipY = !Palco.papel; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; t.minFilter = t.magFilter = T.LinearFilter;
    const m = new T.Mesh(new T.PlaneGeometry(1.5, .375), new T.MeshBasicMaterial({ map: t, transparent: true })); if (Palco.papel) m.scale.y = -1, m.material.side = T.DoubleSide; return m;
  }

  // ---------- cena da ilha ----------
  function Ilha() {
    const c = new T.Scene(), l = luzes(c, 7.4), cam = new T.PerspectiveCamera(26, 1, .5, 90), g = new T.Group(), I = { c, cam, g, her: [], pec: {}, k: {}, sobe: {}, fest: {} }; c.add(g);
    [[-6.6, 3.6, -8, 1], [7.2, 5.6, -10, 1.15], [-5.4, 8.6, -13, .8], [6.4, -3.4, -3, .9], [-7, -4.6, -4, .75]].forEach(([x, y, z, s], i) => { const n = Mundo.nuvem(s); n.g.position.set(x, y, z); n.g.userData = { x, v: .12 + i * .03, i }; (I.nuv ||= []).push(n.g); c.add(n.g); });
    [[-5.9, 6.4, -11, .8], [6.2, 8.6, -14, .7]].forEach(([x, y, z, s], i) => { const n = Mundo.ilhota(); n.g.position.set(x, y, z); n.g.scale.setScalar(s); (I.ilh ||= []).push(n.g); c.add(n.g); });
    I.poe = o => {
      Motor.det = (o.tam || 0) > 2 ? .5 : .62;
      if (I.k.tam !== (o.tam || 0) || I.k.m !== (o.mundo || 0)) { if (I.chao) { g.remove(I.chao.g); Motor.solta(I.chao.g); } I.chao = Mundo.ilha(o.tam || 0, o.mundo || 0); g.add(I.chao.g); I.k.tam = o.tam || 0; I.k.m = o.mundo || 0; }
      if (I.k.ceu !== (o.mundo ? 1 : o.vela ? 2 : 0)) { I.k.ceu = o.mundo ? 1 : o.vela ? 2 : 0; (I.ceu || []).forEach(q => { c.remove(q.g); Motor.solta(q.g); }); I.ceu = []; if (o.mundo) { const a = Mundo.planeta(), b = Mundo.astros(); a.g.position.set(4.3, 1.6, -14); a.g.scale.setScalar(.8); b.g.position.y = -6; c.add(a.g, b.g); I.ceu.push(a, b); } else if (o.vela) { const a = Mundo.longe(); a.g.position.set(4.6, .9, -13); a.g.scale.setScalar(.95); c.add(a.g); I.ceu.push(a); I.longe = a; } I.nuv.forEach(n => n.visible = !o.mundo); I.ilh.forEach((n, i) => n.visible = o.mundo ? i === 0 : !(o.vela && i === 1)); }
      const ke = o.astro === undefined || o.dorme && !o.mundo ? "" : String(o.astro); if (I.k.e !== ke) { if (I.est) { c.remove(I.est.g); Motor.solta(I.est.g); I.est = null; } I.k.e = ke; if (ke) { I.est = Mundo.estrelaDupla(+ke); c.add(I.est.g); } }
      const kd = o.fase + (o.roupa || []).join(); if (I.k.d !== kd) { if (I.dr) { g.remove(I.dr.g); Motor.solta(I.dr.g); } I.dr = Mundo.dragao(o.fase, { roupa: o.roupa || [] }); I.dr.g.position.set(0, 0, -.6); I.dr.g.scale.multiplyScalar(o.fase ? .98 : 1); g.add(I.dr.g); I.k.d = kd; }
      [o.a, o.b].forEach((h, i) => { const k = h ? chave(h) : o.vaga ? "vaga" : ""; if (I.k["h" + i] === k) return; if (I.her[i]) { g.remove(I.her[i].g0); Motor.solta(I.her[i].g0); } I.k["h" + i] = k; I.her[i] = null; if (!h) { if (o.vaga) { const v = new T.Group(), q = Mundo.vaga(i), x = escreve("?", 256, 256); x.scale.set(1.7, (Palco.papel ? -1 : 1) * 6.8, 1); x.position.set(0, 1.15, 0); v.add(q.g, x); v.position.set((i ? 1 : -1) * 1.55, 0, 1.2); I.her[i] = { g0: v, vaga: x }; g.add(v); } return; } const R = Herois.monta(h), G = new T.Group(); G.add(R.g); G.position.set((i ? 1 : -1) * (Herois.CORPO[h.hero].g > 1.25 ? 1.72 : 1.55), 0, Herois.CORPO[h.hero].g > 1.25 ? .95 : 1.2); G.rotation.y = i ? -.2 : .2; G.scale.setScalar(.86); if (h.on?.mascote) { R.pet = Mundo.mascote(h.on.mascote); const [x, z] = PET[i], q = G.position, e = .86, w = -G.rotation.y, dx = (x - q.x) / e, dz = (z - q.z) / e; R.pet.g.position.set(dx * Math.cos(w) + dz * sin(w), 0, dz * Math.cos(w) - dx * sin(w)); R.pet.g.rotation.y = w; R.pet.g.scale.setScalar(.86); G.add(R.pet.g); } if (h.on?.efeito) { R.ef = Mundo.efeito(h.on.efeito); G.add(R.ef.g); } R.g0 = G; I.her[i] = R; g.add(G); });
      for (const id in LUGAR) { const tem = o.built.includes(id), nv = o.niv?.[id] || 1; if (I.pec[id] && (I.pec[id].nv !== nv || I.pec[id].tam !== (o.tam || 0))) { g.remove(I.pec[id].g); Motor.solta(I.pec[id].g); delete I.pec[id]; } if (tem && !I.pec[id]) { const p = Mundo.peca(id, nv), fl = ["balao", "nave", "arco"].includes(id) ? Mundo.RAIO[o.tam || 0] / Mundo.RAIO[0] : 1; let [x, z, s, y = 0] = LUGAR[id]; x *= fl; z *= fl; s *= 1 + (nv - 1) * .07; p.nv = nv; p.tam = o.tam || 0; p.y = y; p.g.position.set(x, y, z); p.g.scale.setScalar(s); p.g.rotation.y = -x * .09; p.s = s; I.pec[id] = p; g.add(p.g); } if (!tem && I.pec[id]) { g.remove(I.pec[id].g); Motor.solta(I.pec[id].g); delete I.pec[id]; } }
      const ka = (o.amigos || []).join() + (o.tam || 0); if (I.k.am !== ka) { (I.ami || []).forEach(q => { g.remove(q.g0); Motor.solta(q.g0); }); I.k.am = ka; const R = Mundo.RAIO[o.tam || 0] * .87; I.ami = (o.amigos || []).map((id, i) => { Motor.det = .38; const q = Mundo.criatura(id), G = new T.Group(), a = [.2, -.2, .52, -.5, 1.55, -1.55][i]; G.add(q.g); G.scale.setScalar(.32); G.position.set(sin(a) * R, 0, cos(a) * R); G.rotation.y = -a * .4; q.g0 = G; g.add(G); return q; }); }
      if (o.novo && I.pec[o.novo]) I.sobe[o.novo] = I.t || 0;
      const kn = (o.nomes || []).join("|"); if (I.k.n !== kn) { if (I.pl) { g.remove(I.pl.g); Motor.solta(I.pl.g); I.pl = null; } I.k.n = kn; if (kn) { I.pl = Mundo.placaNomes(); I.pl.g.position.set(-2.72, 0, 2.62); I.pl.g.rotation.y = .22; I.pl.g.scale.setScalar(.74); o.nomes.slice(0, 2).forEach((n, i) => { const m = escreve(n); m.position.set(i ? -.08 : .08, i ? .86 : 1.4, .2); m.rotation.z = i ? -.04 : .04; I.pl.g.add(m); }); g.add(I.pl.g); } }
      Motor.det = 1; I.dorme = o.dorme; noite(l, o.dorme || o.mundo); if (o.mundo && !o.dorme) magia(l);
    };
    I.anda = t => {
      I.t = t; const e = I.ent ? min(1, (t - I.ent) / 1.6) : 1, q = 1 - Math.pow(1 - e, 3); g.position.y = sin(t * .8) * .09 - (1 - q) * 9; g.rotation.y = sin(t * .25) * .06 + (1 - q) * -1.2;
      Mundo.vive(I.dr, t, I.dorme, I.fest.d > t);
      I.her.forEach((h, i) => { if (!h) return; if (h.vaga) { h.vaga.position.y = 1.15 + sin(t * 2 + i) * .1; return; } const f = I.fest[i]; Herois.pose(h, f > t ? 2.4 - (f - t) : t + i * 1.7, f > t ? (I.jeito || "pulo") : "parado"); if (h.pet) Mundo.animaMascote(h.pet, t + i); if (h.ef) Mundo.animaEfeito(h.ef, t); if (I.ent && e < 1) h.g.position.y = (1 - q) * 5; });
      if (I.est) { I.est.filhos.gira.g.rotation.set(0, sin(t * .9) * .45, sin(t * .6) * .08); const k = I.ek || 1; I.est.g.scale.setScalar(k * (1 + sin(t * 2.1) * .04)); I.est.g.position.set(I.ex || 0, I.ey || 7, -9); }
      (I.ceu || []).forEach((q, i) => { if (i === 0) q.g.position.y += sin(t * .5) * .0015; });
      (I.ami || []).forEach((q, i) => Mundo.animaCriatura(q, t + i * 2));
      for (const id in I.pec) { const p = I.pec[id]; Mundo.animaPeca(p, t); if (I.sobe[id] !== undefined) { const u = min(1, (t - I.sobe[id]) / .8), b = u < .6 ? u / .6 : 1 + sin((u - .6) / .4 * PI) * .12; p.g.scale.set(p.s * (2 - b) * min(1, u * 3), p.s * b, p.s * (2 - b) * min(1, u * 3)); p.g.position.y = p.y + (1 - min(1, u / .6)) * 3; if (u === 1) { delete I.sobe[id]; p.g.scale.setScalar(p.s); p.g.position.y = p.y; } } }
      I.nuv.forEach(n => { n.position.x = n.userData.x + sin(t * .07 + n.userData.i) * 1.3; }); I.ilh.forEach((n, i) => { n.position.y += sin(t * .7 + i * 2) * .0025; });
    };
    I.traco = .5; I.ajusta = (w, h) => { const a = w / h, R = Mundo.RAIO[I.k.tam || 0] + .28; cam.aspect = a; const m = Math.tan(cam.fov * PI / 360), d = max(R / (m * a), 5.0 / m) + 1.2, el = .37; cam.position.set(0, sin(el) * d + .4, cos(el) * d); cam.lookAt(0, .45, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); { const D = new V3(-.5, .74, .5).unproject(cam).sub(cam.position), z = (-9 - cam.position.z) / D.z, alt = 2 * Math.tan(cam.fov * PI / 360) * Math.hypot(D.x * z, D.y * z, D.z * z); I.ex = D.x * z; I.ey = cam.position.y + D.y * z; I.ek = min(alt * .055, alt * a * .075); } };
    I.toca = (x, y) => { let q = -1, m = .24; [...I.her.map((h, i) => h && !h.vaga && [i, new V3().copy(h.g0.position).setY(1.1)]), ["d", new V3(0, 1.4, -.6)]].forEach(p => { if (!p) return; p[1].add(g.position).project(cam); const d = Math.hypot(p[1].x - x, (p[1].y - y) * cam.aspect ** -1 * .8); if (d < m) { m = d; q = p[0]; } }); return q; };
    return I;
  }
  // ---------- um personagem sozinho ----------
  const caixa = x => { x.updateMatrixWorld(true); return new T.Box3().setFromObject(x); };
  function Solo() {
    const c = new T.Scene(), l = luzes(c, 3.4), cam = new T.PerspectiveCamera(24, 1, .1, 60), S = { c, cam, k: "" }; let alt = 3;
    S.poe = o => {
      const k = o.tipo + (o.tipo === "heroi" || o.tipo === "cabeca" ? chave(o) : (o.id ?? o.fase) + "." + (o.n || "")) + !!o.dorme + (o.roupa || ""); if (k !== S.k) { if (S.x) { c.remove(S.x.g); Motor.solta(S.x.g); } S.x = o.tipo === "dragao" ? Mundo.dragao(o.fase, { roupa: o.roupa || [] }) : o.tipo === "peca" ? Mundo.peca(o.id, o.n) : o.tipo === "bicho" ? Mundo.criatura(o.id) : o.tipo === "mascote" ? Mundo.mascote(o.id) : Herois.monta(o); if (S.junto) { S.junto.forEach(q => { c.remove(q.g); Motor.solta(q.g); }); } S.junto = []; S.pet = S.ef = null; if (o.tipo === "heroi" && o.on?.mascote) { S.pet = Mundo.mascote(o.on.mascote); S.pet.g.position.set(1.2, 0, Herois.CORPO[o.hero].g > 1.25 ? 1.15 : .45); S.pet.g.scale.setScalar(.8); S.junto.push(S.pet); c.add(S.pet.g); } if (o.tipo === "heroi" && o.on?.efeito) { S.ef = Mundo.efeito(o.on.efeito); S.junto.push(S.ef); c.add(S.ef.g); } c.add(S.x.g); S.k = k; if (o.tipo === "heroi" || o.tipo === "cabeca") { S.x.g.rotation.y = -.12; S.cx = caixa(o.tipo === "cabeca" ? S.x.filhos.tronco.filhos.cabeca.g : S.x.g); } }
      S.o = o; S.modo = o.modo || "parado"; alt = o.tipo === "dragao" ? [2.3, 2.5, 2.7, 3.1, 3.5, 3.9][o.fase] : o.tipo === "peca" ? { castelo: 4.1, torre: 3.8, farol: 3.6, arvore: 3.5, bandeira: 2.5, fogueira: 1.5, barraca: 2.2, portal: 2.6, lago: 1.6, balao: 4.1, nave: 3.2, arco: 3, horta: 1.9, cais: 2.2, casa: 3.8, cascata: 2.7, pista: 2, moinho: 3.7, vulcao: 3.9, estatua: 3.2, fonte: 2.3, cogumelo: 3, jardim: 2.1, telesc: 3.1, cupula: 2.7, trilho: 3.5, palacio: 4.9, ovo: 2.9 }[o.id] : o.tipo === "bicho" ? ({ cometao: 3.5, apagao: 3.9 }[o.id] || 3.1) : o.tipo === "mascote" ? 1.6 : max(2.75, S.cx.max.y + .1); if (o.dorme) alt = 2.4;
    };
    S.traco = 1; S.anda = t => { const o = S.o, x = S.x; if (o.tipo === "dragao") { Mundo.vive(x, t, o.dorme, S.modo !== "parado"); x.g.rotation.y = -.12; } else if (o.tipo === "peca") { Mundo.animaPeca(x, t); x.g.rotation.y = -.3; } else if (o.tipo === "bicho") { Mundo.animaCriatura(x, t); x.g.rotation.y = -.15; } else if (o.tipo === "mascote") { Mundo.animaMascote(x, t); x.g.rotation.y = -.2; } else { Herois.pose(x, t, S.modo); if (S.pet) Mundo.animaMascote(S.pet, t); if (S.ef) Mundo.animaEfeito(S.ef, t); if (S.modo !== "giro") x.g.rotation.y += S.gira ?? -.12; } };
    S.ajusta = (w, h) => {
      const a = w / h, m = Math.tan(cam.fov * PI / 360), o = S.o; cam.aspect = a; if (o.tipo === "cabeca") { const b = S.x.b, y = .02 + .58 * (b.pl + b.th) + .74 * b.cab, d = max(.96 * b.cab, .8) / (m * min(1, a)); cam.position.set(0, y + .04, d); cam.lookAt(0, y, 0); }
      else { const larg = o.tipo === "dragao" ? [2.2, 2.3, 3, 3.7, 4.4, 5][o.fase] : o.tipo === "peca" ? { castelo: 3.6, barraca: 2.7, arvore: 3, portal: 2.6, torre: 2.3, farol: 2.3, bandeira: 2, fogueira: 1.8, lago: 3, balao: 2.3, nave: 2.4, arco: 5.6, horta: 3.1, cais: 4, casa: 3.2, cascata: 3.4, pista: 4.4, moinho: 3.2, vulcao: 4.8, estatua: 2.6, fonte: 2.8, cogumelo: 3.3, jardim: 3.1, telesc: 3, cupula: 3.4, trilho: 4.4, palacio: 3.8, ovo: 2.7 }[o.id] : o.tipo === "bicho" ? { morcegao: 5, garrao: 4.3, polvorao: 4.4, lumiposa: 4.2, cristalao: 3.9, ourelo: 4.1, eclipse: 5, cometao: 4.4, nebulao: 3.6, apagao: 4.8 }[o.id] || 3.6 : o.tipo === "mascote" ? 1.6 : max(o.on?.mascote ? 3.3 : o.on?.efeito ? 2.7 : 2.35, max(-S.cx.min.x, S.cx.max.x) * 2.06), H = S.modo === "parado" ? alt : alt * 1.22, d = max(H * .53 / m, larg * .53 / (m * a)) + .7; const px = o.tipo === "peca" && o.id === "bandeira" ? .5 : o.on?.mascote ? .45 : 0; cam.position.set(px, H * .5 + d * .1, d); cam.lookAt(px, H * .5 - .04, 0); } cam.updateProjectionMatrix();
    };
    return S;
  }
  // ---------- batalha: os dois de um lado, a criatura do outro ----------
  function Luta() {
    const c = new T.Scene(), l = luzes(c, 5), cam = new T.PerspectiveCamera(28, 1, .3, 60), L = { c, cam, k: {}, her: [], ev: [], traco: .8, fest: null };
    let chao = null;
    [[-5, 4.6, -9, .9], [5.4, 5.6, -11, 1], [0, 7.4, -14, .8]].forEach(([x, y, z, s], i) => { const n = Mundo.nuvem(s); n.g.position.set(x, y, z); (L.nuv ||= []).push(n.g); c.add(n.g); });
    const luz = (cor, r) => { const m = new T.Mesh(new T.SphereGeometry(r, 18, 14), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .95 })); m.visible = false; c.add(m); return m; };
    const tiro = luz("#ffe23a", .3), halo = luz("#fff7c0", .5); halo.material.opacity = .45; const esc = [0, 1].map(i => { const m = luz("#7fe3ff", 1.25); m.material.opacity = .32; m.position.set(i ? 1.75 : -1.75, 1.15, 1.7); return m; });
    // sombra do Necromante: a mesma criatura, só o vulto dela, com a beirada acesa
    const vulto = new T.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { a: { value: 1 } }, vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }", fragmentShader: "uniform float a; varying vec3 n; varying vec3 v; void main(){ float r = pow(1. - abs(dot(normalize(n), normalize(v))), 1.7); gl_FragColor = vec4(mix(vec3(.012, .11, .06), vec3(.62, 1., .2), r), a * (.86 + r * .14)); }" });
    const chama = id => { if (L.som) { c.remove(L.som.g0); Motor.solta(L.som.g0); L.som = null; } Motor.det = .6; const x = Mundo.criatura(id); Motor.det = 1; const G = new T.Group(), fora = []; x.g.traverse(o => { if (!o.isMesh) return; if (o.material.side === T.BackSide) fora.push(o); else { o.material = vulto; o.castShadow = o.receiveShadow = false; } }); fora.forEach(o => o.parent.remove(o)); G.add(x.g); G.visible = false; x.g0 = G; c.add(G); L.som = x; };
    const fogo = Array.from({ length: 9 }, (_, i) => luz(["#ff8a1c", "#ffd21f", "#ff4f3a"][i % 3], .26));
    L.poe = o => {
      Motor.det = .8; if (L.k.m !== (o.mundo || 0)) { if (chao) { c.remove(chao.g); Motor.solta(chao.g); } chao = Mundo.ilha(0, o.mundo || 0); chao.g.scale.set(1.15, 1, 1.15); c.add(chao.g); L.k.m = o.mundo || 0; L.nuv.forEach(n => n.visible = !o.mundo); noite(l, o.mundo); if (o.mundo) { magia(l); if (!L.ast) { L.ast = Mundo.astros(); L.pla = Mundo.planeta(); L.pla.g.position.set(3.9, 4.6, -12); L.pla.g.scale.setScalar(.7); c.add(L.ast.g, L.pla.g); } } if (L.ast) L.ast.g.visible = L.pla.g.visible = !!o.mundo; }
      if (L.k.b !== o.id) { if (L.bi) { c.remove(L.bi.g0); Motor.solta(L.bi.g0); } L.bi = Mundo.criatura(o.id); const G = new T.Group(); G.add(L.bi.g); G.scale.setScalar(1.28); G.position.set(0, 0, -1.5); L.bi.g0 = G; c.add(G); L.k.b = o.id; L.ev = []; L.fim = 0; }
      const kd = o.dr ? o.dr.fase + o.dr.roupa.join() : ""; if (L.k.d !== kd) { if (L.dr) { c.remove(L.dr.g); Motor.solta(L.dr.g); L.dr = null; } L.k.d = kd; if (o.dr) { L.dr = Mundo.dragao(o.dr.fase, { roupa: o.dr.roupa }); L.dr.g.scale.multiplyScalar(.5); L.dr.g.position.set(-2.05, 2.35, -.4); L.dr.g.rotation.y = .7; c.add(L.dr.g); } }
      [o.a, o.b].forEach((h, i) => { const k = chave(h); if (L.k["h" + i] === k) return; if (L.her[i]) { c.remove(L.her[i].g0); Motor.solta(L.her[i].g0); } const R = Herois.monta(h), G = new T.Group(); G.add(R.g); G.position.set(i ? 1.75 : -1.75, 0, 1.7); G.rotation.y = i ? -.42 : .42; G.scale.setScalar(.88); R.g0 = G; L.her[i] = R; L.k["h" + i] = k; c.add(G); });
      Motor.det = 1;
    };
    // o que acontece: golpe {q, cor, forte}, ataca {def:[a,b]}, cai, volta
    L.faz = e => { e.t = L.t || agora(); if (e.k === "sombra") chama(e.id); L.ev.push(e); if (e.k === "cai") L.fim = e.t; if (e.k === "volta") L.fim = 0; };
    L.anda = t => {
      L.t = t; L.ev = L.ev.filter(e => t - e.t < 2); let j = "parado", u = 0; tiro.visible = halo.visible = false; esc.forEach(m => m.visible = false); const mod = ["parado", "parado"], tm = [t, t + 1.7]; let treme = 0, sopra = 0; fogo.forEach(m => m.visible = false); if (L.som) L.som.g0.visible = false;
      for (const e of L.ev) {
        const s = t - e.t;
        if (e.k === "golpe") { (e.q === 2 ? [0, 1] : [e.q]).forEach(q => { if (s < .75) { mod[q] = "pulo"; tm[q] = s; } }); if (s > .22 && s < .55) { const v = (s - .22) / .33, x0 = e.q === 2 ? 0 : e.q ? 1.5 : -1.5; tiro.visible = halo.visible = true; tiro.material.color.set(e.cor || "#ffe23a"); const r = e.forte ? 1.7 : 1; tiro.scale.setScalar(r); halo.scale.setScalar(r * 1.2); tiro.position.set(x0 * (1 - v), 1.5 + sin(v * PI) * .5, 1.4 - v * 2.6); halo.position.copy(tiro.position); } if (s >= .55 && s < 1.25) { j = "dor"; u = (s - .55) / .7; treme = e.forte ? .07 * (1 - u) : 0; } }
        if (e.k === "golpe" && e.cura && s > .7 && s < 1.25) { const v = (s - .7) / .55, x1 = e.q ? 1.75 : -1.75; tiro.visible = halo.visible = true; tiro.material.color.set("#ff3d5e"); tiro.scale.setScalar(1.1 - v * .3); halo.scale.setScalar(1.3 - v * .4); tiro.position.set(x1 * v, 1.5 + sin(v * PI) * 1, -1.2 + v * 2.7); halo.position.copy(tiro.position); }
        if (e.k === "sombra" && L.som && s < 1.95) {      // sobe do chão entre os dois heróis, avança e some na criatura
          const x0 = e.q ? .3 : -.3, v = max(0, min(1, (s - .85) / .25)), f = v * v, G = L.som.g0, w = min(1, s / .5); if (s < .8) { mod[e.q] = "pulo"; tm[e.q] = s; }
          G.visible = true; G.position.set(x0 * (1 - f), (1 - w) * -1.4 + sin(f * PI) * .5, 1.5 - f * 2.4); G.rotation.y = PI + (e.q ? -.6 : .6) * (1 - f * .8); const k = (.72 + f * .5) * (.4 + w * .6); G.scale.set(k, k, k); vulto.uniforms.a.value = s < 1.15 ? w : max(0, 1 - (s - 1.15) / .5);
          Mundo.animaCriatura(L.som, t * 1.6, s < .6 ? "parado" : "ataca", s < .6 ? 0 : min(1, (s - .6) / .9)); if (s >= 1.1) { j = "dor"; u = min(1, (s - 1.1) / .75); treme = .08 * (1 - u); }
        }
        if (e.k === "sopro") { if (s < 1.1) sopra = 1; if (s > .25 && s < 1.05) fogo.forEach((m, i) => { const v = ((s - .25) * 2.1 + i / fogo.length) % 1; if ((s - .25) * 2.1 < v - .02) return; m.visible = true; m.position.set(-1.7 + v * 1.6, 3.0 + sin(v * 9 + i) * .1 - v * 1.5, .25 - v * .5); m.scale.setScalar(.45 + v * 1.25); m.material.opacity = .95 - v * .45; }); if (s >= .5 && s < 1.25) { j = "dor"; u = (s - .5) / .75; treme = .05 * (1 - u); } }
        if (e.k === "ataca" && s < 1) { j = "ataca"; u = s; [0, 1].forEach(q => { if (s > .3) { if (e.def[q]) { esc[q].visible = true; esc[q].scale.setScalar(1 + sin((s - .3) * 14) * .05); } else tm[q] = -1; } }); }
      }
      if (L.fim) { j = "cai"; u = min(1, (t - L.fim) / 1.5); }
      Mundo.animaCriatura(L.bi, t, j, u);
      L.her.forEach((h, i) => { Herois.pose(h, tm[i] < 0 ? t : tm[i], L.fim ? "pulo" : mod[i]); h.g0.position.x = (i ? 1.75 : -1.75) + (tm[i] < 0 ? sin(t * 40) * .08 : 0); h.g0.rotation.x = tm[i] < 0 ? -.16 : 0; });
      if (L.dr) { Mundo.vive(L.dr, t * 1.4, false, !!sopra || !!L.fim); L.dr.g.position.y = 2.35 + sin(t * 2.3) * .12; }
      cam.position.x = sin(t * 34) * treme; L.nuv.forEach((n, i) => n.position.y += sin(t * .6 + i * 2) * .002);
    };
    L.ajusta = (w, h) => { const a = w / h, m = Math.tan(cam.fov * PI / 360), d = max(3.15 / (m * a), 2.95 / m) + .6; cam.aspect = a; cam.position.set(0, 1.9 + d * .2, d); cam.lookAt(0, 1.05, 0); cam.updateProjectionMatrix(); };
    return L;
  }
  // ---------- viagem: o dragão leva os dois nas costas ----------
  function Voo() {
    const c = new T.Scene(), l = luzes(c, 5), cam = new T.PerspectiveCamera(32, 1, .3, 80), v = new T.Group(), F = { c, cam, k: "", traco: .8, her: [] }; c.add(v);
    F.nuv = Array.from({ length: 9 }, (_, i) => { const n = Mundo.nuvem(.7 + (i % 3) * .25); n.g.userData = { x: (i % 2 ? 1 : -1) * (2.6 + (i * 5 % 4)), y: -2.6 + (i * 7 % 9) * .75, f: i / 9 }; c.add(n.g); return n.g; });
    F.poe = o => {
      const k = JSON.stringify([o.fase, o.roupa, chave(o.a), chave(o.b), o.para]); if (k === F.k) return; F.k = k; F.t0 = null; while (v.children.length) { const q = v.children[0]; v.remove(q); Motor.solta(q); }
      Motor.det = .8; F.dr = Mundo.dragao(o.fase, { roupa: o.roupa || [] }); F.dr.g.scale.multiplyScalar(1.15); F.dr.g.position.set(0, -1.1, 0); v.add(F.dr.g);
      F.her = [o.a, o.b].map((h, i) => { const R = Herois.monta(h), G = new T.Group(); G.add(R.g); G.scale.setScalar(.56); G.position.set(i ? 1.3 : -1.3, .95, .15); G.rotation.y = i ? -.25 : .25; R.g0 = G; v.add(G); return R; });
      if (F.fim) { c.remove(F.fim.g); Motor.solta(F.fim.g); if (F.ast) { c.remove(F.ast.g); Motor.solta(F.ast.g); } } F.fim = o.para ? Mundo.longe() : Mundo.ilhota(); c.add(F.fim.g); F.ast = Mundo.astros(); c.add(F.ast.g); F.para = o.para; Motor.det = 1;
    };
    F.anda = t => {
      if (F.t0 === null) F.t0 = t; const s = t - F.t0, u = min(1, s / 6.5), e = min(1, s / 1.2), z = calmo ? 0 : max(0, (s - 5.3) / 1.2);
      v.position.set(sin(s * .9) * .5 - z * z * 3.5, (1 - e) * -5 + sin(s * 1.7) * .22 + 1.0 + z * z * 5, 0); v.rotation.set(-.16, sin(s * .7) * .25, -sin(s * .9) * .16); v.scale.setScalar(1 - z * .5);
      Mundo.vive(F.dr, t * 1.5, false, true); F.her.forEach((h, i) => { Herois.pose(h, t + i, s > 1.4 && s < 5 && Math.floor(s * .8 + i) % 2 ? "danca" : "parado"); h.g0.position.y = .95 + sin(t * 3 + i) * .05; });
      F.nuv.forEach(n => { const q = (n.userData.f + s * .34) % 1; n.position.set(n.userData.x * (1.7 - q), n.userData.y * (1.5 - q * .8) + 1, 5 - q * 24); n.visible = !calmo && (F.para ? u < .72 : u > .25); });
      F.fim.g.position.set(2.2, 3.4 - u * .6, -22 + u * 9); F.fim.g.scale.setScalar(.7 + u * .8); F.ast.g.visible = F.para ? u > .5 : u < .5; const nt = F.para ? u : 1 - u; l.h.color.setRGB(.9 - nt * .28, .95 - nt * .26, 1); l.h.intensity = 1.9 - nt * .25; l.d.intensity = 2.7 - nt * .9;
    };
    F.ajusta = (w, h) => { const a = w / h, m = Math.tan(cam.fov * PI / 360), d = max(2.9 / (m * a), 3.3 / m) + 1; cam.aspect = a; cam.position.set(0, 1.6, d); cam.lookAt(0, 1.4, 0); cam.updateProjectionMatrix(); };
    return F;
  }
  let IL = null, SO = null, SF = null, LU = null, VO = null; const vooDe = () => VO ||= Voo(); const lutaDe = () => LU ||= Luta(); const ilhaDe = () => IL ||= Ilha(), soloDe = () => SO ||= Solo(), fotoDe = () => SF ||= Solo();

  // ---------- quadro ----------
  function liga() {
    if (r || morto) return !!r;
    try {
      cv = document.createElement("canvas"); cv.className = "tela3d"; r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "low-power" });
      r.setPixelRatio(min(2, window.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
      cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (e.target === cv) morre("o celular fechou o 3D"); });
            return true;
    } catch (e) { morre(e); return false; }
  }
  // o iPhone fecha o 3D quando o app fica no fundo ou falta memória: joga fora o quadro e começa outro, em vez de ficar parado para sempre
  function morre(e) {
    Palco.erro = String(e?.stack || e || ""); morto = ++quedas > 6; cancelAnimationFrame(raf); const pai = cv?.parentElement; try { r?.dispose(); } catch { } cv?.remove(); pai?.classList.remove("vivo");
    r = cv = vista = null; IL = SO = SF = LU = VO = null; corte = nq = sq = 0; if (!morto) setTimeout(() => Palco.caiu?.(), 400 * quedas);
  }
  const agora = () => performance.now() / 1000 - t0;
  function tam() { const e = cv.parentElement; if (!e) return false; const w = e.clientWidth, h = e.clientHeight; if (!w || !h) return false; if (vista.w !== w || vista.h !== h) { r.setSize(w, h, false); vista.w = w; vista.h = h; vista.s.ajusta(w, h); } return true; }
  function quadro() { try { if (!cv.isConnected || !tam()) return; Motor.traco.value = vista.s.traco; vista.s.anda(agora()); r.render(vista.s.c, vista.s.cam); viu++; } catch (e) { morre(e); } }
  // aparelho lento: baixa a nitidez e depois desliga a sombra, para o movimento não travar
  let nq = 0, sq = 0, corte = 0;
  function mede(d) { if (corte > 1 || d > 400) return; sq += d; if (++nq < 50) return; const m = sq / nq; nq = sq = 0; if (m > 48) { corte++; if (corte === 1) { r.setPixelRatio(1); vista.w = 0; } else { r.shadowMap.enabled = false; [IL, SO, SF].forEach(s => s?.c.traverse(o => { if (o.isDirectionalLight) o.castShadow = false; })); } } }
  function volta(ms) { raf = requestAnimationFrame(volta); if (document.hidden || !vista || !cv.isConnected || ms - ult < 24) return; mede(ms - ult); ult = ms; quadro(); }
  function mostra(el, o) {
    if (!liga()) return false;
    try {
      const s = o.tipo === "ilha" ? ilhaDe() : o.tipo === "luta" ? lutaDe() : o.tipo === "voo" ? vooDe() : soloDe(); s.poe(o); if (o.entra && !calmo) s.ent = agora(); el.append(cv); el.classList.add("vivo"); vista = { s, o }; quadro();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(volta); return !!r;
    } catch (e) { morre(e); return false; }
  }
  const luta = e => { if (vista?.o.tipo === "luta") vista.s.faz(e); };
  const festa = (quem, jeito) => { if (!vista) return; const s = vista.s; if (s.fest) { s.jeito = jeito || "pulo"; s.fest[quem] = agora() + 2.4; } };
  function foto(o, w = 300, h = 340) {             // retrato parado, feito no mesmo quadro sem piscar
    if (!liga()) return "";
    try {
      const s = fotoDe(), pr = r.getPixelRatio(); s.poe(o); s.ajusta(w, h); s.anda(o.modo === "mortal" ? .2 : o.modo === "giro" ? .12 : .5); Motor.traco.value = 1; r.setPixelRatio(1); r.setSize(w, h, false); r.render(s.c, s.cam);
      const u = cv.toDataURL("image/png"); r.setPixelRatio(pr); if (vista) { vista.w = 0; quadro(); } return u;
    } catch (e) { morre(e); return ""; }
  }
  return { mostra, foto, festa, luta, Luta, Voo, liga, chave, Ilha, Solo, toca: (x, y) => vista?.s.toca ? vista.s.toca(x, y) : -1, vivo: () => !!vista && !morto, estado: () => ({ quadros: viu, quedas, morto }), calma: v => { calmo = v; }, acorda: () => { if (vista && cv?.isConnected) { cancelAnimationFrame(raf); ult = 0; raf = requestAnimationFrame(volta); } }, papel: null, caiu: null };
})();
if (typeof module !== "undefined") module.exports = Palco;
