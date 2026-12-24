// Casa: junta o que os quatro celulares fazem. Cada toque que muda o jogo vira um registro; o banco guarda todos em ordem,
// e cada celular refaz o mesmo jogo a partir deles. Sem internet, os registros esperam aqui e sobem depois; nada é escrito por cima.
var Casa = (() => {
  const CH = "missao-casa", clona = x => JSON.parse(JSON.stringify(x));
  const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join("");
  // cod: código da família; dono: 0 e 1 meninos, 2 e 3 adultos; n: último registro recebido; base: o jogo até ele; pend: o que falta subir
  const VER = 4;                                           // muda quando entra um registro novo ou muda uma conta do jogo
  let E = { cod: "", dono: null, n: 0, base: null, pend: [], foto: 0 }, L = null;
  try { E = { ...E, ...JSON.parse(localStorage.getItem(CH) || "{}") }; if (E.cod && E.base && E.ver !== VER) E.refaz = 1; } catch { }
  E.ver = VER; delete E.velho; let velha = null;             // depois de atualizar, refaz o jogo desde o primeiro registro, para os quatro celulares ficarem iguais; até conseguir, mostra o que tinha
  const guarda = () => { try { localStorage.setItem(CH, JSON.stringify(velha ? { ...E, ...velha } : E)); return true; } catch { return false; } };
  const M = { ligado: Banco.ligado, online: null, erro: "", cedo: true, desvio: 0, rapido: false, visto: 0, gente: {}, ultima: 0 };
  const feitos = {};                                       // resultado do que este celular já mostrou
  let rec = {}, tm = 0, indo = false, falhas = 0, denovo = false, ultP = 0;
  const agoraS = () => Date.now() + M.desvio;
  function recebe(rs) {                                    // aplica o que chegou por cima do jogo confirmado e, depois, o que ainda não subiu
    const prim = M.cedo && !E.n; L.poe(clona(E.base));
    for (const [n, s, j] of rs) {
      let o; try { o = JSON.parse(j); } catch { continue; }
      const meu = E.pend.some(p => p.i === o.i) || o.i in feitos, antes = feitos[o.i];
      const r = L.aplica({ ...o, t: Math.min(+o.t || s, s + 60e3) }, !meu && !(velha ? n <= velha.n : prim)); E.pend = E.pend.filter(p => p.i !== o.i); E.n = n;
      if (meu && antes && r === false) L.recusou?.(o); delete feitos[o.i];
    }
    E.base = clona(L.estado()); for (const o of E.pend) L.aplica(o, false);
  }
  async function volta1() {
    let mudou = false;
    do {
      const rv = rec; rec = {}; if (E.dono !== null && Date.now() - ultP > (M.rapido ? 5000 : 11000)) { rv["p" + E.dono] = 1; ultP = Date.now(); }
      let d; try { d = await Banco.sinc(E.cod, { desde: E.n, novos: E.pend.slice(0, 50).map(o => ({ i: o.i, j: JSON.stringify(o) })), recados: rv, tudo: M.cedo || Date.now() - ultT > 30000 }); if (d.erro) throw Object.assign(new Error(d.erro), { cod: d.erro === "codigo" }); } catch (e) { rec = { ...rv, ...rec }; ultP = 0; throw e; }
      if (M.cedo || d.r.length || d.tudo) ultT = Date.now(); if (d.agora) M.desvio = d.agora - Date.now(); if (d.r.length) { recebe(d.r); mudou = true; }
      for (const k in d.q) { if (k[0] === "p") { M.gente[+k[1]] = d.q[k]; continue; } if (k === "u" || !d.q[k]?.j) continue; const { s, j } = d.q[k]; if ((M.vis ||= {})[k] === s) continue; M.vis[k] = s; if (agoraS() - s < 60000) try { L.recado(k, JSON.parse(j), s); } catch { } }
    } while (E.pend.length && mudou && d_(E.pend.length) || Object.keys(rec).length);
    return mudou;
  }
  let ultT = 0, pAnt = 0; const d_ = n => { const x = n !== pAnt; pAnt = n; return x; };   // segue subindo enquanto a fila diminui
  async function vai() {
    clearTimeout(tm); if (!M.ligado || !E.cod || !L) return; if (indo) { denovo = true; return; } indo = true; denovo = false;
    let espera = Banco.vivo() ? 12000 : M.rapido ? 850 : 4000;
    try {
      if (!E.base || E.refaz) {                            // celular novo: começa pelo retrato guardado, se ele for desta versão
        const f = await Banco.foto(E.cod); if (f.erro) throw Object.assign(new Error(f.erro), { cod: 1 });
        let b = null; try { b = JSON.parse(f.foto); if (b?.fv !== VER) b = null; else delete b.fv; } catch { b = null; }
        if (E.refaz) velha = { base: E.base, n: E.n, foto: E.foto }; E.base = b || L.zero(); E.n = E.foto = b ? f.ate : 0; if (b && !velha) { L.poe(clona(E.base)); for (const o of E.pend) L.aplica(o, false); }
      }
      let mudou = await volta1(); if (velha) { velha = null; E.refaz = 0; L.poe(clona(E.base)); for (const o of E.pend) L.aplica(o, false); mudou = true; }
      const volta = M.online !== true; if (volta && M.online === false) Banco.ouve(E.cod, ja);   // a linha pode ter perdido recados
       M.online = true; M.erro = ""; falhas = 0; M.ultima = Date.now(); const prim = M.cedo; M.cedo = false; guarda();
      if (mudou || volta || prim) L.mudou(mudou); 
      if (E.n - E.foto > 150) { const n = E.n; await Banco.guardaFoto(E.cod, n, JSON.stringify({ ...E.base, fv: VER })); E.foto = n; guarda(); }
    } catch (e) {
      if (velha) { Object.assign(E, velha); velha = null; L.poe(clona(E.base)); for (const o of E.pend) L.aplica(o, false); }
      const antes = M.online; M.online = false; M.erro = e.cod ? "codigo" : "rede"; falhas++; espera = Math.min(60000, 3000 * 2 ** Math.min(falhas, 4)); if (antes !== false) L.mudou(false);
    }
    indo = false; if (denovo && M.online) espera = 0; if (!document.hidden) tm = setTimeout(vai, espera);
  }
  const ja = () => { clearTimeout(tm); tm = setTimeout(vai, 60); };
  addEventListener("online", () => { falhas = 0; if (M.ligado && E.cod && L) Banco.ouve(E.cod, ja); ja(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { guarda(); Banco.para(); } else { falhas = 0; if (M.ligado && E.cod && L) Banco.ouve(E.cod, ja); ja(); } });
  return {
    M, get dono() { return E.dono; }, get cod() { return E.cod; }, get pend() { return E.pend.length; },
    liga(l) { L = l; if (E.base) { L.poe(clona(E.base)); for (const o of E.pend) L.aplica(o, false); } if (M.ligado && E.cod) Banco.ouve(E.cod, ja); vai(); },
    op(o) { o = { i: novoId(), t: agoraS(), d: E.dono, ...o }; const r = L.aplica(o, true); if (r === false) return r; feitos[o.i] = 1; E.pend.push(clona(o)); guarda(); ja(); return r; },
    recado(k, v) { rec[k] = JSON.stringify(v); if (indo) denovo = true; else ja(); },
    async entra(cod) { cod = cod.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"); const f = await Banco.foto(cod); if (f.erro) return false; E = { cod, dono: null, n: 0, base: null, pend: E.base && !E.cod ? E.pend : [], foto: 0, ver: VER }; M.erro = ""; M.cedo = true; guarda(); Banco.ouve(E.cod, ja); await vai(); return true; },
    esquece() { Banco.para(); E.cod = ""; M.erro = ""; guarda(); }, deQuem(d) { E.dono = d; guarda(); ultP = 0; ja(); },
    aqui: d => agoraS() - (M.gente[d] || 0) < 26000, rapido(v) { if (M.rapido !== v) { M.rapido = v; if (v) ja(); } }, agora: agoraS, ja, vai
  };
})();
