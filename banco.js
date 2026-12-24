// Banco: a única parte que conhece o Firebase. Para trocar de serviço, basta outro arquivo com as mesmas quatro funções.
// ops: registros numerados, um depois do outro; as regras não deixam mudar nem apagar um que já existe.
// ao: recados rápidos (quem está com o jogo aberto, a batalha em andamento). foto: retrato do jogo, para celular novo abrir rápido.
var Banco = (() => {
  const U = String((window.BANCO || {}).url || "").trim(), base = U.split("?")[0].replace(/\/+$/, ""), ns = U.split("?")[1], TS = { ".sv": "timestamp" };
  const chave = n => "a" + String(n).padStart(7, "0"), num = k => +k.slice(1);
  async function rede(met, cam, corpo, q = "") {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000), p = [ns, q].filter(Boolean).join("&");
    try {
      const r = await fetch(`${base}/familias/${cam}.json${p ? "?" + p : ""}`, { method: met, signal: c.signal, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
      if (r.status === 401 || r.status === 403) return { negado: 1 }; if (!r.ok) throw new Error("banco " + r.status); return { d: await r.json() };
    } finally { clearTimeout(t); }
  }
  let fonte = null, aberta = false, ouviu = 0, ao = {}; const vivo = () => aberta && Date.now() - ouviu < 70e3;                 // com a linha aberta, os recados chegam sozinhos; sem ela, são lidos a cada volta
  function ouve(cod, avisa) {
    para(); if (typeof EventSource === "undefined") return;
    try {
      const f = fonte = new EventSource(`${base}/familias/${cod}/ao.json${ns ? "?" + ns : ""}`);
      const chega = e => { try { const { path, data } = JSON.parse(e.data); aberta = true; ouviu = Date.now(); const p = path.split("/").filter(Boolean); if (!p.length) ao = e.type === "patch" ? { ...ao, ...data } : data || {}; else if (p.length === 1) ao[p[0]] = data; avisa(); } catch { } };
      f.addEventListener("put", chega); f.addEventListener("patch", chega); f.addEventListener("keep-alive", () => { ouviu = Date.now(); }); f.onerror = () => { aberta = false; }; f.addEventListener("cancel", () => { aberta = false; f.close(); });
    } catch { }
  }
  function para() { try { fonte?.close(); } catch { } fonte = null; aberta = false; }
  async function foto(cod) { const r = await rede("GET", cod + "/foto"); return r.negado ? { erro: "codigo" } : { ate: r.d?.ate || 0, foto: r.d?.j || null }; }
  async function guardaFoto(cod, ate, dados) { await rede("PUT", cod + "/foto", { ate, j: dados }); }
  async function sinc(cod, { desde, novos, recados, tudo }) {
    const r = []; let fim = desde, falta = novos, agora = 0, volta = 0;
    const le = async () => { for (;;) { const x = await rede("GET", cod + "/ops", undefined, `orderBy="$key"&startAt="${chave(fim + 1)}"&limitToFirst=400`); if (x.negado) return false; const k = Object.keys(x.d || {}).sort(); for (const q of k) { r.push([num(q), x.d[q].s, x.d[q].j]); fim = num(q); } if (k.length < 400) return true; } };
    if (tudo || falta.length || !vivo() || (ao.u || 0) > fim) if (!await le()) return { erro: "codigo" };
    while (falta.length) {                                 // só escreve no próximo número livre; se outro celular chegou antes, lê e tenta de novo
      const ja = new Set(r.map(x => { try { return JSON.parse(x[2]).i; } catch { return ""; } })); falta = falta.filter(o => !ja.has(o.i)); if (!falta.length) break;
      if (++volta > 12) throw new Error("fila cheia"); if (volta > 1) await new Promise(q => setTimeout(q, Math.random() * 200 * volta));
      const p = {}; falta.forEach((o, i) => { p["ops/" + chave(fim + 1 + i)] = { j: o.j, s: TS }; }); p["ao/u"] = fim + falta.length;
      await rede("PATCH", cod, p); if (!await le()) return { erro: "codigo" };
    }
    if (Object.keys(recados).length) { const p = {}; for (const k in recados) p[k] = k[0] === "p" ? TS : { j: recados[k], s: TS }; const x = await rede("PATCH", cod + "/ao", p); if (x.negado) return { erro: "codigo" }; for (const k in x.d) agora = Math.max(agora, +x.d[k] || x.d[k]?.s || 0); Object.assign(ao, x.d); }
    if (tudo || !vivo()) { const x = await rede("GET", cod + "/ao"); if (x.negado) return { erro: "codigo" }; ao = x.d || {}; }
    return { agora, r, q: ao, tudo };
  }
  return { ligado: /^https?:\/\//.test(base), foto, guardaFoto, sinc, ouve, para, vivo };
})();
