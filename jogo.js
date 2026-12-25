{
const $ = s => document.querySelector(s), app = $("#app"), tela = $("#tela"), jan = $("#jan");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let C = null;                                            // o registro que está sendo aplicado: hora, autor e número dele
const agora = () => C ? C.t : Casa.agora();
const id = () => C ? C.i + "." + C.q++ : Math.random().toString(36).slice(2, 9);   // dentro de um registro, todos os celulares geram o mesmo número
const meuFuso = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ""; } })();
const fmt = {};
const relog = (t = agora()) => {                          // a hora do lugar onde os meninos estão, igual nos quatro celulares
  if (!S.fuso || S.fuso === meuFuso) return new Date(t);
  try { const f = fmt[S.fuso] ||= new Intl.DateTimeFormat("en-US", { timeZone: S.fuso, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }), p = {}; f.formatToParts(t).forEach(x => p[x.type] = +x.value); return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); } catch { return new Date(t); }
};
const hoje = () => { const d = relog(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const iso = (d = relog()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const soma = (dia, n) => { const [a, m, d] = dia.split("-").map(Number); return iso(new Date(a, m - 1, d + n, 12)); };
const agoraMin = () => { const d = relog(); return d.getHours() * 60 + d.getMinutes(); };
const LIM = n => 10 * (n * n - 1);                       // pontos somados para chegar ao nível n
const nivel = t => Math.floor(Math.sqrt(t / 10 + 1) + 1e-9);
const FASE = [0, 1, 4, 9, 16, 28];                       // dias de paz para cada fase do dragão
const fase = n => FASE.filter(x => n >= x).length - 1;
const RARN = ["Comum", "Raro", "Épico", "Lendário"];
const rar = p => { const n = nivel(p.xp); return n >= 7 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0; };
const DORME = 15 * 60e3;
const ui = Arte.ui, fig = Arte.fig;

const PADRAO = {
  fig: [["Escovar os dentes", "dentes", 5], ["Arrumar a cama", "cama", 5], ["Vestir a roupa sozinho", "roupa", 5], ["Comer uma fruta", "fruta", 5], ["Guardar os brinquedos", "brinquedo", 10], ["Levar o prato para a pia", "prato", 5]],
  txt: [["Arrumar a cama e as minhas coisas", "cama", 5], ["Ler por 20 minutos", "livro", 10], ["Tomar banho sem ninguém lembrar", "banho", 5], ["Fazer 15 minutos de exercício", "bola", 10], ["Ajudar em uma tarefa da casa", "vassoura", 10], ["Desafio: ensinar algo que eu sei ao parceiro", "estrela", 20]],
  duo: [["Escolher uma brincadeira que os dois gostem", "dado", 10], ["Montar algo juntos", "blocos", 15], ["Dizer uma coisa legal um para o outro", "coracao", 5]]
};
const jogador = () => ({ ok: false, nome: "", pin: "", hero: "", vis: {}, modo: "", moedas: 0, xp: 0, itens: [], on: {}, cls: "", clsCor: "", chapeu: true, clsEm: 0, hab: { dia: "", on: "" }, sombras: {}, colheu: "" });
// prêmios da vida real que custam moedas: exemplos, para a família trocar pelos dela
const REAIS = [["Escolher a música do carro", 40, "i"], ["Escolher a sobremesa", 60, "i"], ["Ficar acordado 20 minutos a mais", 80, "i"], ["Trocar uma tarefa de casa com um adulto", 100, "i"], ["Escolher o almoço de domingo", 130, "i"], ["Uma hora só com o pai ou a mãe", 160, "i"], ["Piquenique na sala", 100, "d"], ["Cabana de lençol para dormir", 160, "d"], ["Cinema em casa com pipoca", 220, "d"], ["Uma tarde no parque", 320, "d"]];
const VENDE = false;   // prêmio de verdade por moedas: escondido, a pedido da família. A lista continua gravada; com true, tudo volta
const reaisPadrao = () => REAIS.map(([t, p, q]) => ({ id: id(), t, p, q }));
const norma = s => { const n = { ...novo(), ...s }; n.jog = n.jog.map(j => ({ ...jogador(), ok: !!j.hero, ...j })); if (n.pai && !n.pai.vistoP) n.pai.vistoP = n.pai.visto ? [1, 1] : [0, 0]; n.reais ||= reaisPadrao(); n.adt = novo().adt.map((a, i) => ({ ...a, ...n.adt?.[i] })); n.rot = { ...novo().rot, ...n.rot }; n.premioD = { ...novo().premioD, ...n.premioD }; delete n.fim; delete n.ini; delete n.guardado; delete n.mins; if (n.pronto && !n.ultDia) n.ultDia = soma(iso(), agoraMin() >= n.rot.ate * 60 ? 0 : -1); return n; };   // jogo salvo antigo ganha o que é novo, sem perder nada
const novo = () => ({
  v: 1, pronto: false, pin: "", mudo: false, dragao: "", gemas: 0, total: 0, paz: 0, base: [], sono: null,
  cofre: 0, cofreDe: [0, 0], duo: [], reais: null, pedidos: [], nivCls: 3, diasCls: 7,
  mundo: 0, mundos: {}, abreMundo: 3, tam: 0, niv: {}, album: [], lutas: 2, luta: { dia: "", n: 0 }, vit: 0, pazUlt: "",
  fuso: "", props: [], rot: { de: 8, ate: 21, meta: 8, briga: 60 }, brigas: [], ultDia: "", fezPazes: "",
  adt: [{ n: "Pai" }, { n: "Mãe", pin: "" }], hist: [],     // S.pin é o do primeiro adulto; o segundo cria o dele dentro da área
  jog: [0, 1].map(jogador),
  missoes: [], feitas: [], baus: [], premios: { 2: "Escolher o filme da noite", 3: "Sobremesa especial", 4: "Escolher o passeio do fim de semana", 5: "Acampar na sala com colchão no chão", 6: "Noite de jogos em família", 7: "Escolher o jantar" }, entregues: {}, pai: null,
  corD: "", fin: 0,                                         // cor do dragão e provas vencidas da aventura final
  premioD: { 1: "Noite da pizza", 2: "Sessão de cinema com pipoca", 3: "Dia de aventura fora de casa", 4: "Festa do pijama com um amigo de cada um", 5: "Um dia inteiro planejado pelos dois" }   // os maiores prêmios da vida real: um por fase do dragão
});

// ---------- guardar: tudo passa por registros (casa.js); aqui, S é o jogo refeito a partir deles ----------
const CH = "missao-dupla";
let S = null; S = norma({});
const mudo = { v: false }; try { mudo.v = localStorage.getItem(CH + "-mudo") === "1"; } catch { }
const local = () => { }, salva = () => { if (!C) throw new Error("mudança fora de um registro"); };
const dono = () => Casa.dono, menino = () => Casa.dono === 0 || Casa.dono === 1, adulto = () => Casa.dono >= 2;
const toca = n => { if (C?.novo) som(n); }, avisa = t => { if (C?.novo && C.d === Casa.dono) setTimeout(() => aviso(t), 0); };
const festeja = f => { if (C?.novo) festas.push(f); };
const op = (k, ...x) => { while (x.length && x[x.length - 1] === undefined) x.pop(); return Casa.op({ k, x, a: V.ad }); };
function aplica(o, novo) {
  C = { t: o.t, i: o.i, q: 0, a: o.a || 0, d: o.d, novo }; let r;
  try { const f = OPS[o.k]; if (!f) { Casa.M.velho = true; r = false; } else r = f(...(o.x || [])); if (r !== false && S.pronto) { cartas(); [0, 1].forEach(p => { const j = S.jog[p]; if (j.ok && podeClasse(p) && !j.cls && !j.avisoCls) { j.avisoCls = 1; festeja({ k: "classe", p }); } }); } } catch (e) { r = false; }
  C = null; return r;
}

// ---------- som e voz ----------
let ac = null, voz = null;
const SONS = { toque: [[520, .05]], moeda: [[880, .07], [1320, .12]], bau: [[392, .08], [523, .08], [659, .08], [784, .2]], festa: [[523, .1], [659, .1], [784, .1], [1047, .16], [784, .08], [1047, .3]], sono: [[330, .2], [262, .35]], erro: [[220, .12]] };
function som(n) {
  if (mudo.v) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    let t = ac.currentTime;
    for (const [f, d] of SONS[n]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = n === "sono" ? "sine" : "square"; o.frequency.value = f;
      g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .8;
    }
  } catch { }
}
function navegador(t) {
  try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; u.rate = .95; s.speak(u); } catch { }
}
function fala(t, pediu) {
  if (mudo.v && !pediu) return;
  if (voz) voz.speak(t, { language: "pt-BR", rate: .95 }).catch(e => { if (!["replaced", "viewer_stopped"].includes(e?.code)) navegador(t); });
  else navegador(t);
}

// ---------- regras ----------
const V = { t: "capa", passo: 0, p: 0, aba: "agora", pin: "", pin1: "", j: null, novo: "", sg: null, ad: 0, quem: 0, np: null, hist: 0, web: 0, conv: null };  // só da tela; ad é o adulto que entrou
try { V.web = +localStorage.getItem(CH + "-web") || 0; } catch { }
const festas = [];
// os dois nomes sempre com o mesmo peso; quem vem primeiro muda a cada dia
const ordem = () => relog().getDate() % 2 ? [0, 1] : [1, 0];
const nomes = () => ordem().map(p => S.jog[p].nome.trim()).filter(Boolean);
const eles = () => nomes().join(" e ");
const poe = t => String(t || "").replace(/\{nomes\}/g, eles()).trim();
const mundoDiz = () => poe(S.pai.mundo) || "Este mundo foi feito com carinho para vocês.";
const MARCOS = [["n3", "Dupla no nível 3", () => nivel(S.total) >= 3], ["p10", "10 dias de paz", () => S.paz >= 10], ["n5", "Dupla no nível 5", () => nivel(S.total) >= 5], ["d4", "Dragão Guardião", () => fase(S.paz) >= 4], ["n8", "Dupla no nível 8", () => nivel(S.total) >= 8]];
const paiNovo = () => ({ de: "", mundo: "", carta: "", marcos: {}, ok: false, visto: false, vistoP: [0, 0], vistos: {} });
function cartas() {                                       // cartas do pai chegam uma vez, com um baú de presente
  const c = S.pai; if (!c?.ok || !c.visto) return;
  for (const [k, , f] of MARCOS) if (c.marcos[k]?.trim() && !c.vistos[k] && f()) { c.vistos[k] = 1; S.baus.push({ id: id(), q: "d", g: 10, c: 0, t: `Presente de ${c.de || "quem fez a ilha"}` }); festeja({ k: "carta", m: k }); }
}
const pronta = p => S.jog[p].ok, prontos = () => pronta(0) && pronta(1);   // cada menino escolhe o próprio herói; até lá, o lugar dele fica esperando
const cab = p => pronta(p) ? Arte.cabeca(S.jog[p].hero, "", cara(p)) : `<span class="qm">?</span>`;
const nomeD = () => S.dragao || "Dragão", oD = () => S.dragao.trim() || "o dragão";
const doDia = q => S.missoes.filter(m => m.q === q && m.t.trim());
const daMissao = m => S.feitas.find(f => f.m === m.id && f.dia === hoje());
const classe = p => Arte.CLASSES.find(c => c.id === S.jog[p].cls);
const podeClasse = p => nivel(S.jog[p].xp) >= S.nivCls;
const faltaTroca = p => { const j = S.jog[p]; return j.cls ? Math.max(0, Math.ceil((j.clsEm + S.diasCls * 864e5 - agora()) / 864e5)) : 0; };
const usou = (p, c) => { const h = S.jog[p].hab; if (S.jog[p].cls !== c || h.on !== c) return false; h.on = ""; return true; };   // gasta a habilidade ligada
const espera = () => S.feitas.filter(f => f.st === "espera");
const bausDe = q => S.baus.filter(b => b.q === q);
const premiosLivres = () => { const n = nivel(S.total); return Object.keys(S.premios).map(Number).filter(k => k <= n && !S.entregues[k]).sort((a, b) => a - b); };
// ---------- os dois adultos: mesmos poderes, um PIN para cada, e o jogo anota quem decidiu ----------
const nomeA = a => S.adt[a].n.trim() || ["Pai", "Mãe"][a];
const pinDe = a => a ? S.adt[1].pin : S.pin;
const hr = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const anota = (k, x = {}) => { S.hist = [...S.hist, { em: agora(), a: C?.a ?? V.ad, k, ...x }].slice(-60); };
const quandoH = t => { const d = relog(t), q = iso(d); return `${q === iso() ? "Hoje" : q === soma(iso(), -1) ? "Ontem" : q.slice(8) + "/" + q.slice(5, 7)} às ${hr(d.getHours() * 60 + d.getMinutes())}`; };
const JUNTO = 60;                                         // minutos entre registros de adultos diferentes para perguntar se é a mesma briga
const parecidaDe = (min, ad) => {                                // só pergunta quando a briga mais próxima foi registrada pelo outro adulto
  const l = S.brigas.filter(b => b.dia === iso() && !b.dup && Math.abs(b.min - min) <= JUNTO).sort((x, y) => Math.abs(x.min - min) - Math.abs(y.min - min) || ((y.a || 0) === ad) - ((x.a || 0) === ad));
  return l[0] && (l[0].a || 0) !== ad ? l[0] : null;
}, parecida = min => parecidaDe(min, V.ad);
const ultimo = f => { for (let i = S.hist.length - 1; i >= 0; i--) if (f(S.hist[i])) return S.hist[i]; };
const recusaM = f => { const h = ultimo(h => ["ok", "nao"].includes(h.k) && h.m === f.m && iso(relog(h.em)) === iso()); return h?.k === "nao" ? h : null; };   // missão: vale no dia
const recusaP = x => { const h = ultimo(h => ["pdeu", "pnao"].includes(h.k) && h.t === x.t && h.q === x.q && agora() - h.em < 48 * 36e5); return h?.k === "pnao" ? h : null; };   // prêmio: vale dois dias
const HIST = {
  briga: h => `registrou a briga das ${hr(h.min)}${h.tarde ? ", que chegou depois do fim do dia e não mudou nada" : ""}`, mesma: h => `disse que a briga das ${hr(h.min)} era a mesma`, duas: h => `disse que a briga das ${hr(h.min)} era outra`, desfez: h => `desfez a briga das ${hr(h.min)}${h.de !== h.a ? `, que ${esc(nomeA(h.de))} registrou` : ""}`,
  ok: h => `aprovou ${esc(h.t)} (${quem(h.q)})`, nao: h => `disse ainda não para ${esc(h.t)} (${quem(h.q)})`,
  deu: h => `entregou ${esc(h.t)} (Dupla)`, pdeu: h => `entregou ${esc(h.t)} (${quem(h.q)})`, pnao: h => `recusou ${esc(h.t)} e devolveu as moedas (${quem(h.q)})`,
  dev: h => `devolveu ${h.n} moedas do cofre (${quem(h.q)})`, gesto: () => "mandou um baú por um gesto legal", pin: h => h.de === h.a ? "criou o próprio PIN" : `abriu a criação do PIN de ${esc(nomeA(h.de))}`
};
const historico = () => { const l = [...S.hist].reverse(), v = V.hist ? l : l.slice(0, 5); return `<div class="cx"><h3>Quem decidiu</h3>${v.length ? v.map(h => `<div class="dec"><b>${esc(nomeA(h.a))}</b> ${HIST[h.k](h)}<small>${quandoH(h.em)}</small></div>`).join("") : "<p>Brigas, missões e prêmios aparecem aqui, com o nome de quem registrou.</p>"}${l.length > 5 ? B("hist", V.hist ? "Mostrar menos" : `Ver as ${l.length} últimas`, "b p") : ""}</div>`; };
function gemas(n) {
  const a = nivel(S.total); S.gemas += n; S.total += n;
  for (let k = a + 1; k <= nivel(S.total); k++) festeja({ k: "nivel", n: k });
}
function xp(p, n) {
  const j = S.jog[p], a = nivel(j.xp), ra = rar(j); j.xp += n; const b = nivel(j.xp);
  if (b > a) festeja({ k: "heroi", p, n: b, r: rar(j) > ra });
}
// ---------- a paz do dia: conta sozinha, pelas horas guardadas, com o jogo aberto ou não ----------
// uma briga desconta um tempo a partir da hora dela; com as pazes feitas, metade volta; brigas juntas não descontam duas vezes
// deste dia em diante a contagem vai até as 23h e a meta é de 12 horas (até 3 brigas de 1 hora); os dias de antes ficam como eram, e o que o adulto escolher depois em Ajustes manda
const REGRA = { dia: "2026-12-25", ate: 23, meta: 12 };
const rot = (d = iso()) => { const r = S.rot; return d < REGRA.dia ? r : { ...r, ate: r.escA ? r.ate : Math.max(r.ate, REGRA.ate), meta: r.esc ? r.meta : Math.max(r.meta, REGRA.meta) }; };
const tira = b => S.rot.briga * (b.esc ? .5 : 1) * (b.pazes ? .5 : 1);
function trechos(dia) {
  const a0 = rot(dia).de * 60, z = rot(dia).ate * 60, r = [];     // briga perto do fim do dia desconta o tempo inteiro, para trás
  const l = S.brigas.filter(b => b.dia === dia && !b.dup).map(b => { const a = Math.max(a0, Math.min(b.min, z - tira(b))); return [a, Math.min(z, a + tira(b))]; }).sort((x, y) => x[0] - y[0]);
  for (const [a, b] of l) { const u = r[r.length - 1]; if (u && a <= u[1]) u[1] = Math.max(u[1], b); else r.push([a, b]); }
  return r;
}
function pazDe(dia, ateMin = rot(dia).ate * 60) {             // minutos de paz do dia, até a hora pedida
  const de = rot(dia).de * 60, fim = Math.max(de, Math.min(rot(dia).ate * 60, ateMin));
  return Math.max(0, fim - de - trechos(dia).reduce((s, [a, b]) => s + Math.max(0, Math.min(b, fim) - Math.min(a, fim)), 0));
}
const metaMin = d => { const r = rot(d); return Math.min(r.meta, r.ate - r.de) * 60; };
const hm = m => { m = Math.floor(m); const h = Math.floor(m / 60), r = m % 60; return !h ? `${r} min` : r ? `${h}h${String(r).padStart(2, "0")}` : `${h} hora${h > 1 ? "s" : ""}`; };
const quando = dia => dia === iso() ? "Hoje" : dia === soma(iso(), -1) ? "Ontem" : "No dia " + dia.slice(8) + "/" + dia.slice(5, 7);
const VOLTA = 2;                                          // dias passados que ainda contam quando ninguém abre o jogo
const fechaveis = () => { const h = iso(), ult = agoraMin() >= rot().ate * 60 ? h : soma(h, -1); return S.pronto && S.ultDia && (S.ultDia < ult || S.ultDia > soma(h, 1)); };
function fechaDias() {                                    // fecha cada dia uma vez só; o que já foi fechado nunca conta de novo
  if (!S.pronto) return false; const h = iso(), ult = agoraMin() >= rot().ate * 60 ? h : soma(h, -1);
  if (S.ultDia > soma(h, 1)) S.ultDia = h;                // relógio que tinha sido adiantado
  if (S.ultDia >= ult) return false;
  let d = soma(S.ultDia, 1); if (d < soma(ult, 1 - VOLTA)) d = soma(ult, 1 - VOLTA);
  for (; d <= ult; d = soma(d, 1)) { const m = pazDe(d); if (m >= metaMin(d)) diaBom(d, m); }
  S.ultDia = ult; S.brigas = S.brigas.filter(b => b.dia > ult || b.dia === h); S.props = [];
}
const ESTRELA = 7, doPaz = () => fase(S.paz) >= 4 ? 25 : 15;     // com o Guardião, o dia de paz vale mais; depois do Lendário, uma estrela a cada 7 dias
function diaBom(dia, m) {
  const a = fase(S.paz), mais = []; S.paz++; S.pazUlt = dia; let g = doPaz();
  S.jog.forEach(j => j.moedas += 10);
  [0, 1].forEach(p => { if (usou(p, "ninja")) { g += 5; mais.push(`Passo silencioso de ${S.jog[p].nome}: 5 cristais a mais.`); } if (usou(p, "guardiao")) { S.jog[p].moedas += 5; mais.push(`Escudo de ${S.jog[p].nome}: 5 moedas.`); } });
  festeja({ k: "paz", g, mais, dia, m });
  const f = fase(S.paz); if (f > a) { S.baus.push({ id: id(), q: "d", g: f * 10, c: 0, t: `Presente do dragão ${Arte.FASES[f]}` }); festeja({ k: "dragao", f }); }
  if (S.paz > FASE[5] && !((S.paz - FASE[5]) % ESTRELA)) { S.baus.push({ id: id(), q: "d", g: 40, c: 0, t: "Presente da estrela nova" }); festeja({ k: "estrela" }); }
  gemas(g);
}
function briga(min, a, dup) {
  const p = [0, 1].find(q => S.jog[q].cls === "guardiao" && S.jog[q].hab.on === "guardiao");
  S.brigas.push({ id: id(), dia: iso(), min, a, dup: dup || undefined, esc: p !== undefined, pazes: false });
  if (p !== undefined) usou(p, "guardiao");
  if (agoraMin() - min < 15) { S.sono = agora() + DORME; toca("sono"); }
}
const dorme0 = () => S.sono > agora();
const semPazes = () => S.brigas.filter(b => b.dia === iso() && !b.pazes && !b.dup);
const fechado = () => S.ultDia >= iso();
function barraDia() {                                    // uma casinha por hora: verde é paz que já passou
  const { de, ate } = rot(), n = agoraMin(), t = trechos(iso()), dia = iso();
  return `<div class="dia" role="img" aria-label="${hm(pazDe(dia, n))} de paz hoje">${Array.from({ length: ate - de }, (_, i) => { const a = (de + i) * 60, f = Math.max(0, Math.min(60, n - a)) / 60, q = t.reduce((s, [x, y]) => s + Math.max(0, Math.min(y, a + 60, n) - Math.max(x, a)), 0) / 60; return `<i><b style="width:${Math.max(0, f - q) * 100}%"></b></i>`; }).join("")}</div><div class="dh"><span>${de}h</span><span>${ate}h</span></div>`;
}
function faz(m) {
  if (daMissao(m)) return;
  S.feitas = S.feitas.filter(f => f.st === "espera" || f.dia === hoje());
  S.feitas.push({ id: id(), m: m.id, q: m.q, t: m.t, ic: m.ic, c: m.c, dia: hoje(), st: "espera" });
  const chave = m.id + hoje();                            // o bônus na hora vale uma vez por missão no dia
  S.bonus = (S.bonus || []).filter(b => b.endsWith(hoje()));
  if (!S.bonus.includes(chave)) { S.bonus.push(chave); (m.q === "d" ? S.jog : [S.jog[m.q]]).forEach(j => j.moedas += 2); }
  if (m.q !== "d" && usou(m.q, "espadachim")) { S.jog[m.q].moedas += 5; avisa("Golpe de coragem! 5 moedas a mais."); }
  if (m.q === "d") [0, 1].forEach(p => { if (usou(p, "arqueiro")) S.feitas[S.feitas.length - 1].x = (S.feitas[S.feitas.length - 1].x || 0) + 5; });
}
function aprova(f) {
  if (f.st !== "espera") return;
  f.st = "ok";
  S.baus.push(f.q === "d" ? { id: id(), q: "d", g: f.c + (f.x || 0), c: 5, t: f.t, x5: f.x || 0 } : { id: id(), q: f.q, c: Math.max(1, f.c - 2), x: f.c, g: 2, t: f.t });
}
function abre(b) {
  S.baus = S.baus.filter(o => o !== b);
  const n = [];
  if (b.x5) n.push(`Flecha certeira: ${b.x5} cristais a mais.`);
  if (b.q !== "d") { if (usou(b.q, "mago")) { S.jog[b.q].moedas += 5; n.push("Magia da sorte: 5 moedas a mais."); } if (usou(1 - b.q, "inventor")) { S.jog.forEach(j => j.moedas += 3); n.push(`Presente de ${S.jog[1 - b.q].nome}: 3 moedas para cada um.`); } }
  b.n = n;
  if (b.q === "d") S.jog.forEach(j => j.moedas += b.c || 0); else { S.jog[b.q].moedas += b.c; xp(b.q, b.x); }
  gemas(b.g);
}

const naoDeu = () => { som("erro"); aviso("Não deu: isso mudou em outro celular."); pinta(); };

// ---------- pedaços de tela ----------
const B = (a, txt, cls = "", x = "") => `<button class="btn ${cls}" data-a="${a}" ${x}>${txt}</button>`;
const sq = (a, ic, nome, x = "") => `<button class="sq" data-a="${a}" aria-label="${nome}">${ui(ic)}${x}</button>`;
const nAd = () => espera().length + S.pedidos.filter(x => x.st === "espera").length;
const topo = meio => `<header>${meio}${sq("mudo", mudo.v ? "mudo" : "som", mudo.v ? "Ligar o som" : "Desligar o som")}${sq("t:pin", "adulto", "Área do adulto", nAd() ? `<span class="dot">${nAd()}</span>` : "")}</header>`;
const barraN = (t, cor, cls = "xp") => { const n = nivel(t), p = (t - LIM(n)) / (LIM(n + 1) - LIM(n)) * 100; return `<div class="${cls}"><i style="width:${Math.max(3, p)}%;${cor ? "background:" + cor : ""}"></i></div>`; };
const nav = () => `<nav>${[["ilha", ui("ilha"), "Ilha", bausDe("d").length], ["h0", cab(0), esc(S.jog[0].nome), bausDe(0).length], ["h1", cab(1), esc(S.jog[1].nome), bausDe(1).length], ["base", ui("martelo"), "Da dupla", 0], ["premios", ui("trofeu"), "Prêmios", premiosLivres().length + livresD().length]]
  .map(([t, i, n, d]) => `<button data-a="t:${t}" class="${V.t === t || (["loja", "avatar"].includes(V.t) && t === "h" + V.q) || (V.t === "seg" && t === "h" + V.sg?.p) ? "on" : ""}" ${V.t === t ? 'aria-current="page"' : ""}>${i}<span>${n}</span>${d ? `<span class="dot">${d}</span>` : ""}</button>`).join("")}</nav>`;
const plaquinhas = () => `<div class="plq">${nomes().map(n => `<b>${esc(n)}</b>`).join("")}</div>`;
const cara = p => S.jog[p].vis?.[S.jog[p].hero] || {};           // pele, cabelo e corte, guardados por herói
const naIlha = () => ({ a: pronta(0) ? heroiDe(0) : null, b: pronta(1) ? heroiDe(1) : null, vaga: 1 });
const heroiDe = p => ({ hero: S.jog[p].hero, ...cara(p), rar: rar(S.jog[p]), on: S.jog[p].on, cls: S.jog[p].cls || undefined, clsCor: S.jog[p].clsCor || undefined, chapeu: S.jog[p].chapeu });
const jeito = p => S.jog[p].on.festa || "pulo";
// onde os dois estão agora: a ilha guarda tudo em S; o outro mundo tem o seu próprio lugar
const terra = () => S.mundo ? S.mundos[S.mundo] : S, areas = () => Arte.MUNDOS[S.mundo].areas, daqui = l => l.filter(x => (x.w || 0) === S.mundo);
const podeVoar = () => fase(S.paz) >= S.abreMundo, faltaVoo = () => Math.max(0, FASE[S.abreMundo] - S.paz);
const custoMelhora = b => Math.round(b.p * ((terra().niv[b.id] || 1) === 1 ? .5 : 1) / 5) * 5;
const construido = () => S.mundo ? terra().base : [...S.base, ...S.duo.filter(d => !d.startsWith("dr_"))], roupaD = () => [...S.duo.filter(d => d.startsWith("dr_")), ...(S.corD ? ["cr_" + S.corD] : [])];
const proximaFase = () => { const f = fase(S.paz), n = FASE[f + 1] - S.paz; return !S.paz ? `Um dia de paz e o ovo choca` : f === 5 ? S.fin < 3 ? "A aventura final está aberta!" : (k => k === 1 ? "Falta 1 dia de paz para uma estrela nova" : `Faltam ${k} dias de paz para uma estrela nova`)(ESTRELA - (S.paz - FASE[5]) % ESTRELA) : n === 1 ? `Falta 1 dia de paz para ${esc(oD())} crescer` : `Faltam ${n} dias de paz para ${esc(oD())} crescer`; };
// ---------- o caminho do dragão: o que cada fase libera ----------
const voaEm = () => S.abreMundo, falta = n => n === 1 ? "Falta 1 dia de paz" : `Faltam ${n} dias de paz`;
const preD = f => String(S.premioD[f] || "").trim(), ganhouD = f => f < 5 ? fase(S.paz) >= f : S.fin > 2;   // o do Lendário vem com a aventura final
const livresD = () => [5, 4, 3, 2, 1].filter(f => preD(f) && ganhouD(f) && !S.entregues["D" + f]);
const LIBERA = f => {                                      // título, explicação e o que dá para fazer com o que já abriu
  const l = [[], [["Escolher a cor dele", "Vocês pintam o dragão juntos, quantas vezes quiserem.", "cores", "Pintar"]],
    [["Sopro de fogo", "Ele entra nas batalhas e começa com um sopro de fogo."]], [],
    [["Tesouro do Guardião", `Cada dia de paz passa a dar 25 cristais, em vez de 15.${S.pai?.ok && S.pai.marcos.d4?.trim() ? " E chega uma carta surpresa." : ""}`]],
    [["Aventura final", "Três provas no Céu das Estrelas, para acender a estrela de vocês. O prêmio vem no fim dela.", "final", S.fin > 2 ? "Lembrar" : "Entrar"]]][f];
  if (f === voaEm()) l.push(["Voo para o Reino dos Cristais", "Ele leva vocês dois a um mundo novo, com construções e criaturas de lá.", "voo", "Voar"]);
  return l.length ? l : [["Baú maior", "Um presente para a dupla construir mais."]];
};
const proxF = () => Math.min(5, fase(S.paz) + 1), dizLib = f => LIBERA(f).map(x => x[0]).join(" e ");
const barraD = () => { const f = fase(S.paz), n = proxF(), u = f === 5 ? S.fin < 3 ? S.fin / 3 : (S.paz - FASE[5]) % ESTRELA / ESTRELA : (S.paz - FASE[f]) / (FASE[n] - FASE[f]); return `<i class="bc"><u style="width:${Math.max(4, u * 100)}%"></u></i>`; };
function caminhoB() {                                      // o centro da tela principal: quanto falta e o que a próxima fase traz
  const f = fase(S.paz), n = proxF(), tri = `<i class="tri">${[0, 1, 2].map(k => `<u class="${k < S.fin ? "on" : ""}"></u>`).join("")}</i>`;
  if (f === 5) return S.fin > 2 ? `<button class="cam" data-a="j:caminho"><img class="ft" src="img/estrela.webp" alt=""><span><b>${proximaFase()}</b>${barraD()}</span></button>` : `<button class="cam fin" data-a="j:final"><img class="ft" src="img/estrela.webp" alt=""><span><b>Aventura final: acender a estrela</b>${preD(5) ? `<small>Prêmio: ${esc(preD(5))}</small>` : ""}${tri}</span></button>`;
  return `<button class="cam" data-a="j:caminho">${Arte.dragao(n)}<span><b>${falta(FASE[n] - S.paz)} para ${esc(oD())} ${f ? `virar ${Arte.FASES[n]}` : "nascer"}</b>${barraD()}<small>${ui("raio")}${esc(dizLib(n))}</small>${preD(n) ? `<small>${ui("trofeu")}${esc(preD(n))}</small>` : ""}</span></button>`;
}
const falaCam = () => { const f = fase(S.paz), n = proxF(); return f === 5 ? S.fin > 2 ? `Vocês acenderam a estrela! ${proximaFase()}.` : `${nomeD()} é Lendário! A aventura final está aberta.` : `${falta(FASE[n] - S.paz)} para virar ${Arte.FASES[n]}. Aí libera: ${LIBERA(n).map(x => x[0] + ". " + x[1]).join(" ")}${preD(n) ? ` E o prêmio de verdade: ${preD(n)}.` : ""}`; };
const chefe = () => Arte.BICHOS.find(b => b.w === 2 && b.a === Math.min(2, S.fin));
const hojeBox = e => `<div class="lin"><h3 style="flex:1">${e.t}</h3><button class="resb" data-a="j:respirar" aria-label="Respirar com ${esc(nomeD())}">${ui("vento")}</button></div>${barraDia()}<p class="peq">${e.s}</p>`;
const estadoDia = () => {                                  // o que dizer do dia, sem culpa quando ele não vai bater a meta
  const { de, ate } = rot(), n = agoraMin(), tem = pazDe(iso(), n), da = pazDe(iso()), m = metaMin();
  if (fechado()) return { t: "O dia de hoje já foi contado", s: `A paz volta a contar amanhã às ${de}h.` };
  if (n < de * 60) return { t: "Dia novo", s: `A paz de hoje começa a contar às ${de}h.` };
  if (tem >= m) return { t: "Meta do dia alcançada!", s: `Às ${ate}h vocês ganham o dia de paz.` };
  if (da < m) return { t: `${hm(tem)} de paz hoje`, s: semPazes().length ? "Façam as pazes para ganhar tempo de volta." : "Amanhã começa um dia novinho." };
  return { t: `${hm(tem)} de paz hoje`, s: `A meta é ${hm(m)}.` };
};
const nuvens = `<i class="nuvem" style="top:18%;width:92px;animation-delay:-14s"></i><i class="nuvem" style="top:30%;width:64px;animation-delay:-41s"></i>`;

const irmao = () => 1 - Casa.dono, propMeu = a => S.props.find(x => x.de === Casa.dono && x.f + (x.i === undefined ? "" : ":" + x.i) === a);
const conf = () => menino() ? `O pedido vai para o celular de ${esc(S.jog[irmao()].nome)}.` : "Quem decide são os dois, cada um no próprio celular.";
const duo = a => !menino() ? "" : a.startsWith("luta") ? (V.conv ? `<p><b>Chamando ${esc(S.jog[irmao()].nome)}...</b></p>` : B("chama:" + a.slice(5), `Chamar ${esc(S.jog[irmao()].nome)}`, "v")) : propMeu(a) ? `<p><b>Pedido enviado. Falta ${esc(S.jog[irmao()].nome)} responder.</b></p>${B("cancelap:" + a, "Cancelar o pedido", "b p")}` : B("propoe:" + a, `Pedir para ${esc(S.jog[irmao()].nome)}`, "v");


// a turma de heróis e o jeito de cada um: trocar não custa nada e não perde nada
const elenco = (p, a) => { const j = S.jog[p], o = S.jog[1 - p]; return `<div class="grade">${Arte.HEROIS.filter(h => !h.velho || S.jog.some(x => x.hero === h.id)).map(h => { const oc = o.hero === h.id; return `<button class="esc ${j.hero === h.id ? "on" : ""}" data-a="${a}${h.id}" ${oc ? "disabled style='opacity:.45'" : ""}>${Arte.heroi(h.id, rar(j), {}, "", j.vis?.[h.id])}${h.nome}<small>${oc ? "com " + esc(o.nome || "o parceiro") : h.tipo}</small></button>`; }).join("")}</div>`; };
const humano = p => Arte.HEROIS.find(h => h.id === S.jog[p].hero)?.h;
function visual(p, mostra) {
  if (!humano(p)) return "";
  const j = S.jog[p], c = cara(p), cores = (k, l, n) => `<div class="cores">${l.map((x, i) => `<button data-a="vis:${p}:${k}:${x.slice(1)}" style="background:${x}" class="${c[k] === x ? "on" : ""}" aria-label="${n} ${i + 1}"></button>`).join("")}</div>`;
  return `${mostra ? `<div class="grande">${Arte.heroi(j.hero, 0, {}, "", c)}</div>` : ""}<div class="tit"><h3>Cor da pele</h3></div>${cores("pele", Arte.PELES, "Pele")}<div class="tit"><h3>Cor do cabelo</h3></div>${cores("cab", Arte.CABELOS, "Cabelo")}<div class="tit"><h3>Corte</h3></div><div class="grade">${Arte.CORTES.map(([k, n]) => `<button class="esc" data-a="vis:${p}:corte:${k}">${Arte.heroi(j.hero, 0, {}, "", { ...c, corte: k })}${n}</button>`).join("")}</div>${Object.keys(c).length ? B(`vis:${p}:nada`, "Voltar ao original", "b p") : ""}`;
}
const viagem = () => !prontos() || !menino() ? "" : S.mundo || podeVoar() ? `<button class="mnd" data-a="j:voo"><span class="ft lg">${S.mundo ? ui("ilha") : ui("cristal")}</span><span style="flex:1"><b>${S.mundo ? "Voar de volta para a ilha" : S.mundos[1] ? "Voar para o Reino dos Cristais" : `${esc(nomeD())} já pode voar!`}</b><small>${S.mundo ? "Tudo continua como vocês deixaram." : S.mundos[1] ? "Lá também está tudo guardado." : "Vocês dois podem ir para um mundo novo."}</small></span></button>`
  : `<div class="mnd lg0"><span class="ft lg">${ui("cristal")}</span><span style="flex:1"><b>Tem algo brilhando ao longe</b><small>Quando ${esc(nomeD())} virar ${Arte.FASES[S.abreMundo]}, vocês voam até lá. ${faltaVoo() === 1 ? "Falta 1 dia de paz." : `Faltam ${faltaVoo()} dias de paz.`}</small></span></div>`;
const T = {
  voo: () => `<div class="capa voo ${V.vd || V.vf ? "vlt" : ""}">${Arte.viva({ tipo: "voo", fase: Math.max(2, fase(S.paz)), roupa: roupaD(), a: heroiDe(0), b: heroiDe(1), para: V.vd || V.vf ? 0 : 1 }, Arte.dragao(Math.max(2, fase(S.paz))))}<div class="vt"><h2>${V.vf ? "A estrela é de vocês!" : V.vd ? "De volta para casa!" : "Segurem firme!"}</h2></div></div>`,
  capa() {
    const M = Casa.M, pre = Casa.cod && M.cedo && M.online !== false, cena = S.pronto ? { ...naIlha(), ...noMapa() } : { a: null, b: null, vaga: 1 };
    const tela1 = matchMedia?.("(display-mode: standalone)").matches || matchMedia?.("(display-mode: fullscreen)").matches || navigator.standalone;
    const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    let q;
    if (!tela1 && !V.web && Casa.dono === null) q = `<h2>Instale neste celular</h2>${iphone ? `<ol><li>No Safari, toque em <b>Compartilhar</b>, o quadrado com a seta para cima.</li><li>Toque em <b>Adicionar à Tela de Início</b>.</li><li>Abra o jogo pelo ícone novo.</li></ol>` : V.inst ? B("instala", "Instalar o jogo", "v") : `<ol><li>No Chrome, toque nos <b>três pontinhos</b>.</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Abra o jogo pelo ícone novo.</li></ol>`}${B("segue", "Continuar no navegador", "b p")}`;
    else if (!M.ligado) q = `<h2>Falta ligar o banco da família</h2><p>O jogo está pronto, mas ainda não tem onde guardar o progresso dos quatro celulares. Um adulto precisa fazer essa parte uma vez.</p>`;
    else if (!Casa.cod) q = `<h2>Código da família</h2><p>Um adulto digita uma vez só neste celular.</p><input id="cod" class="cod" maxlength="16" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX" aria-label="Código da família">${B("codigo", V.espera ? "Procurando..." : "Entrar", "", V.espera ? "disabled" : "")}`;
    else if (M.erro === "codigo") q = `<h2>O banco não aceitou o código</h2><p>O código pode ter mudado. O que foi feito aqui continua guardado neste celular.</p>${B("codnovo", "Digitar outro código", "b p")}`;
    else if (!S.pronto) q = pre ? `<p><b>Procurando o jogo da família...</b></p>` : M.online === false ? `<p><b>Sem conexão com o banco. Tentando de novo.</b></p>` : `<h2>Quem está com o celular?</h2>${B("quemsou:2", "Sou o adulto", "pulsa")}${B("quemsou:crianca", "Sou um dos jogadores", "b p")}`;
    else if (Casa.dono === null) q = `<h2>De quem é este celular?</h2><div class="duo">${ordem().map(p => `<button class="pad" data-a="dequem:${p}">${cab(p)}<span>${esc(S.jog[p].nome)}</span></button>`).join("")}</div><div class="lin">${[0, 1].map(a => B("dequem:" + (2 + a), esc(nomeA(a)), "b p")).join("")}</div>`;
    else q = `${B("jogar", menino() ? "Jogar" : "Entrar", "pulsa")}`;
    return `<div class="capa">${nuvens}<h1 class="logo">Missão<br>Dupla</h1>${Arte.cena({ fase: S.pronto ? fase(S.paz) : 1, roupa: S.pronto ? roupaD() : [], built: S.pronto ? construido() : ["fogueira", "barraca", "arvore", "bandeira"], nomes: S.pronto ? nomes() : [], ...cena })}<div class="painel cq2">${q}</div></div>`;
  },
  // o adulto diz que este celular é dele, com o PIN
  dono() {
    const a = V.dq, tem = pinDe(a);
    return `<header><h2 style="flex:1;color:#fff">Celular de ${esc(nomeA(a))}</h2></header><div class="rola col"><p style="color:#fff;text-align:center;font-weight:700">${V.dqok ? V.pin1 ? "Digite o mesmo PIN outra vez." : `${esc(nomeA(a))}, crie o seu PIN de 4 números.` : tem ? "Digite o seu PIN" : `Primeiro, o PIN de ${esc(nomeA(1 - a))}, para confirmar.`}</p>${teclado()}${B("dequemx", "Voltar", "b p")}</div>`;
  },
  // o menino escolhe o próprio herói, visual e apelido, com o boneco vivo na frente
  cria() {
    const p = V.q, j = S.jog[p], hu = humano(p), e = V.passo, x = Arte.HEROIS.find(i => i.id === j.hero);
    const tit = ["Escolha seu herói", "Mude o visual", "Qual vai ser o seu apelido?"][e];
    const corpo = e === 0 ? `${x ? "" : `<p class="nota">Toque em um para ver de perto. Todos têm a mesma força.</p>`}${elenco(p, `crhero:${p}:`)}` : e === 1 ? visual(p) : `<label class="cp" for="ap">Apelido no jogo<input id="ap" data-c="ap:${p}" maxlength="12" value="${esc(V.ap ?? j.nome)}" autocomplete="off"></label><p class="nota">Dá para trocar tudo depois, na sua aba.</p>`;
    return `<header><h2 style="flex:1;color:#fff">${tit}</h2>${sq("ouvecr", "som", "Ouvir")}</header><div class="palco inteiro" style="--r:${Arte.RAR[1]}">${x ? Arte.viva({ tipo: "heroi", ...heroiDe(p), modo: V.dance || "parado" }, Arte.heroi(j.hero, 0, {}, "", cara(p))) : `<b class="vaga gd2">?</b>`}</div>${x ? `<div class="pvi"><b>${x.nome}</b><small>${x.tipo[0].toUpperCase() + x.tipo.slice(1)}. Todos têm a mesma força.</small></div>` : ""}<div class="rola">${corpo}</div><div class="rod lin">${e ? B("crvolta", "Voltar", "b p") : ""}${B("crpasso", e === 2 ? "Entrar no jogo" : "Continuar", "v", x ? "" : "disabled")}</div>`;
  },
  abre() {
    const c = S.pai, ult = V.passo >= 2;
    const t = [`<p class="gd">Bem-vindos! Esta ilha é de vocês dois.</p>`, `<p class="gd">${esc(mundoDiz())}</p>`, `<div class="ct">${ui("carta")}<p class="gd">${esc(poe(c.carta)).replace(/\n/g, "<br>")}</p><b>${esc(c.de)}</b></div>`][V.passo];
    return `<div class="capa ab">${plaquinhas()}${Arte.cena({ entra: V.passo === 0, fase: fase(S.paz), built: construido(), roupa: roupaD(), nomes: nomes(), ...naIlha(), ...noMapa() })}<div class="painel">${t}${B("abre", ult ? "Entrar na ilha" : "Continuar", "pulsa")}</div></div>`;
  },
  pronto() {                                              // só o adulto passa por aqui, e ele não escolhe nada pelos meninos
    if (V.passo === 0) return `<div class="rola col"><h2>Área do adulto</h2><p>${V.pin1 ? "Digite o mesmo PIN outra vez para confirmar." : "Crie o seu PIN de 4 números. Não use a senha do celular nem do banco."}</p>${teclado()}</div>`;
    return `<div class="rola col"><h2>Quem são os jogadores?</h2><p>Só para o jogo saber de quem é cada aba. Herói, visual e apelido, cada um escolhe quando abrir a sua.</p>${S.missoes.length ? "" : `<details class="cx"><summary>Já tenho progresso na versão anterior</summary><p>Lá, em Área do adulto > Ajustes, toque em Gerar cópia. Depois cole aqui.</p><textarea id="copia0" rows="3" aria-label="Cópia do progresso"></textarea>${B("traz", "Trazer o progresso", "b p")}</details>`}${[0, 1].map(p => { const j = S.jog[p]; return `<div class="cx"><label class="cp" for="nome${p}">Nome<input id="nome${p}" data-c="nome:${p}" maxlength="12" value="${esc(j.nome)}" autocomplete="off"></label><div class="modo"><button data-a="modo:${p}:fig" class="${j.modo === "fig" ? "on" : ""}">${ui("som")}Figuras e voz, para quem ainda não lê bem</button><button data-a="modo:${p}:txt" class="${j.modo === "txt" ? "on" : ""}">${fig("livro")}Texto e números</button></div></div>`; }).join("")}${B("passo", "Continuar", "", S.jog.every(j => j.modo && j.nome.trim()) ? "" : "disabled")}</div>`;
  },
  ilha() {
    const n = nivel(S.total), dorme = dorme0(), bau = bausDe("d")[0], pr = premiosLivres()[0] || livresD()[0];
    let p;
    const e = estadoDia(), pz = menino() ? B("j:pazes", fig("maos") + "Fazer as pazes", "v pulsa") : "";
    if (dorme) p = `<h3>${esc(nomeD())} está descansando</h3><p>Façam as pazes para ele acordar e o tempo de paz voltar.</p>${pz}`;
    else p = `${caminhoB()}<div id="hoje">${hojeBox(e)}</div>${bau && menino() ? `${B("bau:d", ui("bau") + "Abrir o baú da dupla", "pulsa")}` : semPazes().length && !fechado() ? pz : ""}`;
    const ped = menino() ? S.props.filter(x => x.de !== dono()) : []; ped.forEach(x => { p = B("respp:" + x.id, `${esc(S.jog[x.de].nome)} fez um pedido. Responder`, "pulsa") + p; }); if (menino() && S.props.some(x => x.de === dono())) p += `<p class="peq">Seu pedido espera a resposta de ${esc(S.jog[irmao()].nome)}.</p>`;
    const am = menino() && !ped.length && !dorme && !bau && ameaca(); if (am) p += `<button class="btn r lbtn" data-a="j:luta:${am.id}">${Arte.bicho(am.id)}<span>${S.album.includes(am.id) ? `Treinar com ${am.nome}` : `${am.nome} chegou! Defender a ilha`}</span></button>`;
    const fl = [0, 1].filter(q => !pronta(q)); if (fl.length) p += `<p class="falta">${fl.length === 2 ? `${esc(nomes().join(" e "))} ainda vão escolher os heróis.` : `Esperando ${esc(S.jog[fl[0]].nome)} escolher o herói.`}</p>`; else if (!S.dragao.trim() && menino() && !ped.length) p += B("j:nomed", "Dar um nome ao dragão", "b p");
    if (menino() && Casa.aqui(irmao())) p += `<p class="aqui">${esc(S.jog[irmao()].nome)} está jogando agora</p>`;
    if (pr && !dorme) p += B("t:premios", ui("trofeu") + "Prêmio liberado! Ver", "b p");
    return topo(`<button class="nivel nd" data-a="j:caminho"><b>${esc(nomeD())}</b><small>${Arte.FASES[fase(S.paz)]}, ${S.paz} ${S.paz === 1 ? "dia" : "dias"} de paz</small></button><div class="pill" aria-label="Cristais">${ui("cristal")}${S.gemas}</div>`) + nuvens + Arte.cena({ fase: fase(S.paz), dorme, built: construido(), roupa: roupaD(), nomes: nomes(), ...naIlha(), novo: V.novo, entra: V.cresce, ...noMapa(), astro: S.fin > 2 ? Math.max(0, Math.floor((S.paz - FASE[5]) / ESTRELA)) : undefined }) + `<div class="painel pi">${p}</div>` + nav();
  },
  seg: () => `<header><h2 style="flex:1;color:#fff">Celular de ${esc(S.jog[V.sg.p].nome)}</h2></header><div class="rola col"><div class="cx">${segBox()}</div>${B("dequemx", "Voltar", "b p")}</div>`,
  h0: () => telaHeroi(0), h1: () => telaHeroi(1),
  base() {
    const cf = V.sub === "cofre", ped = S.pedidos.filter(x => x.q === "d" && x.st === "espera");
    const w = terra(), px = areas()[w.tam + 1], it = b => { const t = w.base.includes(b.id), ok = S.gemas >= b.p, n = w.niv[b.id] || 1, cm = custoMelhora(b); return `<div class="it">${Arte.peca(b.id)}<b>${b.nome}${t ? `<span class="ests">${"★".repeat(n)}</span>` : ""}</b>${!t ? B("j:obra:" + b.id, ui("cristal") + (ok ? b.p : `Faltam ${b.p - S.gemas}`), "p", ok && menino() ? "" : "disabled") : n > 2 ? B("", ui("ok") + "No máximo", "v p", "disabled") : B("j:melhora:" + b.id, `Melhorar ${ui("cristal")}${cm}`, "b p mini", menino() && S.gemas >= cm ? "" : "disabled")}</div>`; };
    const olha = menino() ? "" : `<p class="nota">Você está só olhando. Quem constrói são os meninos.</p>`, ilha = `${olha}<p class="nota">${S.mundo ? "O reino" : "A ilha"} é dos dois. Combinem o que construir primeiro.</p>${viagem()}${px ? `<div class="cofre cresce">${ui("ilha")}<div style="flex:1"><h3>Aumentar: ${px[0]}</h3><small>Abre ${daqui(Arte.BASE).filter(b => b.a === w.tam + 1).map(b => b.nome.toLowerCase()).join(" e ")}${paraMais() ? `. ${paraMais() === 1 ? "Com este aumento" : `Com mais ${paraMais()} aumentos`}, uma batalha a mais por dia` : ""}</small></div>${B("j:expande", ui("cristal") + px[1], "p", menino() && S.gemas >= px[1] ? 'style="width:auto"' : 'style="width:auto" disabled')}</div>` : ""}${areas().slice(0, w.tam + 1).map(([n], a) => [n, a]).reverse().map(([n, a]) => `<div class="tit"><h3>${n}</h3></div><div class="itens">${daqui(Arte.BASE).filter(b => (b.a || 0) === a).map(it).join("")}</div>`).join("")}`;
    const preco = (x, a) => B(a, ui("moeda") + (S.cofre >= x.p ? x.p : `${x.p} · faltam ${x.p - S.cofre}`), "p" + (S.cofre >= x.p ? "" : " mini"), menino() && S.cofre >= x.p ? "" : "disabled");
    const cofre = `<div class="cofre">${ui("cofre")}<div style="flex:1"><h3>Cofre da dupla</h3><span class="lin">${ui("moeda")}<b style="font-size:26px">${S.cofre}</b></span></div></div><div class="duo" style="margin:10px 0 16px">${ordem().map(p => `<div class="it">${cab(p)}${esc(S.jog[p].nome)}<div class="lin">${[5, 20].map(n => B(`poupa:${p}:${n}`, "+" + n, "p", p === dono() && S.jog[p].moedas >= n ? "" : "disabled")).join("")}</div></div>`).join("")}</div>
      ${!menino() && S.cofre ? `<p class="nota">Para devolver moedas a um deles, abra o cadeado, na aba Agora.</p>` : ""}${ped.map(x => `<div class="premio livre"><div class="n">${ui("ampulheta")}</div><div><h3>${esc(x.t)}</h3><span>Comprado! Mostrem para um adulto.</span></div></div>`).join("")}
      <div class="tit"><h3>Para o dragão e a ilha</h3></div><div class="itens">${Arte.DUO.map(d => `<div class="it">${d.id.startsWith("dr_") ? `<img class="ft" src="img/u-${d.id}.webp" alt="">` : Arte.peca(d.id)}<b>${d.nome}</b>${S.duo.includes(d.id) ? B("", ui("ok") + "É de vocês", "v p", "disabled") : preco(d, "j:duo:" + d.id)}</div>`).join("")}</div>
      ${VENDE ? `<div class="tit"><h3>Para fazer em família</h3></div>` : ""}${(VENDE ? S.reais : []).filter(r => r.q === "d" && r.t.trim()).map(r => `<div class="premio"><div class="n">${fig("estrela")}</div><div style="flex:1"><h3>${esc(r.t)}</h3></div><button class="btn p" style="width:auto;flex:none" data-a="j:real:${r.id}" ${menino() && S.cofre >= r.p ? "" : "disabled"}>${ui("moeda")}${r.p}</button></div>`).join("")}`;
    return topo(`<h2 style="color:#fff;flex:1">Da dupla</h2>${cf ? "" : `<div class="pill">${ui("cristal")}${S.gemas}</div>`}`) + `<div class="chips"><button data-a="sub:" class="${cf ? "" : "on"}">${ui("martelo")}Construir</button><button data-a="sub:cofre" class="${cf ? "on" : ""}">${ui("cofre")}Cofre</button></div><div class="rola">${cf ? cofre : ilha}</div>` + nav();
  },
  premios() {
    const n = nivel(S.total), ks = Object.keys(S.premios).map(Number).sort((a, b) => a - b);
    return topo(`<h2 style="color:#fff;flex:1">Prêmios da dupla</h2>`) + `<div class="rola"><div class="tit"><h3>Prêmios do dragão</h3></div><p class="nota">Os maiores de todos. Só os dias de paz liberam.</p>${[1, 2, 3, 4, 5].filter(preD).map(f => { const dado = S.entregues["D" + f], livre = livresD().includes(f); return `<div class="premio lend ${dado ? "dado" : livre ? "livre" : ""}"><div class="n">${dado ? ui("ok") : Arte.dragao(f)}</div><div style="flex:1"><h3>${esc(preD(f))}</h3><span>${dado ? "Já aproveitaram" : livre ? "Liberado! Mostrem para um adulto." : f === 5 && fase(S.paz) === 5 ? "No fim da aventura final. Ela já está aberta!" : `${Arte.FASES[f]}: ${falta(FASE[f] - S.paz).toLowerCase()}${f === 5 ? " e a aventura final" : ""}`}</span></div></div>`; }).join("")}<div class="tit"><h3>Prêmios de nível</h3><b>Nível ${n}</b></div>${barraN(S.total, "", "barra")}<div style="height:12px"></div>${ks.map(k => { const dado = S.entregues[k], livre = k <= n && !dado; return `<div class="premio ${dado ? "dado" : livre ? "livre" : ""}"><div class="n">${dado ? ui("ok") : k}</div><div style="flex:1"><h3>${esc(S.premios[k])}</h3><span>${dado ? "Já aproveitaram" : livre ? "Liberado! Mostrem para um adulto." : `Nível ${k}: faltam ${LIM(k) - S.total} cristais`}</span></div></div>`; }).join("")}</div>` + nav();
  },
  pin: () => topo("<h2 style='color:#fff;flex:1'>Área do adulto</h2>") + `<div class="rola col">${!adulto() && S.adt[1].pin ? `<div class="modo quem">${[0, 1].map(a => `<button data-a="quem:${a}" class="${V.quem === a ? "on" : ""}" aria-pressed="${V.quem === a}">${esc(nomeA(a))}</button>`).join("")}</div>` : ""}<p style="color:#fff;text-align:center;font-weight:700">${adulto() ? `${esc(nomeA(dono() - 2))}, digite o seu PIN` : `Digite o ${S.adt[1].pin ? "seu PIN" : "PIN de 4 números"}`}</p>${teclado()}</div>` + nav(),
  adulto() {
    const abas = [["agora", "Agora"], ["missoes", "Missões"], ["premios", "Prêmios"], ["carta", "Carta"], ["ajustes", "Ajustes"]];
    return `<header style="background:var(--ink)"><h3 style="color:#fff;flex:1">Área do adulto<small class="qa">${esc(nomeA(V.ad))}</small></h3><button class="btn p" style="width:auto;box-shadow:none" data-a="t:ilha">${adulto() ? "Ver a ilha" : "Voltar ao jogo"}</button></header><div class="ad"><div class="abas">${abas.map(([a, n]) => `<button data-a="aba:${a}" class="${V.aba === a ? "on" : ""}">${n}</button>`).join("")}</div><div class="rola col">${ADULTO[V.aba]()}</div></div>`;
  }
};
const segBox = () => {
  const { p, v, n1 } = V.sg, j = S.jog[p];
  return `<div class="seg">${cab(p)}<h2>${j.pin ? esc(j.nome) : n1 ? "Digite de novo" : `${esc(j.nome)}, crie seu PIN`}</h2><p>${j.pin ? "Digite o seu PIN" : n1 ? "Os mesmos 4 números, para confirmar." : "4 números só seus, para este celular ser o seu. Se esquecer, um adulto ajuda."}</p><div class="pin" aria-label="${v.length} de 4 números">${[0, 1, 2, 3].map(i => `<i class="${i < v.length ? "on" : ""}"></i>`).join("")}</div><div class="tecl gdt">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "x"].map(k => k === "" ? "<span></span>" : `<button data-a="sg:${k}" ${k === "x" ? 'aria-label="Apagar"' : ""}>${k === "x" ? "&larr;" : k}</button>`).join("")}</div></div>`;
};
const teclaNP = () => `<div class="pin" aria-label="${V.np.v.length} de 4 números">${[0, 1, 2, 3].map(i => `<i class="${i < V.np.v.length ? "on" : ""}"></i>`).join("")}</div><div class="tecl">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "x"].map(k => k === "" ? "<span></span>" : `<button data-a="np:${k}" ${k === "x" ? 'aria-label="Apagar"' : ""}>${k === "x" ? "&larr;" : k}</button>`).join("")}</div>`;
const teclado = () => `<div class="pin" aria-label="${V.pin.length} de 4 números">${[0, 1, 2, 3].map(i => `<i class="${i < V.pin.length ? "on" : ""}"></i>`).join("")}</div><div class="tecl">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "x"].map(k => k === "" ? "<span></span>" : `<button data-a="k:${k}" ${k === "x" ? 'aria-label="Apagar"' : ""}>${k === "x" ? "&larr;" : k}</button>`).join("")}</div>`;

function visita(p) {                                       // em outro celular, dá para ver o herói e as missões, sem mexer
  const j = S.jog[p], n = nivel(j.xp), h = pronta(p) ? heroiDe(p) : null, c = classe(p), ms = doDia(p);
  return topo(`<h2 style="flex:1;color:#fff">${esc(j.nome)}</h2>`) + `<div class="palco inteiro" style="--r:${Arte.RAR[rar(j)]}">${h ? Arte.viva({ tipo: "heroi", ...h, modo: V.dance || "parado" }, Arte.heroi(h.hero, h.rar, h.on, "", cara(p))) : `<b class="vaga gd2">?</b>`}</div><div class="rola"><p class="nota">${h ? `Nível ${n}${c ? ", " + c.nome.toLowerCase() : ""}. Só ${esc(j.nome)} mexe aqui, no próprio celular.` : `${esc(j.nome)} ainda vai escolher o herói, no próprio celular.`}</p><div class="tit"><h3>Missões de hoje</h3><b>${ms.filter(m => daMissao(m)).length} de ${ms.length}</b></div>${ms.map(m => { const d = daMissao(m); return `<div class="premio ${d?.st === "ok" ? "dado" : ""}"><div class="n">${fig(m.ic)}</div><div><h3>${esc(m.t)}</h3><span>${d ? d.st === "ok" ? "Feita" : "Esperando um adulto" : "Ainda não"}</span></div></div>`; }).join("")}</div>` + nav();
}
function telaHeroi(p) {
  if (vejo(p)) return visita(p);
  const j = S.jog[p], r = rar(j), n = nivel(j.xp), f = j.modo === "fig", ms = doDia(p), ds = doDia("d"), bau = bausDe(p)[0];
  const est = m => { const d = daMissao(m); return d ? d.st === "ok" ? "feita" : "espera" : ""; };
  const card = m => {
    const e = est(m), a = `m:${m.id}`;
    return f ? `<button class="fg ${e}" data-a="${a}">${fig(m.ic)}<span>${esc(m.t)}</span><span class="g">${e === "feita" ? ui("ok") : e ? ui("ampulheta", "m") + "Esperando" : ui(m.q === "d" ? "cristal" : "moeda", "m") + `<b>${m.c}</b>`}</span></button>`
      : `<button class="li ${e}" data-a="${a}"><span class="f">${fig(m.ic)}</span><span><b>${esc(m.t)}</b>${e === "feita" ? "<small>Feita</small>" : e ? "<small>Esperando um adulto</small>" : m.c >= 20 ? `<small style="color:#ffd21f">Missão épica</small>` : ""}</span><span class="q">${e === "feita" ? ui("ok") : ui(m.q === "d" ? "cristal" : "moeda") + m.c}</span></button>`;
  };
  const lista = l => f ? `<div class="figs">${l.map(card).join("")}</div>` : `<div class="col" style="gap:10px">${l.map(card).join("")}</div>`;
  const falta = LIM(n + 1) - j.xp;
  return topo(`<div class="pill">${ui("moeda")}${j.moedas}</div><div class="esp"></div>`) + `<div class="palco ${f ? "claro" : ""}" style="--r:${Arte.RAR[r]}">${Arte.viva({ tipo: "heroi", ...heroiDe(p), modo: V.dance || "parado" }, Arte.heroi(j.hero, r, j.on, "", cara(p)))}<div class="inf col"><div><h2>${esc(j.nome)}</h2><span class="selo" style="background:${Arte.RAR[r]};margin-top:6px">${RARN[r]}</span></div><div><b>Nível ${n}</b>${barraN(j.xp, Arte.RAR[r])}${f ? "" : `<small>Faltam ${falta} pontos para o nível ${n + 1}</small>`}</div></div></div>
    <div class="rola" style="padding-top:4px">${bau ? `<div style="margin-bottom:14px">${B("bau:" + p, ui("bau") + (bausDe(p).length > 1 ? `Abrir baú (${bausDe(p).length})` : "Abrir baú"), "pulsa")}</div>` : ""}
    <div class="lin" style="margin-bottom:4px">${B("loja:" + p, ui("loja") + "Loja", "b p")}${B("avatar:" + p, ui("avatar") + (podeClasse(p) && !j.cls ? "Escolher classe" : "Avatar"), podeClasse(p) && !j.cls ? "p pulsa" : "b p")}</div>${habCard(p)}
    <div class="tit"><h3>Missões de hoje</h3>${f ? `<button class="sq" data-a="ouvir:${p}" aria-label="Ouvir as missões">${ui("som")}</button>` : `<b>${ms.filter(m => est(m)).length} de ${ms.length}</b>`}</div>${lista(ms) || ""}
    <div class="tit"><h3>Missões da dupla</h3></div>${lista(ds)}
${podeClasse(p) || j.cls ? "" : `<p class="nota">No nível ${S.nivCls} você escolhe uma classe: mago, ninja e outras.</p>`}</div>` + nav();
}

function habCard(p) {
  const c = classe(p), h = S.jog[p].hab; if (!c) return "";
  if (c.auto) {                                            // o bônus vem sozinho; aqui aparece como está
    const j = S.jog[p], ja = j.colheu === hoje(), n = nSombras(p), us = Math.min(n, vagas(p)), l = Arte.BICHOS.filter(b => j.sombras[b.id]);
    return `<div class="hab" style="--c:${j.clsCor || c.cor}"><button class="hi" data-a="dizhab:${p}" aria-label="Ouvir a habilidade">${ui(c.ic)}</button><div style="flex:1"><b>${c.h}</b><small>${ja ? "O bônus de hoje já é seu. Amanhã tem outro." : c.d}</small></div>${ja ? `<span class="hs">${ui("ok")}</span>` : ""}</div>${c.id === "necro" ? `<div class="cx smb"><b>${n ? `${n} ${n > 1 ? "sombras guardadas" : "sombra guardada"}` : "Nenhuma sombra ainda"}</b><small>${n ? us ? `No nível ${nivel(j.xp)}, ${us > 1 ? `${us} lutam` : "1 luta"} com você em cada batalha.` : "Elas começam a lutar no nível 3." : "Vença uma batalha para guardar a primeira."}${vagas(p) && n >= vagas(p) ? ` No nível ${nivel(j.xp) + 1}, cabe mais uma.` : ""}</small>${l.length ? `<div class="sbs">${l.map(b => `<span>${Arte.bicho(b.id)}${j.sombras[b.id] > 1 ? `<em>${j.sombras[b.id]}</em>` : ""}</span>`).join("")}</div>` : ""}</div>` : ""}`;
  }
  const lig = h.on === c.id, feito = h.dia === hoje();
  return `<div class="hab" style="--c:${S.jog[p].clsCor || c.cor}"><button class="hi" data-a="dizhab:${p}" aria-label="Ouvir a habilidade">${fig(c.ic).includes("fi") && Arte.FIGS.includes(c.ic) ? fig(c.ic) : ui(c.ic)}</button><div style="flex:1"><b>${c.h}</b><small>${lig ? "Ligada! " + c.d : feito ? "Usada hoje. Amanhã ela volta." : c.d}</small></div>${lig || feito ? `<span class="hs">${ui(lig ? "som" : "ok").replace(ui("som"), fig("estrela"))}</span>` : `<button class="btn p" style="width:auto" data-a="hab:${p}">Usar</button>`}</div>`;
}
const CATS = [["visual", "Visual", ["cabeca", "rosto", "mao", "costas", "cor"], "roupa"], ["magica", "Efeitos", ["efeito", "festa"], "estrela"], ["mascote", "Mascotes", ["mascote"], "coracao"], ["real", "Prêmios", [], "dado"]].filter(c => VENDE || c[0] !== "real");
const itemFoto = (p, i) => { const h = heroiDe(p); return i.slot === "mascote" ? Arte.mascote(i.id) : Arte.heroi(h.hero, h.rar, { [i.slot]: i.id }, "", i.slot === "festa" ? { modo: i.id, ...cara(p) } : cara(p)); };
T.loja = () => {
  const p = V.q, j = S.jog[p], cat = CATS.find(c => c[0] === V.cat) || CATS[0], real = cat[0] === "real", pv = !real && Arte.ITENS.find(i => i.id === V.pv && cat[2].includes(i.slot));
  const cards = real ? (S.reais.filter(r => r.q === "i" && r.t.trim()).map(r => `<div class="premio"><div class="n">${fig("estrela")}</div><div style="flex:1"><h3>${esc(r.t)}</h3></div><button class="btn p" style="width:auto;flex:none" data-a="j:real:${r.id}" ${j.moedas >= r.p ? "" : "disabled"}>${ui("moeda")}${r.p}</button></div>`).join("") || "<p>Nenhum prêmio por aqui ainda.</p>")
    : `<div class="itens">${Arte.ITENS.filter(i => cat[2].includes(i.slot)).map(i => { const t = j.itens.includes(i.id), on = j.on[i.slot] === i.id; return `<button class="it vt2 ${pv?.id === i.id ? "on" : ""}" data-a="provar:${i.id}" aria-pressed="${pv?.id === i.id}"><span class="im">${itemFoto(p, i)}</span>${i.nome}<span class="pr">${on ? ui("ok") + "Usando" : t ? "É seu" : ui("moeda") + i.p}</span></button>`; }).join("")}</div>`;
  const ped = S.pedidos.filter(x => x.q === p && x.st === "espera"), h = heroiDe(p), ver = pv ? { ...h, on: { ...h.on, [pv.slot]: pv.id } } : h, tem = pv && j.itens.includes(pv.id), us = pv && j.on[pv.slot] === pv.id;
  const palco = real ? "" : `<div class="palco inteiro lj" style="--r:${Arte.RAR[h.rar]}">${Arte.viva({ tipo: "heroi", ...ver, modo: pv?.slot === "festa" ? pv.id : V.dance || "parado" }, Arte.heroi(h.hero, h.rar, ver.on, "", { cls: h.cls, ...cara(p) }))}${pv && !tem ? `<span class="selo prova">Provando, sem gastar</span>` : ""}</div>
    <div class="pvi">${pv ? `<div class="lin"><div style="flex:1"><b>${pv.nome}</b><small>${pv.d} Só visual, não muda a força.</small></div><button class="sq" data-a="diz2:${pv.id}" aria-label="Ouvir">${ui("som")}</button></div>${tem ? B(`usa:${p}:${pv.id}`, us ? "Tirar" : "Usar", us ? "b p" : "v p") : B(`compra:${p}:${pv.id}`, j.moedas >= pv.p ? `Comprar por ${ui("moeda")}${pv.p}` : `${ui("moeda")}${pv.p} · faltam ${pv.p - j.moedas}`, "p", j.moedas >= pv.p ? "" : "disabled")}` : `<b>Toque em uma coisa para ver no seu herói</b><small>Provar não gasta moedas.</small>`}</div>`;
  return topo(`<button class="sq" data-a="t:h${p}" aria-label="Voltar">${ui("volta")}</button><h2 style="flex:1;color:#fff">Loja</h2><div class="pill">${ui("moeda")}${j.moedas}</div>`) + palco + `<div class="chips">${CATS.map(([k, n, , ic]) => `<button data-a="cat:${k}" class="${cat[0] === k ? "on" : ""}">${fig(ic)}${n}</button>`).join("")}</div><div class="rola">${(real || !VENDE) && ped.length ? ped.map(x => `<div class="premio livre"><div class="n">${ui("ampulheta")}</div><div><h3>${esc(x.t)}</h3><span>Comprado! Mostre para um adulto.</span></div></div>`).join("") : ""}${cards}</div>` + nav();
};
// o que cada classe faz, mostrado em figuras, e o que ela faz na batalha
const DEMO = { mago: ["bau", "+5", "moeda"], espadachim: ["ok", "+5", "moeda"], ninja: ["coracao", "+5", "cristal"], arqueiro: ["maos", "+5", "cristal"], inventor: ["bau", "+3", "moeda"], guardiao: ["escudo", "metade", "ampulheta"], necro: ["espada", "+5", "moeda"], vampiro: ["espada", "+5", "cristal"] };
const NALUTA = { mago: "lança uma bola de fogo muito forte", espadachim: "acerta dois golpes de uma vez", ninja: "some, e a criatura não acha ninguém", arqueiro: "acerta sempre, com força", inventor: "conserta 2 corações da dupla", guardiao: "o escudo segura o próximo ataque inteiro", necro: "a sombra de cada criatura vencida passa a lutar com você: uma por batalha no nível 3, duas no nível 4, e assim por diante", vampiro: "cada ataque certeiro recupera um coração, até três, e a mordida recupera mais um" };
const icone = n => Arte.FIGS.includes(n) ? fig(n) : ui(n);
const demo = c => { const [x, n, y] = DEMO[c]; return `<div class="demo" aria-hidden="true"><span>${icone(x)}</span><span>${n}${icone(y)}</span></div>`; };
T.avatar = () => {
  const p = V.q, j = S.jog[p], h = heroiDe(p), at = classe(p), falta = faltaTroca(p), pode = podeClasse(p), pr = V.prova && Arte.CLASSES.find(c => c.id === V.prova);
  const abas = [["heroi", "Herói", ui("avatar")], ...(humano(p) ? [["visual", "Visual", fig("lapis")]] : []), ["classe", "Classe", fig("estrela")]], av = abas.some(a => a[0] === V.av) ? V.av : "heroi";
  const ver = pr ? { ...h, cls: pr.id, clsCor: undefined, chapeu: true, on: { ...h.on, cabeca: undefined, mao: undefined, costas: undefined } } : h;
  const cor = at && !pr ? `<div class="tit"><h3>Cor da classe</h3></div><div class="cores">${Arte.CORES.map(c => `<button data-a="cor:${p}:${c.slice(1)}" style="background:${c}" class="${(j.clsCor || at.cor) === c ? "on" : ""}" aria-label="Cor ${c}"></button>`).join("")}</div><div class="lin" style="margin-top:12px">${B("chapeu:" + p, j.chapeu ? "Tirar o chapéu da classe" : "Pôr o chapéu da classe", "b p")}${Object.keys(j.on).length ? B("tira:" + p, "Tirar acessórios", "b p") : ""}</div><p class="nota">Um acessório da loja aparece no lugar da peça da classe.</p>` : "";
  const lista = `<div class="tit"><h3>${at ? "Trocar de classe" : "Escolha sua classe"}</h3></div>${!pode && !at ? `<p class="nota">Libera no nível ${S.nivCls}. Você está no nível ${nivel(j.xp)}.</p>` : at && falta ? `<p class="nota">Dá para trocar de novo em ${falta} ${falta > 1 ? "dias" : "dia"}. Pode experimentar enquanto isso.</p>` : ""}<div class="grade">${Arte.CLASSES.map(c => `<button class="esc ${(pr || at)?.id === c.id ? "on" : ""}" data-a="prova:${c.id}">${Arte.heroi(j.hero, h.rar, {}, "", { cls: c.id, ...cara(p) })}${c.nome}</button>`).join("")}</div>`;
  const info = pr ? `<div class="hab" style="--c:${pr.cor}"><button class="hi" data-a="dizcls:${pr.id}" aria-label="Ouvir">${ui("som")}</button><div style="flex:1"><b>${pr.nome}: ${pr.h}</b><small>${pr.d} ${pr.auto ? "" : "Uma vez por dia. "}Na batalha, ${NALUTA[pr.id]}.</small></div></div>${at?.id === pr.id ? "" : pode && !falta ? B(`vira:${p}:${pr.id}`, `Virar ${pr.nome}`, "v") : ""}` : "";
  return topo(`<button class="sq" data-a="t:h${p}" aria-label="Voltar">${ui("volta")}</button><h2 style="flex:1;color:#fff">Avatar</h2>`) + `<div class="palco inteiro" style="--r:${pr?.cor || j.clsCor || at?.cor || Arte.RAR[h.rar]}">${Arte.viva({ tipo: "heroi", ...ver, modo: V.dance || "parado" }, Arte.heroi(h.hero, h.rar, ver.on, "", { cls: ver.cls, ...cara(p) }))}${pr && av === "classe" ? demo(pr.id) : ""}</div><div class="chips">${abas.map(([k, n, ic]) => `<button data-a="av:${k}" class="${av === k ? "on" : ""}">${ic}${n}</button>`).join("")}</div><div class="rola">${av === "heroi" ? `<p class="nota">Troque quando quiser. É só visual: todos têm a mesma força, e nível, moedas e itens continuam com você.</p>${elenco(p, `troca:${p}:`)}<label class="cp" style="margin-top:16px" for="an-${p}">Seu apelido<input id="an-${p}" data-c="an:${p}" maxlength="12" value="${esc(j.nome)}" autocomplete="off"></label>` : av === "visual" ? visual(p) : info + cor + lista}</div>` + nav();
};
const noMapa = () => ({ mundo: S.mundo, vela: !S.mundo && S.paz > 0, tam: terra().tam, niv: terra().niv, amigos: daqui(Arte.BICHOS).filter(b => S.album.includes(b.id)).map(b => b.id) });
// ---------- batalhas: os dois contra a criatura, um de cada vez; perder não custa nada ----------
const VIDAS = 5, PEDE = 6;                                 // corações da dupla e força de um poder
const doBicho = i => Arte.BICHOS.find(b => b.id === i);
// a cada 3 aumentos de terra, somando a ilha e o reino, os dois ganham uma batalha a mais por dia
const CADA = 3, TUDO = Arte.MUNDOS.reduce((a, m) => a + m.areas.length - 1, 0);
const aumentos = () => S.tam + Object.values(S.mundos).reduce((a, m) => a + m.tam, 0), porDia = () => S.lutas ? S.lutas + Math.floor(aumentos() / CADA) : 0;
const paraMais = () => { const f = CADA - aumentos() % CADA; return S.lutas && aumentos() + f <= TUDO ? f : 0; };   // quantos aumentos faltam; 0 quando não há mais o que ganhar
const lutasHoje = () => S.luta.dia === iso() ? S.luta.n : 0;
function ameaca() {                                        // a próxima criatura, se houver uma para o tamanho da ilha
  if (!prontos() || !S.lutas || dorme0() || lutasHoje() >= porDia()) return null;
  const aq = daqui(Arte.BICHOS), nova = aq.find(b => b.a <= terra().tam && !S.album.includes(b.id)); if (nova) return nova;
  const l = aq.filter(b => S.album.includes(b.id)); return l.length ? l[S.vit % l.length] : null;
}
// raios de poder: missões feitas hoje e o último dia de paz
const raios = p => Math.min(3, S.feitas.filter(f => f.dia === hoje() && (f.q === p || f.q === "d")).length) + (S.pazUlt && S.pazUlt >= soma(iso(), -1) ? 1 : 0);
const GOLPE = {   // o que cada classe faz na batalha, uma vez por batalha
  mago: ["Bola de fogo", "estrela", "#ff8a1c"], espadachim: ["Golpe duplo", "ok", "#ff4f5e"], ninja: ["Sumir na fumaça", "vento", "#5a5f9a"],
  arqueiro: ["Flecha certeira", "maos", "#4fd873"], inventor: ["Conserto", "coracao", "#ff8fb0"], guardiao: ["Escudo gigante", "coracao", "#5b9bff"],
  necro: ["Sombra", "sombra", "#7dff3a"], vampiro: ["Mordida", "morcego", "#ff3d5e"]
};
// Necromante: guarda a sombra de cada criatura vencida e leva para a batalha uma no nível 3, duas no 4, três no 5...
const CURA = () => ` <i class="cur">${fig("coracao")}+1</i>`, FSOMBRA = 5, SUGA = 3;                               // força de uma sombra; corações que o Vampiro recupera atacando, por batalha
const nSombras = p => Object.values(S.jog[p].sombras).reduce((a, n) => a + n, 0), vagas = p => Math.max(0, nivel(S.jog[p].xp) - 2);
function levaSombras(p) {                                  // uma de cada criatura antes de repetir, as mais fortes primeiro
  if (S.jog[p].cls !== "necro") return []; const o = S.jog[p].sombras, ids = Arte.BICHOS.filter(b => o[b.id]).sort((a, b) => b.hp - a.hp).map(b => b.id), l = [];
  for (let v = 0; l.length < vagas(p) && ids.some(i => o[i] > v); v++) ids.forEach(i => { if (o[i] > v && l.length < vagas(p)) l.push(i); }); return l;
}
function colhe(i) {                                        // o que a vitória dá às classes: a sombra, e o bônus da primeira do dia
  const r = {}; [0, 1].forEach(p => {
    const j = J_(p), c = classe(p); if (c?.id === "necro") { j.sombras = { ...j.sombras, [i]: (j.sombras[i] || 0) + 1 }; r.som = [...(r.som || []), p]; }
    if (c?.auto && j.colheu !== hoje()) { j.colheu = hoje(); if (c.id === "necro") { j.moedas += 5; r.moe = [...(r.moe || []), p]; } else { gemas(5); r.cri = [...(r.cri || []), p]; } }
  }); return r;
}
const dizColhe = (i, x) => x ? [...(x.som || []).map(p => `A sombra de ${doBicho(i).nome} agora luta com ${esc(S.jog[p].nome)}.`), ...(x.moe || []).map(p => `Primeira vitória do dia: 5 moedas para ${esc(S.jog[p].nome)}.`), ...(x.cri || []).map(p => `Primeira vitória do dia com ${esc(S.jog[p].nome)}: 5 cristais para a dupla.`)].map(t => `<p><b>${t}</b></p>`).join("") : "";
function lutar(i) {
  const b = doBicho(i), amigo = S.album.includes(i), hp = b.hp + (amigo ? 6 : 0);
  V.l = { b: V.conv?.b, conduz: 1, seq: 0, fx: [], fn: 0, i, hp, max: hp, vidas: VIDAS, vez: Math.random() < .5 ? 0 : 1, fez: [0, 0], pode: [raios(0), raios(1)], sb: [levaSombras(0), levaSombras(1)], sug: [0, 0], cls: [0, 0], esc: 0, pula: 0, fase: "mira", t0: Date.now(), def: [0, 0], fim: [0, 0], msg: "" };
  const l = V.l, sp = fase(S.paz) < 2 ? 0 : fase(S.paz) === 5 ? 6 : 4; if (sp) { l.fase = "anim"; l.msg = `<b>${b.nome} chegou!</b>`; }
  V.conv = null; janela(null); vai("luta"); V.l = l; V.t = "luta"; pinta(); som("festa"); manda(); if (!sp) { dizVez(); return; }
  depois(() => { l.hp -= sp; l.msg = `<b>${esc(nomeD())} soprou fogo!</b><span>-${sp}</span>`; cena3({ k: "sopro" }); som("bau"); pintaL(); depois(mira, 1900); }, 1300);   // a ajuda do dragão
}
// o que conduz publica a batalha a cada mudança; o outro só desenha o que chegou
function manda(extra) { const l = V.l; if (!l?.conduz) return; const { t0, conduz, ...x } = l; Casa.recado("l", { ...x, seq: ++l.seq, de: dono(), ...extra }); }
const fala2 = (a, x) => { V.cn = (V.cn || 0) + 1; V.cs = [...(V.cs || []), { n: V.cn, b: V.l?.b || V.cb, a, x }].slice(-6); Casa.recado("c" + dono(), V.cs); };
const lento = () => S.jog[V.l.vez].modo === "fig";
const volta = () => lento() ? 2600 : 1500;                 // o marcador vai e vem neste tempo
const zona = () => lento() ? [.2, .36] : [.1, .24];        // meia largura do verde e do amarelo
const ondeMira = () => { const u = ((Date.now() - V.l.t0) % (volta() * 2)) / volta(); return u < 1 ? u : 2 - u; };
let quadroL = 0;
function andaMira() { cancelAnimationFrame(quadroL); const m = $("#mira"); if (!m || !V.l || V.l.fase !== "mira") return; m.style.left = ondeMira() * 100 + "%"; quadroL = requestAnimationFrame(andaMira); }
const dizVez = () => { const l = V.l; if (l && l.vez === dono() && lento()) fala(`${S.jog[l.vez].nome}, sua vez! Toque quando a bolinha estiver no verde.`); };
const cena3 = e => { if (V.l?.conduz) V.l.fx = [...V.l.fx, { n: ++V.l.fn, e }].slice(-5); if (tem3d() && Palco.vivo()) Palco.luta(e); };
function painelL() {
  const l = V.l, j = S.jog[l.vez], b = doBicho(l.i), [z1, z2] = zona();
  if (l.fase === "anim") return `<div class="lmsg">${l.msg}</div>`;
  if (l.fase === "def") return `<h3 class="ct2">${b.nome} vai atacar! Levante o seu escudo.</h3><button class="pad esc2 um ${l.def[dono()] || l.env ? "on" : ""}" data-a="ldef">${ui("escudo")}<span>${l.def[dono()] || l.env ? "Escudo levantado!" : "Defender"}</span></button>`;
  if (l.fase === "junto") return `<h3 class="ct2">${l.i === "apagao" ? "Acendam a estrela! Toquem juntos, cada um no seu." : "Golpe da dupla! Toquem juntos, cada um no seu."}</h3><button class="pad um ${l.env ? "on" : "pulsa"}" data-a="lfim">${cab(dono())}<span>${l.env ? `Esperando ${esc(S.jog[irmao()].nome)}...` : "Agora!"}</span></button>`;
  if (l.vez !== dono() || l.env) return `<div class="lvez">${cab(l.vez)}<h3>${l.env ? "Lá vai!" : `Vez de ${esc(j.nome)}`}</h3></div><p class="ct2">${l.env ? "" : "Torça! Você defende daqui a pouco."}</p>`;
  const cl = GOLPE[j.cls], sb = j.cls === "necro" ? l.sb?.[l.vez]?.length || 0 : -1, gc = !cl || l.cls[l.vez] || !sb;
  return `<div class="lvez">${cab(l.vez)}<h3>Vez de ${esc(j.nome)}</h3></div>
    <div class="mirab" aria-hidden="true"><i style="left:${(.5 - z2) * 100}%;width:${z2 * 200}%;background:#ffd21f"></i><i style="left:${(.5 - z1) * 100}%;width:${z1 * 200}%;background:#4fd873"></i><b id="mira"></b></div>
    <div class="lbt"><button data-a="lgol:0" class="g">${ui("espada")}<span>Golpe</span></button><button data-a="lgol:1" ${l.pode[l.vez] ? "" : "disabled"}>${ui("raio")}<span>Poder</span><em>${l.pode[l.vez]}</em></button>${cl ? `<button data-a="lcls" ${gc ? "disabled" : ""}>${Arte.FIGS.includes(cl[1]) ? fig(cl[1]) : ui(cl[1])}<span>${cl[0]}</span>${sb >= 0 ? `<em>${sb}</em>` : ""}</button>` : `<button disabled>${ui("avatar")}<span>Classe no nível ${S.nivCls}</span></button>`}</div>`;
}
T.luta = () => {
  const l = V.l, b = doBicho(l.i);
  return `<header><button class="sq" data-a="lsai" aria-label="Sair da batalha">${ui("volta")}</button><div class="lhp"><b>${b.nome}</b><div class="barra"><i id="lhp" style="width:${l.hp / l.max * 100}%"></i></div></div><div class="pill" id="lvi" aria-label="Corações">${coracoes()}</div></header>` + nuvens + Arte.viva({ tipo: "luta", mundo: b.w === 2 ? 2 : S.mundo, dr: fase(S.paz) > 1 ? { fase: fase(S.paz), roupa: roupaD() } : 0, id: l.i, a: heroiDe(0), b: heroiDe(1) }, Arte.bicho(l.i), "lcena") + `<div class="painel lp" id="lp">${painelL()}</div>`;
};
const coracoes = () => fig("coracao") + V.l.vidas;
function pintaL() { manda(); const e = $("#lp"); if (!e || !V.l) return; e.innerHTML = painelL(); $("#lhp").style.width = V.l.hp / V.l.max * 100 + "%"; $("#lvi").innerHTML = coracoes(); andaMira(); vivifica(); }
let tl = 0; const depois = (f, ms) => { clearTimeout(tl); const l = V.l; tl = setTimeout(() => { if (V.l === l && V.t === "luta") f(); }, ms); };
function acerta(n, q, cor, forte, msg, ev) {
  const l = V.l; l.hp = Math.max(0, l.hp - n); l.fase = "anim"; l.msg = `<b>${msg}</b>${n ? `<span>-${n}</span>` : ""}`; if (n) cena3({ k: "golpe", q, cor, forte, ...ev }); som(forte ? "bau" : "moeda"); pintaL();
}
function segue() {                                         // passa a vez, a criatura responde depois dos dois
  const l = V.l; l.env = 0; if (!l.hp) { l.hp = 0; l.fase = "junto"; l.fim = [0, 0]; pintaL(); fala(l.i === "apagao" ? "Acendam a estrela! Os dois juntos!" : "Golpe da dupla! Os dois juntos!"); return; }
  if (l.fez[0] && l.fez[1]) {
    l.fez = [0, 0];
    if (l.pula) { l.pula = 0; l.fase = "anim"; l.msg = `<b>${doBicho(l.i).nome} procura e não acha ninguém!</b>`; pintaL(); depois(novaVez, 1500); return; }
    l.fase = "def"; l.def = l.esc ? [1, 1] : [0, 0]; pintaL(); fala("Defendam!"); depois(resolve, l.esc ? 1500 : 7000); return;
  }
  l.vez = 1 - l.vez; mira();
}
function novaVez() { V.l.vez = 1 - V.l.vez; mira(); }
function mira() { V.l.env = 0; V.l.fase = "mira"; V.l.t0 = Date.now(); pintaL(); dizVez(); }
function resolve() {
  const l = V.l, n = 2 - l.def[0] - l.def[1]; clearTimeout(tl); l.fase = "anim"; cena3({ k: "ataca", def: [...l.def] }); l.vidas = Math.max(0, l.vidas - n); som(n ? "erro" : "bau");
  l.msg = l.esc ? "<b>O escudo gigante segurou tudo!</b>" : n ? `<b>${n === 2 ? "Ele acertou os dois!" : `${esc(S.jog[l.def[0] ? 1 : 0].nome)} levou um empurrão!`}</b><span>-${n} ${fig("coracao")}</span>` : "<b>Defesa perfeita!</b>"; l.esc = 0; pintaL();
  depois(l.vidas ? novaVez : perdeu, 1600);
}
function perdeu() { const i = V.l.i; op("luta", i, false); manda({ fase: "fim", v: 0 }); fimL(i, 0); }
function fimL(i, v, novo, ex) {
  if (!v) { V.l = null; vai("ilha"); janela({ k0: "perdeu", id: i }); som("sono"); return; }
  V.l.fase = "anim"; V.l.msg = "<b>Vocês conseguiram!</b>"; const c = V.l.conduz; V.l.conduz = 0; cena3({ k: "golpe", q: 2, cor: "#ffffff", forte: 1 }); setTimeout(() => cena3({ k: "cai" }), 700); pintaL(); som("festa"); confete(40); if (c) V.l.conduz = 0;
  const b = doBicho(i); if (b.w === 2 && novo) { depois(() => { V.l = null; if (b.a === 2) { estrelaCasa(); return; } vai("ilha"); janela({ k0: "prova", id: i, ex }); fala(`Prova ${b.a + 1} vencida! ${b.a ? "Falta só mais uma." : "Faltam duas."}`); confete(30); }, 2600); return; }
  depois(() => { V.l = null; vai("ilha"); janela({ k0: "venceu", id: i, novo, ex }); fala(novo ? `Vocês venceram! ${doBicho(i).nome} agora é amigo da ilha.` : "Vocês venceram!"); confete(30); }, 2600);
}
function venceu() { const i = V.l.i, r = op("luta", i, true), novo = !!r?.novo, ex = r?.ex; V.l.hp = 0; manda({ fase: "fim", v: 1, novo, ex }); fimL(i, 1, novo, ex); }
function acabaL(t) { V.l = null; clearTimeout(tl); if (V.t === "luta") vai("ilha"); aviso(t); }
// toques de cada um, julgados por quem conduz
const TOQUE = {
  gol(p, f, k) {
    const l = V.l; if (l.fase !== "mira" || l.vez !== p || f && !l.pode[p]) return; if (f) l.pode[p]--; l.fez[p] = 1;
    const cura = S.jog[p].cls === "vampiro" && k && l.vidas < VIDAS && (l.sug ||= [0, 0])[p] < SUGA; if (cura) { l.sug[p]++; l.vidas++; }
    acerta((f ? PEDE - 2 : 1) + k, p, f ? "#7ae0ff" : "#ffe23a", f || k === 2, ["Raspou!", "Boa!", "Em cheio!"][k] + (cura ? CURA() : ""), cura && { cura: 1 }); depois(segue, cura ? 1700 : 1500);
  },
  cls(p) {
    const l = V.l, c = S.jog[p].cls; if (l.fase !== "mira" || l.vez !== p || l.cls[p] || !GOLPE[c]) return; const [n, , cor] = GOLPE[c];
    if (c === "necro") { const s = l.sb?.[p]?.[0]; if (!s) return; l.sb[p] = l.sb[p].slice(1); l.fez[p] = 1; acerta(FSOMBRA, p, cor, 1, `A sombra de ${doBicho(s).nome} atacou!`, { k: "sombra", id: s }); depois(segue, 2300); return; }
    l.cls[p] = 1; l.fez[p] = 1;
    if (c === "inventor") { l.vidas = Math.min(VIDAS, l.vidas + 2); acerta(1, p, cor, 0, `${n}: corações de volta!`); }
    else if (c === "guardiao") { l.esc = 1; acerta(2, p, cor, 0, `${n} ligado!`); }
    else if (c === "ninja") { l.pula = 1; acerta(3, p, cor, 0, `${n}!`); }
    else if (c === "vampiro") { const q = l.vidas < VIDAS; if (q) l.vidas++; acerta(4, p, cor, 1, `${n}!${q ? CURA() : ""}`, q && { cura: 1 }); }
    else acerta({ mago: 7, espadachim: 6, arqueiro: 6 }[c], p, cor, 1, `${n}!`);
    depois(segue, 1700);
  },
  def(p) { const l = V.l; if (l.fase !== "def" || l.def[p]) return; l.def[p] = 1; pintaL(); if (l.def[0] && l.def[1]) depois(resolve, 350); },
  fim(p) { const l = V.l; if (l.fase !== "junto") return; l.fim[p] = Date.now(); if (l.fim[0] && l.fim[1] && Math.abs(l.fim[0] - l.fim[1]) < 5000) venceu(); else setTimeout(() => { if (V.l === l && l.fase === "junto" && l.fim[p] && !l.fim[1 - p]) { l.fim[p] = 0; l.env = 0; pintaL(); } }, 5000); },
  sai() { manda({ fase: "saiu" }); acabaL(`${S.jog[irmao()].nome} saiu da batalha. Nada se perdeu.`); },
  vou(p, x) { if (V.conv && x === V.conv.b) lutar(V.conv.i); }, nao() { if (!V.conv) return; const n = S.jog[irmao()].nome; V.conv = null; janela(null); aviso(`${n} não pode agora.`); }
};
const joga = (a, ...x) => { const l = V.l; if (l.conduz) TOQUE[a](dono(), ...x); else { l.env = 1; fala2(a, x); pintaL(); } };
function recado(k, d) {                                    // o que chegou do outro celular
  if (!menino()) return;
  if (k === "c" + irmao()) { for (const c of d) { if (c.b !== (V.l?.conduz ? V.l.b : V.conv?.b)) continue; const w = c.b + ":" + c.n; if ((V.lidos ||= {})[w]) continue; V.lidos[w] = 1; if (V.l?.conduz || V.conv) TOQUE[c.a]?.(irmao(), ...c.x); } return; }
  if (k !== "l" || d.de === dono()) return;
  if (d.fase === "convite") { if (V.t === "adulto" || V.t === "pin" || V.l || V.cb === d.b || !pronta(dono())) return; V.cb = d.b; V.cbi = d.i; if (!["abre", "cria", "voo"].includes(V.t)) { janela({ k0: "convite", id: d.i, b: d.b }); som("festa"); if (S.jog[dono()].modo === "fig") fala(`${S.jog[irmao()].nome} chamou você para uma batalha!`); } return; }
  if (d.fase === "desistiu") { if (V.j?.k0 === "convite") janela(null); return; }
  if (d.b !== V.cb || !V.aceitei) return;
  if (d.fase === "saiu") { V.aceitei = 0; acabaL(`${S.jog[irmao()].nome} saiu da batalha. Nada se perdeu.`); return; }
  const l0 = V.l; if (l0 && d.seq <= l0.seq) return;
  if (!l0) { V.l = { ...d, t0: Date.now(), fn: 0 }; const l = V.l; janela(null); V.t = "luta"; pinta(); V.l = l; som("festa"); }
  const l = V.l, minha = d.fase === "mira" && d.vez === dono() && (l0?.fase !== "mira" || l0?.vez !== d.vez || !l0), fn = l.fn;
  if (d.fase === "fim") { V.aceitei = 0; Object.assign(l, { hp: d.hp, vidas: d.vidas }); fimL(d.i, d.v, d.novo, d.ex); return; }
  Object.assign(l, d, { conduz: 0, env: d.fase === l0?.fase && d.vez === l0?.vez ? (d.fase === "junto" && !d.fim[dono()] ? 0 : l.env) : 0 }); l.fn = fn; if (minha) l.t0 = Date.now();
  d.fx.filter(x => x.n > fn).forEach(x => { l.fn = x.n; if (tem3d() && Palco.vivo()) Palco.luta(x.e); som(x.e.k === "ataca" ? "bau" : x.e.forte ? "bau" : "moeda"); });
  pintaL(); if (minha) dizVez(); else if (d.fase !== l0?.fase && d.fase === "def") fala("Defenda!"); else if (d.fase !== l0?.fase && d.fase === "junto") fala(l.i === "apagao" ? "Acendam a estrela! Toquem juntos!" : "Golpe da dupla! Toquem juntos!");
}
const quem = q => q === "d" ? "Dupla" : esc(S.jog[q].nome);
const recusa = (h, t) => h ? `<p class="rec"><b>${esc(nomeA(h.a))}</b> ${t}. ${quandoH(h.em)}.</p>` : "";
const ADULTO = {
  agora() {
    const es = espera(), pr = premiosLivres(), ped = S.pedidos.filter(x => x.st === "espera");
    const n = agoraMin(), hs = S.brigas.filter(b => b.dia === iso()), e = estadoDia();
    const meia = []; for (let m = Math.floor(n / 30) * 30; m >= S.rot.de * 60; m -= 30) meia.push(m);
    const st = `<h3>${fechado() ? "O dia de hoje já fechou" : `Hoje: ${hm(pazDe(iso(), n))} de paz`}</h3>${barraDia()}<p>${fechado() ? `A contagem volta amanhã às ${S.rot.de}h.` : `Conta sozinha das ${S.rot.de}h às ${rot().ate}h. A meta é ${hm(metaMin())}.`}</p>
      ${fechado() || n < S.rot.de * 60 ? "" : `<div class="lin">${B("ad:briga", "Teve briga agora", "r p")}${meia.length ? B("ad:cedo", "Foi mais cedo", "b p") : ""}</div>${V.cedo && meia.length ? `<div class="lin"><select id="hb" aria-label="Hora da briga">${meia.map(m => `<option value="${m}">${hr(m)}</option>`).join("")}</select><button class="btn p" style="flex:none;width:auto" data-a="ad:brigah">Registrar</button></div>` : ""}`}
      ${hs.map(b => `<div class="lin" style="border-top:2px solid #e3e9f2;padding-top:10px"><span style="flex:1"><b>Briga às ${hr(b.min)}</b><br>Registrada por ${esc(nomeA(b.a || 0))}<br>${b.dup ? "Parece a mesma que a do outro adulto. Por enquanto, conta uma só." : `Desconta ${hm(tira(b))}`}${b.pazes ? ", com as pazes feitas" : ""}</span>${fechado() ? "" : `<button class="btn b p" style="width:auto;flex:none" data-a="ad:desfaz:${b.id}">Desfazer</button>`}</div>${b.dup && !fechado() ? `<div class="lin">${B("ad:dupm:" + b.id, "É a mesma", "p")}${B("ad:dupd:" + b.id, "Foram duas", "b p")}</div>` : ""}`).join("")}
      ${dorme0() ? B("ad:acorda", "Acordar o dragão agora", "b p") : ""}${B("ad:teste", "Testar o fim do dia", "b p")}`;
    const guia = [0, 1].every(q => !pronta(q)) ? `<div class="cx"><h3>Antes de chamar os meninos</h3><p>Confira as <b>Missões</b> e os <b>Prêmios</b> nas abas acima e libere a <b>Carta</b>. Depois, no celular de cada um, eles tocam no próprio nome, criam o PIN e escolhem herói, visual e apelido.</p></div>`
      : S.jog.some(j => j.ok && !j.pin && !j.xp) ? `<div class="cx"><h3>Os heróis já foram escolhidos</h3><p>Se foi você, no teste, recomece com os meninos: cada um escolhe o seu, e missões, prêmios e carta ficam.</p>${B("recomeca", "Recomeçar com os meninos", "p")}</div>` : "";
    const c = S.pai, av = !c?.ok ? `<div class="cx" style="background:#fff6d8;border-color:#ffc62b"><h3>A abertura para ${esc(eles())} está pronta</h3><p>Leia a carta, mude o que quiser e libere. Antes disso eles não veem nada.</p>${B("aba:carta", ui("carta") + "Ler a carta", "p")}</div>` : "";
    return guia + av + `<div class="cx">${st}</div><div class="cx"><h3>${es.length ? `${es.length} ${es.length > 1 ? "missões esperando" : "missão esperando"}` : "Nenhuma missão esperando"}</h3>${es.map(f => `<div style="border-top:2px solid #e3e9f2;padding-top:10px" class="col"><div class="lin">${fig(f.ic)}<div style="flex:1"><b>${esc(f.t)}</b><br>${quem(f.q)}</div></div>${recusa(recusaM(f), "já disse ainda não")}<div class="lin">${B("ad:ok:" + f.id, ui("ok") + "Aprovar", "v p")}${B("ad:nao:" + f.id, "Ainda não", "b p")}</div></div>`).join("")}${es.length > 1 ? B("ad:todas", "Aprovar todas", "p") : ""}</div>
      ${ped.length ? `<div class="cx"><h3>Prêmio comprado com moedas</h3>${ped.map(x => `<div style="border-top:2px solid #e3e9f2;padding-top:10px" class="col"><div><b>${esc(x.t)}</b><br>${quem(x.q)}, ${x.p} moedas</div>${recusa(recusaP(x), "já recusou este prêmio")}<div class="lin">${B("ad:pdeu:" + x.id, "Entreguei", "v p")}${B("ad:pvolta:" + x.id, "Devolver moedas", "b p")}</div></div>`).join("")}</div>` : ""}
      ${pr.length || livresD().length ? `<div class="cx"><h3>Prêmio para entregar</h3>${livresD().map(f => `<div class="lin"><span style="flex:1"><b>${esc(preD(f))}</b><br>${f === 5 ? "Eles venceram a aventura final" : `Prêmio do dragão ${Arte.FASES[f]}`}</span><button class="btn v p" style="width:auto;flex:none" data-a="ad:deu:D${f}">Entreguei</button></div>`).join("")}${pr.map(k => `<div class="lin"><span style="flex:1">${esc(S.premios[k])}</span><button class="btn v p" style="width:auto;flex:none" data-a="ad:deu:${k}">Entreguei</button></div>`).join("")}</div>` : ""}
      ${ordem().some(noCofre) ? `<div class="cx"><h3>Cofre da dupla: ${S.cofre} moedas</h3><p>Alguém guardou sem querer? Devolva para quem colocou.</p>${ordem().filter(noCofre).map(p => { const m = noCofre(p), l = [m]; for (let k = Math.ceil(m / 5) * 5 - 5; k > 0; k -= 5) l.push(k); return `<div style="border-top:2px solid #e3e9f2;padding-top:10px" class="col"><div><b>${esc(S.jog[p].nome)}</b> tem ${m} no cofre</div><div class="lin"><select id="dv-${p}" style="width:92px;flex:none" aria-label="Quantas moedas devolver para ${esc(S.jog[p].nome)}">${l.map(k => `<option>${k}</option>`).join("")}</select>${B("devolve:" + p, "Devolver", "p")}</div></div>`; }).join("")}</div>` : ""}
      <div class="cx"><h3>Viu um gesto legal entre eles?</h3><p>Mande um baú surpresa com 3 cristais para a dupla.</p>${B("ad:gesto", fig("coracao") + "Mandar baú", "p")}</div>${historico()}`;
  },
  missoes() {
    const bloco = q => `<div class="cx"><h3>${quem(q)}</h3>${S.missoes.filter(m => m.q === q).map(m => `<div class="ed ms"><button class="fbt" data-a="fig:${m.id}" aria-label="Trocar a figura">${fig(m.ic)}</button><input id="mt-${m.id}" aria-label="Missão" data-c="mt:${m.id}" maxlength="60" value="${esc(m.t)}"><select id="mc-${m.id}" aria-label="Valor" data-c="mc:${m.id}">${[5, 10, 15, 20].map(c => `<option ${c === m.c ? "selected" : ""}>${c}</option>`).join("")}</select>${V.figde === m.id ? `<div class="figsel">${Arte.FIGS.map(i => `<button data-a="figok:${m.id}:${i}" aria-label="${i}">${fig(i)}</button>`).join("")}</div>` : ""}<button class="apaga" data-a="mx:${m.id}">Tirar esta missão</button></div>`).join("")}${B("mais:" + q, "Nova missão", "b p")}</div>`;
    return `<p class="peq">As missões voltam todo dia. O número é quanto cada uma vale: moedas nas individuais, cristais nas da dupla.</p>` + bloco(0) + bloco(1) + bloco("d");
  },
  premios() {
    const ks = Object.keys(S.premios).map(Number).sort((a, b) => a - b);
    return `<div class="cx dcx"><h3>Prêmios do dragão</h3><p>Os maiores do jogo, um por fase. Só os dias de paz liberam, e o do Lendário vem com a aventura final. Até agora: ${S.paz} ${S.paz === 1 ? "dia" : "dias"} de paz. Deixe em branco a fase sem prêmio.</p>${[1, 2, 3, 4, 5].map(f => `<label class="cp" for="prd-${f}">${Arte.FASES[f]}, ${FASE[f]} ${f > 1 ? "dias" : "dia"} de paz${S.entregues["D" + f] ? " (entregue)" : ""}<input id="prd-${f}" data-c="prd:${f}" maxlength="60" value="${esc(S.premioD[f] || "")}"></label>`).join("")}${B("j:caminho", "Ver o que cada fase libera", "b p")}</div>
    <p class="peq">Prêmios menores, de nível: a dupla ganha junta, conforme junta cristais. As moedas ficam para o avatar deles e os enfeites da ilha. Hoje está no nível ${nivel(S.total)}.</p><div class="cx">${ks.map(k => `<label class="cp" for="pr-${k}">Nível ${k}${S.entregues[k] ? " (entregue)" : ""}<input id="pr-${k}" data-c="pr:${k}" maxlength="60" value="${esc(S.premios[k])}"></label>`).join("")}${B("mais:pr", "Mais um nível", "b p")}</div>${VENDE ? `<div class="cx"><h3>Prêmios comprados com moedas</h3><p>Eles compram na loja e você entrega. Os da dupla saem do cofre dos dois.</p>${S.reais.map(r => `<div class="ed lg"><input id="rt-${r.id}" aria-label="Prêmio" data-c="rt:${r.id}" maxlength="60" value="${esc(r.t)}"><select id="rp-${r.id}" aria-label="Preço" data-c="rp:${r.id}">${[...new Set([20, 40, 60, 80, 100, 130, 160, 200, 220, 260, 320, 400, 500, r.p])].sort((a, b) => a - b).map(c => `<option ${c === r.p ? "selected" : ""}>${c}</option>`).join("")}</select><select id="rq-${r.id}" class="qm" aria-label="Para quem" data-c="rq:${r.id}"><option value="i" ${r.q === "i" ? "selected" : ""}>Para cada um</option><option value="d" ${r.q === "d" ? "selected" : ""}>Da dupla</option></select><button class="apaga" data-a="rx:${r.id}">Tirar</button></div>`).join("")}${B("mais:rl", "Novo prêmio", "b p")}</div>` : ""}`;
  },
  carta() {
    const c = S.pai || paiNovo();
    return `<div class="cx"><h3>Abertura</h3><p>Quando cada um abre o jogo no próprio celular pela primeira vez, a ilha aparece, chama os dois pelo nome e mostra esta carta. Onde estiver {nomes}, entram os dois, trocando a ordem a cada dia.</p>
      <label class="cp" for="pa-de">Quem assina<input id="pa-de" data-c="pde" maxlength="24" value="${esc(c.de)}" placeholder="Papai"></label><label class="cp" for="pa-mu">O que a ilha conta<textarea id="pa-mu" data-c="pmu" rows="2" maxlength="160">${esc(c.mundo)}</textarea></label><label class="cp" for="pa-ca">Carta<textarea id="pa-ca" data-c="pca" rows="6" maxlength="400" placeholder="Escreva com as suas palavras">${esc(c.carta)}</textarea></label>
      <div class="lin">${B("ver", "Ver como fica", "b p")}${c.ok ? B("", ui("ok") + "Liberada", "v p", "disabled") : B("libera", "Liberar para eles", "v p")}</div>${c.ok ? `<p>${c.vistoP.every(Boolean) ? "Os dois já viram a abertura." : c.vistoP.some(Boolean) ? `${esc(S.jog[c.vistoP[0] ? 0 : 1].nome)} já viu. Falta ${esc(S.jog[c.vistoP[0] ? 1 : 0].nome)}.` : "Aparece no celular de cada um, antes de escolher o herói."}</p>${c.vistoP.some(Boolean) ? B("denovo", "Mostrar outra vez", "b p") : ""}` : ""}</div>
      <div class="cx"><h3>Cartas surpresa</h3><p>Chegam uma vez cada, com um baú de 10 cristais. Deixe em branco a que não quiser. Só valem depois de liberar a abertura.</p>${MARCOS.map(([k, n]) => `<label class="cp" for="pm-${k}">${n}${c.vistos[k] ? " (já chegou)" : ""}<textarea id="pm-${k}" data-c="pm:${k}" rows="3" maxlength="240">${esc(c.marcos[k] || "")}</textarea></label>`).join("")}</div>`;
  },
  ajustes() {
    const op = (l, v, f) => l.map(n => `<option value="${n}" ${n === v ? "selected" : ""}>${f(n)}</option>`).join(""), r = rot(), lista = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    const ads = `<div class="cx"><h3>Adultos</h3><p>Cada um entra com o seu PIN. Os dois podem mudar as mesmas coisas, e o jogo anota quem decidiu.</p>${[0, 1].map(a => `<label class="cp" for="nad-${a}">Como aparece<input id="nad-${a}" data-c="nad:${a}" maxlength="12" value="${esc(S.adt[a].n)}"></label>${a === V.ad ? B("novopin:" + a, "Trocar o meu PIN", "b p") : pinDe(a) ? B("novopin:" + a, `${esc(nomeA(a))} esqueceu? Criar outro PIN`, "b p") : B("novopin:" + a, `Criar PIN: ${esc(nomeA(a))}`, "p")}`).join("")}</div>`;
    return ads + `<div class="cx"><h3>Dia de paz</h3><p>A paz conta sozinha neste horário. No fim, o dragão cresce se o dia bateu a meta.</p><label class="cp" for="rde">Começa às<select id="rde" data-c="rde">${op(lista(5, 12), r.de, n => n + "h")}</select></label><label class="cp" for="rate">Termina às<select id="rate" data-c="rate">${op(lista(17, 23), r.ate, n => n + "h")}</select></label><label class="cp" for="rmeta">Meta de paz no dia<select id="rmeta" data-c="rmeta">${op(lista(1, r.ate - r.de), metaMin() / 60, n => n + (n > 1 ? " horas" : " hora"))}</select></label><label class="cp" for="rbriga">Cada briga desconta<select id="rbriga" data-c="rbriga">${op([15, 30, 60, 90, 120], r.briga, hm)}</select></label><p class="peq">Se fizerem as pazes, metade desse tempo volta.</p></div>
      <div class="cx"><h3>Mundo novo</h3><p>O dragão leva os dois ao Reino dos Cristais, com construções e criaturas próprias. A ilha continua, e eles vão e voltam.</p><label class="cp" for="abm">Abre quando o dragão for<select id="abm" data-c="abm">${op([2, 3, 4, 5], S.abreMundo, n => `${Arte.FASES[n]} (${FASE[n]} dias de paz)`)}</select></label>${B("previa:", "Ver uma prévia", "b p")}</div>
      <div class="cx"><h3>Batalhas</h3><p>Os dois juntos contra criaturas inventadas, em 1 ou 2 minutos. Perder não tira nada.</p><label class="cp" for="nlut">Batalhas por dia<select id="nlut" data-c="nlut">${op([0, 1, 2, 3, 5], S.lutas, n => n ? String(n) : "Desligadas")}</select></label><p class="peq">A cada ${CADA} aumentos da ilha, entra mais uma por dia.${S.lutas && aumentos() ? ` Até agora: ${aumentos()} ${aumentos() > 1 ? "aumentos" : "aumento"}, ${porDia()} batalha${porDia() > 1 ? "s" : ""} por dia.` : ""}</p></div>
      <div class="cx"><h3>Classes</h3><label class="cp" for="ncls">Liberar no nível<select id="ncls" data-c="ncls">${[1, 2, 3, 4, 5, 6, 8].map(n => `<option ${n === S.nivCls ? "selected" : ""}>${n}</option>`).join("")}</select></label><label class="cp" for="dcls">Tempo entre as trocas<select id="dcls" data-c="dcls">${[1, 3, 7, 14, 30].map(n => `<option value="${n}" ${n === S.diasCls ? "selected" : ""}>${n} ${n > 1 ? "dias" : "dia"}</option>`).join("")}</select></label>${B("ad:troca", "Deixar trocar agora", "b p")}</div>
      <div class="cx"><h3>Jogadores</h3>${[0, 1].map(p => `${pronta(p) ? `<p><b>${esc(S.jog[p].nome)}</b><br>Herói e apelido, a troca é no celular de cada um, em Avatar.</p>` : `<label class="cp" for="an-${p}">Nome<input id="an-${p}" data-c="an:${p}" maxlength="12" value="${esc(S.jog[p].nome)}"></label><p>Ainda não escolheu o herói.</p>`}<label class="cp" for="am-${p}">Jeito de jogar<select id="am-${p}" data-c="am:${p}"><option value="fig" ${S.jog[p].modo === "fig" ? "selected" : ""}>Figuras e voz</option><option value="txt" ${S.jog[p].modo === "txt" ? "selected" : ""}>Texto e números</option></select></label><p>${S.jog[p].pin ? `PIN: ${V.vepin === p ? `<b>${S.jog[p].pin}</b>` : "criado"}` : "PIN: criado na primeira vez que a aba for aberta."}</p>${S.jog[p].pin ? `<div class="lin">${B("ad:vepin:" + p, V.vepin === p ? "Esconder PIN" : "Ver PIN", "b p")}${B("ad:tirapin:" + p, "Criar outro PIN", "b p")}</div>` : ""}`).join("")}${S.dragao ? `<p>Dragão: <b>${esc(S.dragao)}</b></p>${B("outronomed", "Deixar os dois trocarem o nome", "b p")}` : ""}</div><div class="cx"><h3>Movimento</h3><p>${diz3d()}</p><label class="cp" for="mov">Animações<select id="mov" data-c="mov">${[["auto", "Como o celular pedir"], ["tudo", "Completas"], ["calmo", "Calmas"]].map(([k, n]) => `<option value="${k}" ${mov() === k ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
      <div class="cx"><h3>Celulares da família</h3><p>${Casa.M.online ? "Ligado ao banco agora." : "Sem conexão agora. O que for feito aqui sobe quando voltar."}${Casa.pend ? ` Falta subir: ${Casa.pend}.` : ""}</p><p>Este celular é de <b>${esc(dono() > 1 ? nomeA(dono() - 2) : S.jog[dono()].nome)}</b>.</p>${V.trd ? `<div class="lin">${B("trocadono2", "Trocar mesmo", "r p")}${B("trocadono0", "Cancelar", "b p")}</div>` : B("trocadono", "Este celular mudou de dono", "b p")}<p>Código da família: ${V.vercod ? `<b class="codv">${Casa.cod.replace(/(.{4})(.{4})(.{4})/, "$1-$2-$3")}</b>` : "guardado neste celular"}</p>${B("vercod", V.vercod ? "Esconder o código" : "Ver o código", "b p")}<label class="cp" for="copia">Cópia do progresso<textarea id="copia" rows="3" placeholder="Toque em Gerar cópia, ou cole uma cópia aqui"></textarea></label><div class="lin">${B("copia", "Gerar cópia", "b p")}${B("volta", "Usar a colada", "b p")}</div></div>
      <div class="cx"><h3>Recomeçar com os meninos</h3><p>Zera heróis, moedas, ilha e dragão em todos os celulares. Missões, prêmios, carta e ajustes ficam.</p>${B("recomeca", "Recomeçar", "b p")}</div>`;
  }
};

// ---------- janelas ----------
const J = {
  poupa: () => "",
  caminho() {
    const f = fase(S.paz), eu = menino() && prontos();
    return `${Arte.viva({ tipo: "dragao", fase: f, roupa: roupaD(), modo: "pulo" }, Arte.dragao(f), "gr")}<h2>${S.dragao.trim() ? `O caminho de ${esc(S.dragao)}` : "O caminho do dragão"}</h2><p>${S.paz ? `${S.paz} ${S.paz > 1 ? "dias" : "dia"} de paz até agora. ` : ""}Só os dias de paz fazem ele crescer. Dia com briga não tira nada.</p>
      <div class="fases">${[1, 2, 3, 4, 5].map(n => { const ok = n <= f, prox = n === f + 1; return `<div class="fs ${ok ? "ok" : prox ? "prox" : ""}">${Arte.dragao(n)}<div><small>${Arte.FASES[n]}${ok ? "" : `: ${prox ? falta(FASE[n] - S.paz).toLowerCase() : `${FASE[n]} dias de paz`}`}</small>${preD(n) ? `<strong>${ui("trofeu")}${esc(preD(n))}</strong>` : ""}${LIBERA(n).map(([t, d, a, bt]) => `<b>${esc(t)}</b><span>${esc(d)}</span>${a && (ok && eu && !(a === "voo" && dorme0()) || a === "final" && adulto()) ? `<button class="btn p" data-a="j:${a}">${adulto() ? "Ver como é" : a === "voo" && S.mundo ? "Voltar para a ilha" : bt}</button>` : ""}`).join("")}<em>${ui("cristal")}+${n * 10}</em></div>${ok ? ui("ok") : ""}</div>`; }).join("")}</div>
      ${f === 5 ? `<p>Depois do Lendário, cada ${ESTRELA} dias de paz acendem uma estrela nova e dão 40 cristais.</p>` : ""}<button class="btn b p" data-a="dizcam">${ui("som")}Ouvir</button>${B("fecha", "Fechar", "b p")}`;
  },
  cores() {
    const c = V.cp || S.corD || "orig", f = Math.max(1, fase(S.paz)), r = [...roupaD().filter(x => !x.startsWith("cr_")), ...(c === "orig" ? [] : ["cr_" + c])], igual = c === (S.corD || "orig");
    return `${Arte.viva({ tipo: "dragao", fase: f, roupa: r, modo: "pulo" }, Arte.dragao(f), "gr")}<h2>${Arte.DCORES.find(x => x[0] === c)[1]}</h2><div class="cores qt">${Arte.DCORES.map(([k, n, t]) => `<button data-a="cp:${k}" style="background:${t}" class="${k === c ? "on" : ""}" aria-label="${n}"></button>`).join("")}</div>${igual ? "<p>Esta é a cor dele agora.</p>" : `<p>Só visual. ${conf()}</p>${duo("cord:" + c)}`}${B("fecha", "Fechar", "b p")}`;
  },
  final() {
    const b = chefe(), ab = fase(S.paz) === 5, fim = S.fin > 2;
    return `${fim ? `<img class="ft gr" src="img/estrela.webp" alt="">` : Arte.viva({ tipo: "bicho", id: b.id }, Arte.bicho(b.id), "gr n1")}<h2>${fim ? "A estrela de vocês está acesa" : "A Estrela da Dupla"}</h2><p>${esc(finalDiz())}</p><div class="tri gde">${[0, 1, 2].map(k => `<u class="${k < S.fin ? "on" : k === S.fin && ab ? "vez" : ""}"></u>`).join("")}</div>
      ${preD(5) ? `<p>${fim ? "Prêmio" : "Prêmio de verdade no fim"}: <b>${esc(preD(5))}</b></p>` : ""}${!ab && !adulto() ? `<p>${falta(FASE[5] - S.paz)}.</p>` : ""}
      ${ab && !fim ? dorme0() ? `<p><b>${esc(nomeD())} está descansando. Façam as pazes para ele acordar.</b></p>` : prontos() ? duo("luta:" + b.id) : "" : ""}<button class="btn b p" data-a="dizcam">${ui("som")}Ouvir</button>${B("fecha", ab && !fim && menino() ? "Agora não" : "Fechar", "b p")}`;
  },
  prova(o) { const b = doBicho(o.id); return `${Arte.viva({ tipo: "bicho", id: b.id }, Arte.bicho(b.id), "gr n1")}<h2>Prova ${b.a + 1} vencida!</h2><p>${b.nome} abriu o caminho para ${esc(eles())}. ${b.a ? "Falta só a última." : "Faltam duas."} Dá para continuar agora ou outro dia.</p>${dizColhe(b.id, o.ex)}<div class="tri gde">${[0, 1, 2].map(k => `<u class="${k <= b.a ? "on" : ""}"></u>`).join("")}</div>${B("j:final", "Ver a próxima prova", "pulsa")}${B("fecha", "Voltar para a ilha", "b p")}`; },
  estrela: () => `<img class="ft gr" src="img/estrela.webp" alt=""><h2>${esc(eles())} acenderam a Estrela da Dupla!</h2><p>Ela fica no céu da ilha para sempre. Só acendeu porque vocês dois chegaram até aqui juntos.</p>${preD(5) ? `<p>Prêmio liberado: <b>${esc(preD(5))}</b>. Mostrem para um adulto.</p>` : ""}${B("fecha", "Ver a estrela", "pulsa")}`,
  recomeca: () => `<h2>Recomeçar com os meninos?</h2><p>Heróis, apelidos, PINs deles, moedas, cristais, dragão e ilha voltam ao começo, e cada um faz as próprias escolhas.</p><p><b>Ficam:</b> missões, prêmios, carta, horários e o PIN dos adultos.</p>${B("recomeca2", "Recomeçar com eles", "r")}${B("fecha", "Cancelar", "b p")}`,
  nomed: () => `${Arte.viva({ tipo: "dragao", fase: fase(S.paz) }, Arte.dragao(fase(S.paz)), "gr")}<h2>Que nome vai ter o dragão?</h2><label class="cp" for="nd">Combinem juntos<input id="nd" data-c="nd" maxlength="14" value="${esc(V.nd || "")}" autocomplete="off"></label>${duo("nomed")}${B("fecha", "Agora não", "b p")}`,
  novopin() { const { a, n1 } = V.np, eu = a === V.ad; return `<h2>${n1 ? "Digite de novo" : `${esc(nomeA(a))}, crie seu PIN`}</h2><p>${n1 ? "Os mesmos 4 números, para confirmar." : `${eu ? "" : "Passe o celular para quem vai usar este PIN. "}São 4 números só seus. Não use a senha do celular nem do banco.`}</p>${teclaNP()}${B("fecha", "Cancelar", "b p")}`; },
  mesma(o) { const b = S.brigas.find(x => x.id === o.b); return `<h2>É a mesma briga?</h2><p><b>${esc(nomeA(b.a || 0))}</b> já registrou uma briga às ${hr(b.min)}. A sua é das ${hr(o.min)}.</p>${B("ad:mesma", "É a mesma, não contar de novo")}${B(`ad:outra:${o.min}:${o.b}`, "Foi outra, registrar", "r p")}${B("fecha", "Cancelar", "b p")}`; },
  negou(o) { const m = o.c === "ok2", x = (m ? S.feitas : S.pedidos).find(i => i.id === o.id), h = m ? recusaM(x) : recusaP(x); return `<h2>${esc(nomeA(h.a))} já disse não</h2><p><b>${esc(x.t)}</b>, ${quem(x.q)}. ${quandoH(h.em)}, ${esc(nomeA(h.a))} ${m ? "respondeu ainda não" : "recusou e devolveu as moedas"}.</p>${B("fecha", "Deixar como está")}${B(`ad:${o.c}:${o.id}`, m ? "Aprovar mesmo assim" : "Entregar mesmo assim", "b p")}`; },
  missao(o) {
    const m = S.missoes.find(x => x.id === o.id), d = daMissao(m), dup = m.q === "d";
    const quanto = `<p class="lin" style="justify-content:center">${ui(dup ? "cristal" : "moeda")}<b style="font-size:20px">${m.c}</b></p>`;
    return `${fig(m.ic, "gr")}<h2>${esc(m.t)}</h2>${d ? `<p>${d.st === "ok" ? "Missão feita hoje. Amanhã ela volta." : "Boa! Agora um adulto confere e manda o baú."}</p>` : quanto}
      <button class="btn b p" data-a="diz:${m.id}">${ui("som")}Ouvir</button>${d ? B("fecha", "Voltar") : dup ? `<p><b>${conf()}</b></p>${duo("dupla:" + m.id)}${B("fecha", "Ainda não", "b p")}` : B("fiz:" + m.id, ui("ok") + "Fiz!", "v") + B("fecha", "Ainda não", "b p")}`;
  },
  voo: () => `${Arte.viva({ tipo: "dragao", fase: Math.max(1, fase(S.paz)), roupa: roupaD(), modo: "pulo" }, Arte.dragao(Math.max(1, fase(S.paz))), "gr")}<h2>${S.mundo ? "Voltar para a ilha?" : "Voar para o Reino dos Cristais?"}</h2><p>Nada se perde, e dá para ir e voltar quando quiserem. <b>${conf()}</b></p>${duo("voo")}${B("fecha", "Agora não", "b p")}`,
  chegou: () => `${Arte.viva({ tipo: "peca", id: "palacio" }, Arte.peca("palacio"), "gr n1")}<h2>Bem-vindos ao Reino dos Cristais!</h2><p>${esc(eles())}, a paz de vocês trouxe todo mundo até aqui. Tem construções e criaturas que não existem na ilha.</p>${B("fecha", "Explorar", "pulsa")}`,
  mundo(o) { const h = { ...(prontos() ? { a: heroiDe(0), b: heroiDe(1) } : { a: { hero: "nilo", rar: 1, on: {} }, b: { hero: "brasa", rar: 1, on: {} } }), roupa: roupaD(), nomes: nomes() }; return `<div class="${o.v ? "voo" : "n1"} prv">${o.v ? Arte.viva({ tipo: "voo", ...h, fase: 3, para: 1 }, Arte.dragao(3), "gr") : Arte.viva({ tipo: "ilha", ...h, fase: Math.max(3, fase(S.paz)), mundo: 1, tam: 3, built: Arte.BASE.filter(b => b.w === 1).map(b => b.id), amigos: Arte.BICHOS.filter(b => b.w === 1).map(b => b.id) }, Arte.peca("palacio"), "gr")}</div><p class="selo" style="background:var(--navy2);margin:0 auto">Prévia: nada foi salvo</p><h2>Reino dos Cristais</h2><p>${o.v ? "A viagem dura uns 6 segundos." : "Assim fica quando tudo estiver construído. Eles chegam com o lugar vazio."}</p>${B(o.v ? "previa:" : "previa:1", o.v ? "Ver o reino" : "Ver a viagem", "p")}${B("fecha", "Fechar a prévia", "b p")}`; },
  convite(o) { const b = doBicho(o.id); return `${Arte.viva({ tipo: "bicho", id: b.id }, Arte.bicho(b.id), "gr")}<h2>${esc(S.jog[irmao()].nome)} chamou você!</h2><p>${b.w === 2 ? `Aventura final, prova ${b.a + 1}: ` : ""}${b.nome} ${S.album.includes(o.id) ? "quer treinar com vocês" : b.d}. Vamos juntos?</p>${B("vou", "Vou!", "v pulsa")}${B("naovou", "Agora não", "b p")}`; },
  esperal: () => `<h2>Preparando a batalha...</h2>`,
  prop(o) { const x = S.props.find(q => q.id === o.id); if (!x) return `<h2>Esse pedido já foi resolvido</h2>${B("fecha", "Fechar")}`; const o2 = Arte.BASE.find(b => b.id === x.i); return `${x.f === "cord" ? Arte.viva({ tipo: "dragao", fase: Math.max(1, fase(S.paz)), roupa: [...roupaD().filter(r => !r.startsWith("cr_")), ...(x.i === "orig" ? [] : ["cr_" + x.i])], modo: "pulo" }, Arte.dragao(Math.max(1, fase(S.paz))), "gr") : o2 ? Arte.viva({ tipo: "peca", id: o2.id }, Arte.peca(o2.id), "gr") : cab(x.de)}<h2>Pedido de ${esc(S.jog[x.de].nome)}</h2><p>${esc(S.jog[x.de].nome)} ${PEDE_[x.f](x.i)}</p>${B("sim:" + x.id, x.f === "dupla" ? "Foi sim!" : "Topo!", "v")}${B("naop:" + x.id, x.f === "dupla" ? "Ainda não" : "Agora não", "b p")}`; },
  luta(o) { const b = doBicho(o.id), am = S.album.includes(o.id); return `${Arte.viva({ tipo: "bicho", id: b.id }, Arte.bicho(b.id), "gr")}<h2>${am ? `${b.nome} quer treinar!` : `${b.nome} ${b.d}!`}</h2><p>Só dá para vencer com os dois, cada um no seu celular. Missões feitas hoje dão raios de poder. Se perderem, nada se perde.</p>${duo("luta:" + b.id)}${B("fecha", "Agora não", "b p")}`; },
  venceu(o) { const b = doBicho(o.id); return `${Arte.viva({ tipo: "bicho", id: b.id }, Arte.bicho(b.id), "gr")}<h2>${o.novo ? `${b.nome} virou amigo!` : "Que treino!"}</h2><p>${o.novo ? `${esc(eles())} defenderam a ilha. Agora ele mora com vocês.` : `Já são ${S.vit} vitórias da dupla.`}</p>${dizColhe(b.id, o.ex)}${B("fecha", "Continuar")}`; },
  perdeu(o) { const b = doBicho(o.id); return `${Arte.viva({ tipo: "bicho", id: b.id }, Arte.bicho(b.id), "gr")}<h2>${b.w === 2 ? `${b.nome} venceu desta vez` : `${b.nome} escapou por pouco`}</h2><p>Nada se perdeu. Cada missão feita vira um raio de poder para a próxima.</p>${B("fecha", "Continuar")}`; },
  expande() { const k = terra().tam + 1, [n, p] = areas()[k], l = daqui(Arte.BASE).filter(b => b.a === k); return `<div class="lin" style="justify-content:center">${l.map(b => Arte.peca(b.id)).join("").replace(/class="ft /g, 'style="height:120px;width:48%" class="ft ')}</div><h2>${n}</h2><p>A ilha cresce e abre ${l.map(b => b.nome.toLowerCase()).join(" e ")}.</p>${paraMais() === 1 ? `<p><b>E vocês ganham uma batalha a mais por dia.</b></p>` : ""}<p>Custa ${p} cristais. <b>${conf()}</b></p>${duo("expande")}${B("fecha", "Agora não", "b p")}`; },
  melhora(o) { const b = Arte.BASE.find(x => x.id === o.id), n = (terra().niv[b.id] || 1) + 1; return `${Arte.viva({ tipo: "peca", id: b.id, n }, Arte.peca(b.id), "gr")}<h2>${b.nome}: nível ${n}</h2><p>Custa ${custoMelhora(b)} cristais. <b>${conf()}</b></p>${duo("melhora:" + b.id)}${B("fecha", "Agora não", "b p")}`; },
  fimdia: () => `${Arte.viva({ tipo: "dragao", fase: Math.min(5, fase(S.paz) + 1), roupa: roupaD(), modo: "pulo" }, Arte.dragao(Math.min(5, fase(S.paz) + 1)), "gr")}<p class="selo" style="background:var(--navy2);margin:0 auto">Teste: nada foi salvo</p><h2>Hoje foi um dia de paz!</h2><p>Os meninos veem isto no fim do dia, quando ele bate a meta. Ganham ${doPaz()} cristais para a dupla e 10 moedas para cada um, e o dragão chega mais perto da próxima fase.</p>${B("fecha", "Fechar o teste")}`,
  pazes(o) {
    if (o.e === 1) return `<h2>Como vocês querem fazer as pazes?</h2><div class="figs">${[["coracao", "Pedir desculpa"], ["maos", "Um toque de mão"], ["estrela", "Dizer uma coisa legal"], ["blocos", "Consertar juntos"]].map(([i, t]) => `<button class="fg" style="min-height:120px" data-a="jeito">${fig(i)}<span>${t}</span></button>`).join("")}</div>`;
    if (o.e === 2) return `${fig("maos", "gr")}<h2>Fizeram as pazes?</h2><p>${conf()}</p>${duo("pazes")}${B("fecha", "Fechar", "b p")}`;
    return `<h2>Primeiro, respirem juntos</h2>${bolha()}<h3 id="rt">Prontos?</h3>`;
  },
  respirar: () => `<h2>Respirem com ${esc(nomeD())}</h2>${bolha()}<h3 id="rt">Prontos?</h3>`,
  obra(o) { const b = Arte.BASE.find(x => x.id === o.id); return `${Arte.viva({ tipo: "peca", id: b.id }, Arte.peca(b.id), "gr")}<h2>${b.nome}</h2><p>Enfeita ${S.mundo ? "o reino" : "a ilha"} para vocês dois. Custa ${b.p} cristais. <b>${conf()}</b></p>${duo("obra:" + b.id)}${B("fecha", "Agora não", "b p")}`; },
  novoitem(o) { const i = Arte.ITENS.find(x => x.id === o.id); return `${Arte.viva({ tipo: "heroi", ...heroiDe(V.q), modo: jeito(V.q) }, itemFoto(V.q, i), "gr")}<h2>${i.nome} é seu!</h2>${B("fecha", "Continuar")}`; },
  duo(o) { const d = Arte.DUO.find(x => x.id === o.id); const f = Math.max(1, fase(S.paz)); return `${d.id.startsWith("dr_") ? Arte.viva({ tipo: "dragao", fase: f, roupa: [...roupaD(), d.id], modo: "pulo" }, `<img class="ft" src="img/u-${d.id}.webp" alt="">`, "gr") : Arte.viva({ tipo: "peca", id: d.id }, Arte.peca(d.id), "gr")}<h2>${d.nome}</h2><p>${d.id.startsWith("dr_") ? "O dragão usa sempre." : "Enfeita a ilha."} Só visual. Custa ${d.p} moedas do cofre. <b>${conf()}</b></p>${duo("duo:" + d.id)}${B("fecha", "Agora não", "b p")}`; },
  real(o) { const r = S.reais.find(x => x.id === o.id), d = r.q === "d"; return `${fig("estrela", "gr")}<h2>${esc(r.t)}</h2><p>Custa ${r.p} moedas${d ? " do cofre" : ""}. Depois é só mostrar para um adulto.</p>${d ? `<p><b>${conf()}</b></p>${duo("real:" + r.id)}` : B(`real:${V.q}:${r.id}`, ui("ok") + "Quero!", "v")}${B("fecha", "Agora não", "b p")}`; },
  premio(o) {
    const f = {
      feito: () => `${ui("ok", "gr")}<h2>${esc(S.jog[irmao()]?.nome || "")} topou!</h2><p><b>${FEZ[o.f] || "Combinado"}</b></p>`,
      naoquis: () => `<h2>${esc(S.jog[1 - o.p].nome)} disse agora não</h2><p>Nada foi gasto. Vocês podem conversar e pedir de novo.</p>`,
      classe: () => `${ui("avatar", "gr")}<h2>${esc(S.jog[o.p].nome)}, escolha sua classe!</h2><p>Mago, espadachim, ninja, arqueiro, inventor, guardião, necromante ou vampiro. Cada uma muda o visual e dá uma habilidade.</p>${B("avatar:" + o.p, "Ver as classes", "pulsa")}`,
      bau: () => `${ui("bau", "gr")}<h2>${esc(o.b.t)}</h2><div class="lin" style="justify-content:center;font-size:24px">${o.b.c ? ui("moeda") + `<b>+${o.b.c}</b>` : ""}${ui("cristal")}<b>+${o.b.g}</b></div>${(o.b.n || []).map(x => `<p><b>${esc(x)}</b></p>`).join("")}`,
      carta: () => `${ui("carta", "gr")}<h2>Uma carta para ${esc(eles())}</h2><p class="gd">${esc(poe(S.pai.marcos[o.m])).replace(/\n/g, "<br>")}</p><b>${esc(S.pai.de)}</b><p>Tem um baú de presente na ilha.</p>`,
      paz: () => `${Arte.viva({ tipo: "dragao", fase: fase(S.paz), roupa: roupaD(), modo: "pulo" }, Arte.dragao(fase(S.paz)), "gr")}<h2>${quando(o.dia)} foi um dia de paz!</h2><p>${esc(eles())} tiveram ${hm(o.m)} de paz. ${o.g} cristais para a dupla e 10 moedas para cada um.</p>${(o.mais || []).map(x => `<p><b>${esc(x)}</b></p>`).join("")}`,
      dragao: () => `${Arte.viva({ tipo: "dragao", fase: o.f, roupa: roupaD(), modo: "pulo" }, Arte.dragao(o.f), "gr")}<h2>${o.f === 1 ? `${esc(nomeD())} nasceu!` : `${esc(nomeD())} cresceu!`}</h2><p>Nova fase: ${Arte.FASES[o.f]}.</p>${o.f < 5 && preD(o.f) ? `<p class="ganhou">${ui("trofeu")}<span>Prêmio de verdade liberado:<b>${esc(preD(o.f))}</b>Mostrem para um adulto.</span></p>` : ""}<div class="fases"><div class="fs ok"><div>${LIBERA(o.f).map(([t, d]) => `<b>${esc(t)}</b><span>${esc(d)}</span>`).join("")}<em>${ui("cristal")}Baú na ilha: +${o.f * 10}</em></div></div></div>${B("j:" + (o.f === 5 ? "final" : "caminho"), o.f === 5 ? "Ver a aventura final" : "Ver o caminho dele", "p")}`,
      estrela: () => `<img class="ft gr" src="img/estrela.webp" alt=""><h2>Uma estrela nova no céu!</h2><p>Mais ${ESTRELA} dias de paz. Tem um baú de 40 cristais na ilha.</p>`,
      nivel: () => `${ui("trofeu", "gr")}<h2>A dupla chegou ao nível ${o.n}!</h2><p>${S.premios[o.n] ? `Prêmio liberado: <b>${esc(S.premios[o.n])}</b>. Mostrem para um adulto.` : "Continuem assim."}</p>`,
      heroi: () => `${Arte.viva({ tipo: "heroi", ...heroiDe(o.p), modo: jeito(o.p) }, Arte.heroi(S.jog[o.p].hero, rar(S.jog[o.p]), S.jog[o.p].on, "", cara(o.p)), "gr")}<h2>${esc(S.jog[o.p].nome)} subiu para o nível ${o.n}!</h2>${o.r ? `<p>Nova armadura: <span class="selo" style="background:${Arte.RAR[rar(S.jog[o.p])]}">${RARN[rar(S.jog[o.p])]}</span></p>` : ""}`
    };
    return f[o.k]() + B("fecha", "Continuar");
  }
};
const bolha = () => `<div class="resp" id="bolha">${Arte.dragao(Math.max(1, fase(S.paz)), false)}</div>`;
let rt = 0;
function respira(fim) {
  clearTimeout(rt); let i = 0;
  const passo = () => {
    const b = $("#bolha"), t = $("#rt"); if (!b) return;
    if (i === 6) { fim(); return; }
    const in_ = i % 2 === 0, w = in_ ? "Puxem o ar" : "Soltem o ar";
    b.classList.toggle("in", in_); t.textContent = w; fala(w); i++; rt = setTimeout(passo, 3800);
  };
  rt = setTimeout(passo, 900);
}
function janela(o) { clearTimeout(rt); if (V.t !== "seg") V.sg = null; V.j = o; if (!o && V.conv) { Casa.recado("l", { fase: "desistiu", b: V.conv.b, de: dono(), seq: 0 }); V.conv = null; } pintaJ(); if (o && ["respirar", "pazes"].includes(o.k0) && !o.e) respira(() => o.k0 === "pazes" ? janela({ k0: "pazes", e: 1 }) : (janela(null), aviso("Muito bem. Podem continuar."))); }
function pintaJ() { let h = ""; if (V.j) try { h = `<div class="jan">${J[V.j.k0](V.j)}</div>`; } catch { V.j = null; } jan.innerHTML = h; tela.inert = !!V.j; vivifica(); if (V.j) jan.querySelector("button")?.focus({ preventScroll: true }); }
function proxima() {
  if (V.quieto || V.j || ["adulto", "pin", "capa", "pronto", "abre", "luta", "voo", "cria", "seg", "dono"].includes(V.t) || Casa.dono === null) return;
  while (festas.length) {
    const f = festas[0], meu = f.p === undefined || f.p === dono(); if (f.k === "naoquis" ? f.p === dono() : adulto() ? ["paz", "dragao", "nivel", "estrela"].includes(f.k) : meu && f.k !== "feito") break;
    if (f.k === "feito" && menino()) { festas.shift(); if (f.f === "voo") { if (Casa.agora() - f.em < 90e3) { voa(f.v); return; } continue; } festas.unshift(f); break; }
    festas.shift();
  }
  if (!festas.length) { const x = menino() && S.props.find(q => q.de !== dono() && !(V.vistoP2 ||= {})[q.id]); if (x) { V.vistoP2[x.id] = 1; janela({ k0: "prop", id: x.id }); som("moeda"); if (S.jog[dono()].modo === "fig") fala(`${S.jog[x.de].nome} fez um pedido para você.`); } return; }
  const f = festas.shift(); if (f.k === "feito" && ["duo", "obra", "melhora"].includes(f.f)) V.novo = f.i; janela({ k0: "premio", ...f }); som("festa"); confete(26);
  if (f.k === "classe" && S.jog[f.p].modo === "fig") fala(`${S.jog[f.p].nome}, escolha sua classe!`);
  if (f.k === "carta") fala(poe(S.pai.marcos[f.m]));
}
function aviso(t) { $(".avisa")?.remove(); const e = document.createElement("div"); e.className = "avisa"; e.setAttribute("role", "status"); e.textContent = t; app.append(e); setTimeout(() => e.remove(), 2600); }
function confete(n, x = 50, y = 45) {
  if (calmo()) return;
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i"), a = Math.random() * 6.3, d = 90 + Math.random() * 190; e.className = "vo";
    e.style.cssText = `left:${x}%;top:${y}%;background:${["#ffd21f", "#22d3ee", "#ff4f5e", "#4fd873", "#fff"][i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 720}deg`;
    app.append(e); setTimeout(() => e.remove(), 1150);
  }
}

// ---------- 3D: liga a cena que está na tela e troca os retratos por fotos com os acessórios ----------
let letras = false;                                       // espera a letra do jogo, para o nome na placa sair igual
const tem3d = () => { try { return letras && !!Palco; } catch { return false; } };
const mov = () => { try { return localStorage.getItem(CH + "-mov") || "auto"; } catch { return "auto"; } };
const calmo = () => mov() === "calmo" || mov() === "auto" && !!matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function aplicaMov() { document.documentElement.classList.toggle("calmo", calmo()); try { Palco.calma(calmo()); } catch { } }
function diz3d() { try { const e = Palco.estado(); return e.quadros ? `Os bonecos em 3D funcionam neste celular.${e.quedas ? ` O celular fechou o 3D ${e.quedas} ${e.quedas > 1 ? "vezes" : "vez"} e ele voltou.` : ""}${calmo() && mov() === "auto" ? " O celular pede menos movimento, então as animações estão calmas." : ""}` : `Os bonecos em 3D não abriram neste celular, e aparecem figuras simples com movimento.${Palco.erro ? " Motivo: " + esc(String(Palco.erro).split("\n")[0].slice(0, 90)) : ""}`; } catch { return "Os bonecos em 3D ainda não carregaram."; } }
const fotos = {}; let fila = [], ft = 0;
function vivifica() {
  if (!tem3d()) return;
  const e = jan.querySelector("[data-v]") || (V.j && jan.querySelector("[data-f]") ? null : tela.querySelector("[data-v]"));
  if (e && !e.classList.contains("vivo")) Palco.mostra(e, JSON.parse(e.dataset.v));
  app.querySelectorAll("img[data-f]").forEach(i => { const k = i.dataset.f; if (fotos[k]) i.src = fotos[k]; else if (fotos[k] === undefined && !fila.includes(k)) fila.push(k); });
  if (fila.length && !ft) ft = setTimeout(revela, 80);
}
function revela() {
  ft = 0; const k = fila.shift(); if (!k) return;
  const q = [...app.querySelectorAll("img[data-f]")].filter(i => i.dataset.f === k);
  if (q.length) { fotos[k] = Palco.foto(JSON.parse(k), ...(k.includes('"cabeca"') && k.includes('"tipo":"cabeca"') ? [260, 247] : [])); if (fotos[k]) q.forEach(i => { i.src = fotos[k]; }); }
  if (fila.length) ft = setTimeout(revela, 30);
}
let abriu3 = 0; const abre3 = () => { if (abriu3) return; abriu3 = 1; Promise.race([document.fonts?.load?.('900 60px Rubik') || 0, new Promise(r => setTimeout(r, 1500))]).catch(() => { }).then(() => { letras = true; try { Palco.caiu = () => { if (!document.hidden) vivifica(); }; } catch { abriu3 = 0; setTimeout(abre3, 1500); } aplicaMov(); vivifica(); }); };
if (document.readyState === "complete") abre3(); else addEventListener("load", abre3);
setTimeout(abre3, 5000);                                  // se o aviso de página pronta não vier
app.addEventListener("click", e => {                      // tocar em um herói ou no dragão faz ele comemorar
  const c = e.target.closest?.(".cena.vivo"); if (!c || !tem3d()) return;
  const b = c.getBoundingClientRect(), q = Palco.toca((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
  if (V.t === "avatar" || V.t === "luta" || V.t === "voo") return;
  if (V.t[0] === "h" && !V.j) { som("moeda"); const jt = jeito(+V.t[1]); V.dance = jt; Palco.mostra(c, { ...JSON.parse(c.dataset.v), modo: jt }); setTimeout(() => { V.dance = ""; const n = tela.querySelector(".cena.vivo"); if (n && V.t[0] === "h") Palco.mostra(n, JSON.parse(n.dataset.v)); }, 2300); return; }
  if (q === -1 || dorme0()) return; Palco.festa(q, q === "d" ? "" : jeito(q)); som("moeda"); if (S.pronto && V.t === "ilha") fala(q === "d" ? `Oi, ${eles()}!` : `Oi, ${S.jog[q].nome}!`);
});

// ---------- desenhar e ouvir toques ----------
let ult = "";
function pinta() {
  const r = tela.querySelector(".rola")?.scrollTop || 0, onde = V.t + V.aba + V.passo + (V.cat || "") + (V.sub || "") + (V.av || "");
  { const c = Arte.DCORES.find(x => x[0] === S.corD); app.style.setProperty("--dr", c ? `hue-rotate(${c[3] - (fase(S.paz) === 5 ? 45 : 170)}deg)${S.corD === "noite" ? " brightness(.6)" : ""}` : "none"); }
  app.className = V.t === "adulto" ? "adt" : V.t === "voo" ? "rox" : V.t === "luta" && V.l && doBicho(V.l.i).w === 2 ? "cristal ceu" : V.t === "ilha" && dorme0() ? "noite" : S.pronto && S.mundo && ["ilha", "luta", "base", "capa"].includes(V.t) ? "cristal" : (V.t === "h0" || V.t === "h1" ? S.jog[+V.t[1]].modo : ["loja", "avatar"].includes(V.t) ? S.jog[V.q].modo : "") === "txt" ? "escuro" : "";
  tela.innerHTML = T[V.t]();
  if (onde === ult) { const n = tela.querySelector(".rola"); if (n) n.scrollTop = r; }
  ult = onde; V.novo = "";
  if (!V.j) vivifica();
  if (V.t === "luta") andaMira();
  proxima();
}
// cada um só abre a própria aba: fora dela, o PIN é pedido de novo. É combinado entre irmãos, não cofre de verdade
const donoDe = t => t === "h0" ? 0 : t === "h1" ? 1 : ["loja", "avatar", "cria"].includes(t) ? V.q : t === "abre" && !V.previa ? V.abreP : -1;
const vejo = p => Casa.dono !== p;                       // em celular que não é dele, a aba só se olha
const vai = t => {
  if (t !== "luta") V.l = null; const p = donoDe(t); V.pin = ""; V.zera = V.figde = ""; V.sg = null;
  if (p >= 0 && vejo(p)) { if (t[0] !== "h") t = "h" + p; }
  else if (["h0", "h1", "loja", "avatar"].includes(t)) {   // primeira vez dele: a abertura e, depois, as escolhas
    if (S.pai?.ok && !S.pai.vistoP[p]) { V.abreP = p; V.previa = 0; V.passo = 0; t = "abre"; } else if (!pronta(p)) { V.q = p; V.passo = 0; V.ap = null; t = "cria"; }
  }
  V.t = t; pinta(); if (t === "abre") { som("festa"); falaAbre(); } else if (t === "cria") A.ouvecr();
};
function pede(p, ok) { V.sg = { p, v: "", n1: "", ok }; }
const dizSeg = () => { const j = S.jog[V.sg.p]; if (j.modo === "fig") fala(j.pin ? `${j.nome}, digite os seus 4 números.` : `${j.nome}, escolha 4 números só seus.`); };
const oi = p => { const j = S.jog[p]; if ((V.oi ||= {})[p]) return; V.oi[p] = 1; fala(j.modo === "fig" ? `Oi, ${j.nome}! Toque em uma figura para ouvir a missão.` : `Oi, ${j.nome}!`); };
let toque = Date.now(); const OCIOSO_AD = 5 * 60e3;
const J_ = p => S.jog[p], itemDe = i => Arte.ITENS.find(x => x.id === i);
const gastaCofre = n => { const d = S.cofreDe; S.cofre -= n; const b = Math.min(d[1], n - Math.min(d[0], Math.ceil(n / 2))), a = Math.min(d[0], n - b); S.cofreDe = [d[0] - a, d[1] - b]; };   // compra da dupla: metade de cada um, até onde cada um tem
const noCofre = p => Math.min(S.cofreDe[p], S.cofre);
const CORE = {   // decisões da dupla: só acontecem depois do sim dos dois
  dupla(m) { const x = S.missoes.find(q => q.id === m); if (!x || daMissao(x)) return false; faz(x); },
  pazes() { const l = semPazes(); if (!l.length && !dorme0()) return false; const antes = pazDe(iso()); S.sono = null; l.forEach(b => b.pazes = true); return { g: Math.round(pazDe(iso()) - antes) }; },
  duo(d) { const x = Arte.DUO.find(i => i.id === d); if (!x || S.cofre < x.p || S.duo.includes(d)) return false; gastaCofre(x.p); S.duo.push(d); },
  real(i) { const x = S.reais.find(q => q.id === i); if (!x || S.cofre < x.p) return false; gastaCofre(x.p); S.pedidos.push({ id: id(), q: "d", t: x.t, p: x.p, st: "espera", dia: hoje() }); },
  voo() { if (!S.mundo && !podeVoar()) return false; const de = S.mundo, novo = !de && !S.mundos[1]; if (novo) { S.mundos[1] = { tam: 0, base: [], niv: {} }; S.baus.push({ id: id(), q: "d", g: 40, c: 0, t: "Presente do Reino dos Cristais" }); } S.mundo = de ? 0 : 1; return { de, novo }; },
  expande() { const w = terra(), a = areas()[w.tam + 1]; if (!a || S.gemas < a[1]) return false; S.gemas -= a[1]; w.tam++; },
  melhora(i) { const b = Arte.BASE.find(x => x.id === i), n = terra().niv[i] || 1; if (!b || !terra().base.includes(i) || n > 2) return false; const p = custoMelhora(b); if (S.gemas < p) return false; S.gemas -= p; terra().niv[i] = n + 1; },
  obra(b) { const p = Arte.BASE.find(x => x.id === b); if (!p || (p.w || 0) !== S.mundo || S.gemas < p.p || terra().base.includes(b)) return false; S.gemas -= p.p; terra().base.push(b); },
  cord(c) { if (fase(S.paz) < 1 || !Arte.DCORES.some(x => x[0] === c) || S.corD === (c === "orig" ? "" : c)) return false; S.corD = c === "orig" ? "" : c; },
  nomed(n) { S.dragao = String(n).trim().slice(0, 14); }
};
const decide = (f, i) => { const v = CORE[f]?.(i); if (v === false || !CORE[f]) return false; if (C.d !== Casa.dono) festeja({ k: "feito", f, i, v: v || {}, em: agora() }); return v || {}; };
const doOutroA = h => h && h.a !== C.a;
const OPS = {
  importa(novo_, fuso, forca) { if (S.pronto && !forca) return false; const p = S.pin, a = S.adt, era = S.pronto; S = norma(novo_); if (era) { S.pin = p; S.adt = a; } S.fuso = fuso || S.fuso; S.props = []; if (!S.baus.length && !S.total) S.baus = [boasVindas()]; },
  recomeca() { const o = S; S = norma({ pronto: true, fuso: o.fuso, pin: o.pin, adt: o.adt, missoes: o.missoes, premios: o.premios, premioD: o.premioD, reais: o.reais, rot: o.rot, nivCls: o.nivCls, diasCls: o.diasCls, abreMundo: o.abreMundo, lutas: o.lutas, pai: o.pai && { ...o.pai, visto: false, vistoP: [0, 0], vistos: {} }, jog: o.jog.map(j => ({ nome: j.nome, modo: j.modo })), ultDia: soma(iso(), agoraMin() >= rot().ate * 60 ? 0 : -1) }); S.baus = [boasVindas()]; },
  fuso(z) { if (S.fuso === z) return false; S.fuso = z; }, dias() { return fechaDias(); },
  // adultos
  briga(min, sabe) {
    if (fechado() || agoraMin() < min) { anota("briga", { min, tarde: 1 }); return; }   // chegou depois do fim do dia: fica só anotada
    const p = parecidaDe(min, C.a), dup = p && !(sabe || []).includes(p.id) ? p.id : 0; briga(min, C.a, dup); anota("briga", { min });
  },
  mesma(i) { const b = S.brigas.find(x => x.id === i && x.dup); if (!b) return false; S.brigas = S.brigas.filter(x => x !== b); anota("mesma", { min: b.min }); },
  duas(i) { const b = S.brigas.find(x => x.id === i && x.dup); if (!b) return false; delete b.dup; anota("duas", { min: b.min }); },
  desfaz(i) { const b = S.brigas.find(x => x.id === i); if (!b) return false; S.brigas = S.brigas.filter(x => x !== b && x.dup !== i); S.sono = null; anota("desfez", { min: b.min, de: b.a || 0 }); if (b.esc) { const p = [0, 1].find(q => J_(q).cls === "guardiao"); if (p !== undefined) J_(p).hab.on = "guardiao"; } },
  acorda() { S.sono = null; }, gesto() { S.baus.push({ id: id(), q: "d", g: 3, c: 0, t: "Um adulto viu um gesto legal de vocês" }); anota("gesto"); },
  ok(i, sabe) { const f = S.feitas.find(x => x.id === i); if (!f || f.st !== "espera") { return false; } const h = recusaM(f); if (doOutroA(h) && sabe !== h.em) return false; aprova(f); anota("ok", { t: f.t, q: f.q, m: f.m }); },
  nao(i) { const f = S.feitas.find(x => x.id === i); if (!f || f.st !== "espera") return false; S.feitas = S.feitas.filter(x => x !== f); anota("nao", { t: f.t, q: f.q, m: f.m }); },
  deu(k) { const d = String(k)[0] === "D" ? +String(k)[1] : 0; if (S.entregues[k] || d && !livresD().includes(d)) return false; S.entregues[k] = true; anota("deu", { t: d ? preD(d) : S.premios[k] }); },
  pdeu(i, sabe) { const x = S.pedidos.find(q => q.id === i); if (!x || x.st !== "espera") return false; const h = recusaP(x); if (doOutroA(h) && sabe !== h.em) return false; x.st = "ok"; anota("pdeu", { t: x.t, q: x.q }); },
  pnao(i) { const x = S.pedidos.find(q => q.id === i); if (!x || x.st !== "espera") return false; if (x.q === "d") { S.cofre += x.p; S.cofreDe = [S.cofreDe[0] + Math.ceil(x.p / 2), S.cofreDe[1] + Math.floor(x.p / 2)]; } else J_(x.q).moedas += x.p; S.pedidos = S.pedidos.filter(o => o !== x); anota("pnao", { t: x.t, q: x.q }); },
  trocacls() { S.jog.forEach(j => j.clsEm = 0); }, tirapin(p) { J_(p).pin = ""; },
  pinad(a, v) { if (a) S.adt[1].pin = v; else S.pin = v; anota("pin", { de: a }); }, pinj(p, v) { J_(p).pin = v; },
  mnova(q) { const m = { id: id(), q, t: "", ic: "estrela", c: 5 }; S.missoes.push(m); return m.id; }, mfig(i, f) { const m = S.missoes.find(x => x.id === i); if (!m) return false; m.ic = f; }, mx(i) { S.missoes = S.missoes.filter(m => m.id !== i); },
  rnovo() { const x = { id: id(), t: "", p: 60, q: "i" }; S.reais.push(x); return x.id; }, rx(i) { S.reais = S.reais.filter(x => x.id !== i); },
  prnovo() { const k = Math.max(1, ...Object.keys(S.premios).map(Number)) + 1; S.premios[k] = "Prêmio surpresa"; return k; },
  libera() { if (!S.pai?.carta.trim()) return false; S.pai.ok = true; }, denovo() { S.pai.vistoP = [0, 0]; }, outronomed() { S.dragao = ""; },
  campo(c, i, v) {
    const m = c[0] === "m" && S.missoes.find(x => x.id === i), x = c[0] === "r" && S.reais.find(q => q.id === i);
    if (c === "mt" && m) m.t = v; else if (c === "mc" && m) m.c = +v; else if (c === "pr") S.premios[i] = v; else if (c === "rt" && x) x.t = v; else if (c === "rp" && x) x.p = +v; else if (c === "rq" && x) x.q = v;
    else if (["pde", "pca", "pmu", "pm"].includes(c)) { S.pai ||= paiNovo(); if (c === "pde") S.pai.de = v; else if (c === "pca") S.pai.carta = v; else if (c === "pmu") S.pai.mundo = v; else S.pai.marcos[i] = v; }
    else if (c === "prd") S.premioD[i] = v; else if (c === "abm") S.abreMundo = +v; else if (c === "nlut") S.lutas = +v; else if (c === "ncls") S.nivCls = +v; else if (c === "dcls") S.diasCls = +v;
    else if (c === "rde") S.rot.de = +v; else if (c === "rate") { S.rot.ate = +v; if (iso() >= REGRA.dia) S.rot.escA = 1; } else if (c === "rmeta") { S.rot.meta = +v; if (iso() >= REGRA.dia) S.rot.esc = 1; } else if (c === "rbriga") S.rot.briga = +v;
    else if (c === "nad") S.adt[i].n = v; else if (c === "an") { if (!v.trim()) return false; J_(i).nome = v; } else if (c === "am") J_(i).modo = v; else return false;
    if (c === "rde" || c === "rate") S.rot.meta = Math.min(S.rot.meta, rot().ate - S.rot.de);
  },
  // cada menino, no celular dele
  viu(p) { S.pai.visto = true; S.pai.vistoP[p] = 1; }, heroi(p, h) { if (J_(1 - p).hero === h) return false; J_(p).hero = h; },
  vis(p, k, v) { const j = J_(p); j.vis ||= {}; if (k === "nada") delete j.vis[j.hero]; else j.vis[j.hero] = { ...j.vis[j.hero], [k]: k === "corte" ? v : "#" + v }; },
  entrou(p, n) { const j = J_(p); if (!j.hero) return false; if (n?.trim()) j.nome = n.trim().slice(0, 12); j.ok = true; },
  faz(m) { const x = S.missoes.find(q => q.id === m); if (!x || x.q === "d" || daMissao(x)) return false; faz(x); },
  bau(i) { const b = S.baus.find(x => x.id === i); if (!b) return false; abre(b); return b; },
  vira(p, i) { if (!podeClasse(p) || faltaTroca(p)) return false; const j = J_(p); j.cls = i; j.clsEm = agora(); j.clsCor = ""; j.chapeu = true; j.hab.on = ""; ["cabeca", "mao", "costas"].forEach(k => delete j.on[k]); },
  cor(p, c) { J_(p).clsCor = "#" + c; }, chapeu(p, v) { J_(p).chapeu = v; }, tira(p) { const o = J_(p).on; J_(p).on = o.festa ? { festa: o.festa } : {}; },
  hab(p) { const j = J_(p), c = classe(p); if (!c || c.auto || j.hab.dia === hoje() || j.hab.on) return false; j.hab = { dia: hoje(), on: c.id }; },
  poupa(p, n) { const j = J_(p); if (!(n > 0) || j.moedas < n) return false; j.moedas -= n; S.cofre += n; S.cofreDe[p] += n; },
  devolve(p, n) { if (!(n > 0) || !(n <= noCofre(p))) return false; S.cofre -= n; S.cofreDe[p] -= n; J_(p).moedas += n; anota("dev", { n, q: p }); },
  real(p, i) { const j = J_(p), x = S.reais.find(q => q.id === i); if (!x || j.moedas < x.p) return false; j.moedas -= x.p; S.pedidos.push({ id: id(), q: p, t: x.t, p: x.p, st: "espera", dia: hoje() }); },
  usa(p, i, v) { const j = J_(p), it = itemDe(i); if (!j.itens.includes(i)) return false; if (v) j.on[it.slot] = i; else delete j.on[it.slot]; },
  compra(p, i) { const j = J_(p), it = itemDe(i); if (!it || j.moedas < it.p || j.itens.includes(i)) return false; j.moedas -= it.p; j.itens.push(i); j.on[it.slot] = i; },
  // a dupla: um pede, o outro responde
  propoe(f, i) {
    const de = C.d, tem = S.props.find(x => x.f === f && x.i === i); if (de !== 0 && de !== 1) return false;
    if (tem) { if (tem.de === de) return false; S.props = S.props.filter(x => x !== tem); return decide(f, i); }   // os dois pediram a mesma coisa: já é o sim
    S.props = [...S.props.filter(x => !(x.f === f && x.de === de)), { id: id(), f, i, de, t: agora() }].slice(-12); return { pediu: 1 };
  },
  sim(i) { const x = S.props.find(q => q.id === i); if (!x || C.d !== 1 - x.de) return false; S.props = S.props.filter(q => q !== x); return decide(x.f, x.i); },
  naop(i) { const x = S.props.find(q => q.id === i); if (!x || C.d !== 1 - x.de) return false; S.props = S.props.filter(q => q !== x); festeja({ k: "naoquis", f: x.f, i: x.i, p: x.de }); },
  cancelap(i) { const n = S.props.length; S.props = S.props.filter(q => q.id !== i || q.de !== C.d); return S.props.length !== n && undefined; },
  luta(i, v) {
    const b = doBicho(i); if (b?.w === 2) {                // aventura final: cada prova vale uma vez, e não gasta as batalhas do dia
      if (!v || fase(S.paz) < 5 || S.fin !== b.a) return {}; S.fin++; S.baus.push({ id: id(), q: "d", g: [40, 60, 100][b.a], c: 0, t: b.a === 2 ? "Presente da Estrela da Dupla" : `Presente da prova ${b.a + 1}` }); return { novo: true, ex: colhe(i) };
    }
    S.luta = { dia: iso(), n: lutasHoje() + 1 }; if (!v) return {}; S.vit++; const novo = !S.album.includes(i); if (novo) S.album.push(i); return { novo, ex: colhe(i) }; }
};
// o que cada pedido diz para o outro
const PEDE_ = { dupla: i => `diz que vocês fizeram juntos: <b>${esc(S.missoes.find(x => x.id === i)?.t || "a missão")}</b>. Foi isso mesmo?`, pazes: () => "quer fazer as pazes com você.", duo: i => `quer comprar com o cofre: <b>${Arte.DUO.find(x => x.id === i)?.nome}</b>.`, real: i => `quer comprar com o cofre: <b>${esc(S.reais.find(x => x.id === i)?.t || "o prêmio")}</b>.`, voo: () => S.mundo ? "quer voar de volta para a ilha." : "quer voar para o Reino dos Cristais.", expande: () => `quer aumentar: <b>${areas()[terra().tam + 1]?.[0] || "a ilha"}</b>.`, melhora: i => `quer melhorar: <b>${Arte.BASE.find(x => x.id === i)?.nome}</b>.`, obra: i => `quer construir: <b>${Arte.BASE.find(x => x.id === i)?.nome}</b>.`, nomed: i => `quer chamar o dragão de <b>${esc(i)}</b>.`, cord: i => `quer pintar ${esc(oD())} de <b>${Arte.DCORES.find(x => x[0] === i)?.[1]}</b>.` };
const finalDiz = () => S.fin > 2 ? `${eles()} venceram as três provas juntos.` : S.fin === 2 ? "Só falta o Apagão. Ele guardou a estrela de vocês na barriga, e só os dois juntos conseguem acender de novo." : S.fin === 1 ? "O Cometão deixou vocês passarem. Agora o Nebulão esconde o caminho." : "O Apagão levou a estrela de vocês para o Céu das Estrelas. Só um dragão Lendário voa tão alto. São três provas, e se perderem uma, é só tentar de novo.";
const FEZ = { dupla: "Missão da dupla feita", pazes: "Pazes feitas", duo: "Compra feita", real: "Prêmio comprado", expande: "A ilha cresceu", melhora: "Melhoria pronta", obra: "Construção pronta", nomed: "O dragão tem nome", cord: "O dragão está de cor nova" };
function depoisDoSim(f, i, v) {                           // a festa de uma decisão, no celular de cada um
  if (f === "voo") { voa(v); return; } som(f === "pazes" || f === "expande" || f === "nomed" ? "festa" : "bau"); confete(26); V.cp = "";
  if (f === "cord") setTimeout(() => { try { Palco.festa("d"); } catch { } }, 200);
  aviso(f === "pazes" ? v.g > 0 ? `Pazes feitas! ${hm(v.g)} de paz voltaram.` : "Pazes feitas!" : f === "nomed" ? `O nome dele é ${S.dragao}!` : f === "expande" && S.lutas && aumentos() % CADA === 0 ? `A ilha cresceu! Agora são ${porDia()} batalhas por dia.` : FEZ[f] + "!");
  if (["duo", "obra", "melhora"].includes(f)) V.novo = i; V.cresce = f === "expande" ? 1 : 0; if (["duo", "obra", "melhora", "expande", "pazes", "nomed", "cord"].includes(f)) vai("ilha"); else pinta(); V.cresce = 0;
}
function voa({ de, novo }) {
  janela(null); som("festa"); V.vd = de; vai("voo"); fala(de ? "De volta para casa!" : `Segurem firme! ${nomeD()} vai voar!`);
  setTimeout(() => { if (V.t !== "voo") return; V.cresce = 1; vai("ilha"); V.cresce = 0; confete(40); if (novo) { janela({ k0: "chegou" }); fala("Vocês chegaram ao Reino dos Cristais!"); } else aviso(S.mundo ? "Reino dos Cristais" : "De volta à ilha!"); }, 6600);
}
function estrelaCasa() {                                  // o fim da aventura: os dois voltam no dragão, com a estrela
  janela(null); som("festa"); V.vd = 0; V.vf = 1; vai("voo"); fala("Vocês conseguiram! Levando a estrela para casa!");
  setTimeout(() => { V.vf = 0; if (V.t !== "voo") return; V.cresce = 1; vai("ilha"); V.cresce = 0; janela({ k0: "estrela" }); som("festa"); confete(60); fala(`${eles()}, a estrela de vocês está acesa!`); }, 6600);
}
const boasVindas = () => ({ id: id(), q: "d", g: 10, c: 10, t: "Boas-vindas à ilha" });   // já dá para construir a bandeira e comprar algo no primeiro dia
let td = 0; const dança = m => { clearTimeout(td); V.dance = m; pinta(); td = setTimeout(() => { V.dance = ""; if (["cria", "avatar", "loja"].includes(V.t) && !V.j) pinta(); }, 2300); };
const A = {
  t: t => { som("toque"); vai(t); if (donoDe(t) >= 0 && V.t === t) oi(donoDe(t)); },
  mudo() { mudo.v = !mudo.v; try { localStorage.setItem(CH + "-mudo", mudo.v ? "1" : "0"); if (mudo.v) speechSynthesis.cancel(); } catch { } pinta(); som("toque"); },
  jogar() { som("festa"); entra(); },
  abre() {
    som("toque"); if (V.passo < 2) { V.passo++; pinta(); falaAbre(); return; }
    V.passo = 0; if (V.previa) { V.previa = 0; vai("adulto"); return; }
    const p = V.abreP; op("viu", p); som("festa"); vai("h" + p); confete(30);
  },
  ver() { descarrega(); if (!S.pai?.carta) { aviso("Escreva a carta primeiro."); return; } V.previa = 1; abertura(); },
  libera() { descarrega(); if (op("libera") === false) { som("erro"); aviso("Escreva a carta antes de liberar."); return; } som("bau"); aviso("Liberada. Aparece no celular de cada um."); pinta(); },
  denovo() { op("denovo"); aviso("Aparece de novo no celular de cada um."); pinta(); },
  modo(p, m) { S.jog[p].modo = m; som("toque"); pinta(); },
  passo() {                                               // fim do preparo do adulto: o rascunho vira o primeiro registro da família
    som("moeda"); if (!S.missoes.length) { S.jog.forEach((j, q) => PADRAO[j.modo].forEach(([t, ic, c]) => S.missoes.push({ id: id(), q, t, ic, c }))); PADRAO.duo.forEach(([t, ic, c]) => S.missoes.push({ id: id(), q: "d", t, ic, c })); }
    S.ultDia = soma(iso(), agoraMin() >= rot().ate * 60 ? 0 : -1); S.pronto = true; const x = JSON.parse(JSON.stringify(S)); S = norma({}); if (op("importa", x, meuFuso) === false) { naoDeu(); return; }
    Casa.deQuem(2); V.ad = V.quem = 0; V.aba = "agora"; vai("adulto");
  },
  traz() {                                                // progresso da versão anterior
    const s = leCopia($("#copia0").value); if (!s) { som("erro"); aviso("Essa cópia não serviu. Cole o texto inteiro."); return; } const p = S.pin; S = norma(s); S.pin = p; S.adt[1].pin = ""; som("bau"); aviso("Progresso encontrado. Confira os nomes e continue."); pinta();
  },
  async codigo() {
    const c = ($("#cod")?.value || "").replace(/[^0-9a-z]/gi, ""); if (c.length !== 12) { som("erro"); aviso("O código tem 12 letras e números."); return; }
    V.espera = 1; pinta(); let ok = null; try { ok = await Casa.entra(c); } catch { } V.espera = 0; if (!ok) { som("erro"); aviso(ok === null ? "Sem conexão com o banco. Tente de novo." : "Esse código não foi encontrado."); } else som("festa"); pinta();
  },
  segue() { try { localStorage.setItem(CH + "-web", "1"); } catch { } V.web = 1; pinta(); },
  async instala() { const e = V.inst; if (!e) return; V.inst = null; e.prompt(); try { await e.userChoice; } catch { } pinta(); },
  dequem(q) {                                             // de quem é este celular: perguntado uma vez só
    q = +q; som("toque"); if (q < 2) { V.sg = { p: q, v: "", n1: "", ok: () => { Casa.deQuem(q); V.sg = null; som("festa"); entra(); } }; V.t = "seg"; pinta(); dizSeg(); }
    else { V.dq = q - 2; V.pin = ""; V.t = "dono"; pinta(); }
  },
  dequemx() { V.sg = null; V.dq = null; V.t = "capa"; pinta(); },
  quemsou(q) { som("festa"); if (q === "crianca") { aviso("Chame um adulto para preparar o jogo primeiro."); fala("Chame um adulto para preparar o jogo primeiro."); return; } V.passo = 0; V.pin = V.pin1 = ""; V.t = "pronto"; S = norma({}); pinta(); },
  crhero(p, h) { const j = S.jog[p = +p]; if (op("heroi", p, h) === false) { naoDeu(); return; } som("moeda"); const x = Arte.HEROIS.find(i => i.id === h); if (j.modo === "fig") fala(`${x.nome}, ${x.tipo}`); dança("pulo"); tela.querySelector(".rola").scrollTop = 0; },
  crpasso() {
    const p = V.q, j = S.jog[p]; som("moeda"); V.passo++; if (V.passo === 1 && !humano(p)) V.passo = 2;
    if (V.passo > 2) { const n = V.ap; V.ap = null; V.passo = 0; op("entrou", p, n || undefined); vai("h" + p); confete(40); som("festa"); fala(`Tudo pronto, ${S.jog[p].nome}!`); return; }
    pinta(); A.ouvecr();
  },
  crvolta() { V.passo = V.passo === 2 && !humano(V.q) ? 0 : V.passo - 1; som("toque"); pinta(); },
  ouvecr() { if (S.jog[V.q].modo === "fig") fala(["Escolha seu herói. Toque em um para ver de perto.", "Mude o cabelo e a pele, se quiser.", "Qual vai ser o seu apelido? Um adulto pode ajudar a escrever."][V.passo], true); },
  recomeca() { som("toque"); janela({ k0: "recomeca" }); },
  recomeca2() { op("recomeca"); festas.length = 0; janela(null); V.aba = "agora"; pinta(); som("bau"); aviso("Pronto. Agora é a vez dos meninos."); },
  outronomed() { op("outronomed"); aviso("Os dois escolhem outro nome na ilha."); pinta(); },
  k(k) {
    V.pin = k === "x" ? V.pin.slice(0, -1) : (V.pin + k).slice(0, 4); som("toque");
    if (V.pin.length === 4) {
      if (V.t === "dono") {
        if (!V.dqok) {                                    // o segundo adulto, sem PIN ainda, precisa do sim do primeiro
          const a = V.dq, tem = pinDe(a); if (V.pin === (tem || S.pin)) { V.pin = ""; if (tem) { V.dq = null; V.ad = V.quem = a; Casa.deQuem(2 + a); vai("adulto"); return; } V.dqok = 1; } else { V.pin = ""; som("erro"); aviso("PIN errado. Tente de novo."); }
        } else if (!V.pin1) { V.pin1 = V.pin; V.pin = ""; } else if (V.pin1 === V.pin) { const a = V.dq; V.ad = V.quem = a; Casa.deQuem(2 + a); op("pinad", a, V.pin); V.pin = V.pin1 = ""; V.dq = null; V.dqok = 0; aviso("PIN criado!"); vai("adulto"); return; } else { V.pin = V.pin1 = ""; som("erro"); aviso("Os dois não ficaram iguais. Crie de novo."); }
      }
      else if (V.t === "pin") { const a = adulto() ? dono() - 2 : S.adt[1].pin ? V.quem : 0; if (V.pin === pinDe(a)) { V.ad = a; V.hist = 0; V.aba = "agora"; vai("adulto"); return; } V.pin = ""; som("erro"); aviso("PIN errado. Tente de novo."); }
      else if (!V.pin1) { V.pin1 = V.pin; V.pin = ""; }
      else if (V.pin1 === V.pin) { S.pin = V.pin; V.pin = V.pin1 = ""; V.passo = 1; }
      else { V.pin = V.pin1 = ""; som("erro"); aviso("Os dois PINs não bateram. Crie de novo."); }
    }
    pinta();
  },
  quem(a) { V.quem = +a; V.pin = ""; som("toque"); pinta(); },
  hist() { V.hist = !V.hist; som("toque"); pinta(); },
  novopin(a) { V.np = { a: +a, v: "", n1: "" }; som("toque"); janela({ k0: "novopin" }); },
  np(k) {
    const s = V.np; if (!s) return; som("toque"); s.v = k === "x" ? s.v.slice(0, -1) : (s.v + k).slice(0, 4);
    if (s.v.length === 4) {
      if (!s.n1) { s.n1 = s.v; s.v = ""; }
      else if (s.n1 !== s.v) { s.v = s.n1 = ""; som("erro"); aviso("Não ficaram iguais. Crie de novo."); }
      else {
        const novo = s.a !== V.ad; op("pinad", s.a, s.v);
        V.np = null; if (!adulto()) V.ad = V.quem = s.a;
        janela(null); som("moeda"); pinta(); aviso(novo ? "PIN criado." : "PIN trocado."); return;
      }
    }
    pintaJ();
  },
  j(k, i) { som("toque"); V.cp = ""; janela({ k0: k, id: i }); if (menino() && S.jog[dono()].modo === "fig") { if (k === "caminho") fala(falaCam()); else if (k === "final") fala(finalDiz()); else if (k === "cores") fala("Que cor vai ter o dragão?"); } },
  cp(c) { V.cp = c; som("toque"); pintaJ(); }, dizcam() { fala(V.j?.k0 === "final" ? finalDiz() : falaCam(), true); },
  fecha() { janela(null); som("toque"); pinta(); },
  m(i) { som("toque"); janela({ k0: "missao", id: i }); const m = S.missoes.find(x => x.id === i); if (V.t[0] === "h" && S.jog[+V.t[1]].modo === "fig") fala(m.t); },
  diz: i => fala(S.missoes.find(x => x.id === i).t, true),
  ouvir: p => fala(doDia(+p).filter(m => !daMissao(m)).map(m => m.t).join(". ") || "Todas as missões de hoje estão feitas!", true),
  fiz(i) { const m = S.missoes.find(x => x.id === i); if (!m || op("faz", i) === false) { janela(null); naoDeu(); return; } som("moeda"); confete(14); pinta(); janela({ k0: "missao", id: i }); if (S.jog[m.q].modo === "fig") fala("Muito bem! Agora um adulto confere."); },
  propoe(f, i) {
    som("toque"); const fl = [0, 1].find(q => !pronta(q)); if (fl !== undefined) { aviso(`Falta ${S.jog[fl].nome} escolher o herói.`); return; }
    if (f === "nomed") { i = V.nd?.trim(); if (!i) { aviso("Escreva um nome primeiro."); return; } }
    const v = op("propoe", f, i); if (v === false) { janela(null); naoDeu(); return; }
    if (v.pediu) { janela(null); som("moeda"); aviso(`Pedido enviado para ${S.jog[irmao()].nome}.`); pinta(); } else { V.nd = ""; janela(null); depoisDoSim(f, i, v); }
  },
  cancelap(f, i) { const x = propMeu(f + (i === undefined ? "" : ":" + i)); if (x) op("cancelap", x.id); som("toque"); if (V.j) pintaJ(); pinta(); },
  respp(i) { som("toque"); janela({ k0: "prop", id: i }); },
  sim(i) { const x = S.props.find(q => q.id === i), v = x ? op("sim", i) : false; janela(null); if (v === false) { naoDeu(); return; } depoisDoSim(x.f, x.i, v); },
  naop(i) { op("naop", i); janela(null); som("toque"); pinta(); },
  sg(k) {
    const s = V.sg, j = S.jog[s.p], de = () => V.t === "seg" ? pinta() : pintaJ(); som("toque");
    s.v = k === "x" ? s.v.slice(0, -1) : (s.v + k).slice(0, 4);
    if (s.v.length === 4) {
      if (j.pin) { if (j.pin === s.v) { s.ok(); return; } s.v = ""; som("erro"); aviso("Não é esse. Tente de novo."); }
      else if (!s.n1) { s.n1 = s.v; s.v = ""; if (j.modo === "fig") fala("Digite de novo para confirmar."); }
      else if (s.n1 === s.v) { const p = s.p; s.ok(); op("pinj", p, s.v); aviso("PIN criado!"); return; }
      else { s.v = s.n1 = ""; som("erro"); aviso("Não ficaram iguais. Crie de novo."); }
    }
    de();
  },
  sgx() { V.sg = null; som("toque"); if (V.j?.k0 === "poupa") janela(null); else pintaJ(); },
  lgol(f) { const l = V.l; if (!l || l.fase !== "mira" || l.vez !== dono() || l.env) return; f = +f; if (f && !l.pode[l.vez]) return; const d = Math.abs(ondeMira() - .5), [z1, z2] = zona(); joga("gol", f, d <= z1 ? 2 : d <= z2 ? 1 : 0); },
  lcls() { const l = V.l; if (!l || l.fase !== "mira" || l.vez !== dono() || l.env || l.cls[l.vez]) return; if (S.jog[dono()].modo === "fig") fala(GOLPE[S.jog[dono()].cls][0]); joga("cls"); },
  ldef() { const l = V.l; if (!l || l.fase !== "def" || l.def[dono()] || l.env) return; som("moeda"); joga("def"); },
  lfim() { const l = V.l; if (!l || l.fase !== "junto" || l.env) return; som("toque"); l.env = 1; joga("fim"); if (V.l?.fase === "junto") pintaL(); },
  lsai() { const l = V.l; if (!l || l.fase === "anim" && l.hp <= 0) return; if (l.conduz) manda({ fase: "saiu" }); else fala2("sai", []); V.aceitei = 0; V.l = null; clearTimeout(tl); som("toque"); vai("ilha"); },
  chama(i) {
    if (!prontos()) return; const n = S.jog[irmao()].nome; if (!Casa.aqui(irmao())) { som("erro"); aviso(`${n} precisa estar com o jogo aberto no celular dele.`.replace("no celular dele", "no próprio celular")); return; }
    const b = Math.random().toString(36).slice(2, 10); V.conv = { b, i, t: Date.now() }; Casa.rapido(true); Casa.recado("l", { fase: "convite", b, i, de: dono(), seq: 0 }); som("moeda"); pintaJ();
  },
  vou() { const b = V.j?.b; if (!b) return; V.aceitei = 1; V.cb = b; Casa.rapido(true); fala2("vou", [b]); janela({ k0: "esperal" }); som("festa"); },
  naovou() { fala2("nao", []); janela(null); som("toque"); },
  codnovo() { Casa.esquece(); pinta(); },
  previa(v) { janela({ k0: "mundo", v }); },
  jeito() { som("toque"); janela({ k0: "pazes", e: 2 }); },
  bau(q) { const b0 = bausDe(q === "d" ? q : +q)[0]; if (!b0 || !menino()) return; const b = op("bau", b0.id); if (!b) { naoDeu(); return; } pinta0(); janela({ k0: "premio", k: "bau", b }); som("bau"); confete(18); },
  loja(p) { V.q = +p; V.pv = ""; V.cat = V.cat || "visual"; som("toque"); vai("loja"); },
  av(k) { V.av = k; V.prova = ""; som("toque"); pinta(); if (S.jog[V.q].modo === "fig") fala({ heroi: "Escolha seu herói", visual: "Mude o cabelo e a pele", classe: "Escolha sua classe" }[k]); },
  troca(p, h) { p = +p; const j = S.jog[p]; if (op("heroi", p, h) === false) { naoDeu(); return; } V.prova = ""; som("festa"); confete(16, 50, 25); const x = Arte.HEROIS.find(i => i.id === h); if (j.modo === "fig") fala(`${x.nome}, ${x.tipo}!`); pinta(); tela.querySelector(".rola").scrollTop = 0; },
  vis(p, k, v) { op("vis", +p, k, v); som("toque"); pinta(); },
  avatar(p) { const j = S.jog[p]; V.av = podeClasse(p) && !j.cls ? "classe" : "heroi"; V.q = +p; V.prova = ""; if (V.j) janela(null); som("toque"); vai("avatar"); },
  cat(c) { V.cat = c; V.pv = ""; som("toque"); pinta(); if (S.jog[V.q].modo === "fig") fala(CATS.find(x => x[0] === c)[1]); },
  sub(c) { V.sub = c || ""; som("toque"); pinta(); },
  diz2(i, s) { const x = Arte.ITENS.find(q => q.id === i); fala(`${x.nome}. ${x.d}`, !s); },
  dizcls(i) { const c = Arte.CLASSES.find(x => x.id === i); fala(`${c.nome}. ${c.d} Na batalha, ${NALUTA[c.id]}.`, true); },
  dizhab(p) { const c = classe(p); fala(`${c.h}. ${c.d}`, true); },
  prova(i) { V.prova = V.prova === i ? "" : i; som("toque"); if (V.prova) dança("pulo"); else pinta(); tela.querySelector(".rola").scrollTop = 0; if (V.prova && S.jog[V.q].modo === "fig") A.dizcls(i); },
  vira(p, i) { p = +p; if (op("vira", p, i) === false) return; const j = S.jog[p], c = Arte.CLASSES.find(x => x.id === i); V.prova = ""; som("festa"); confete(30); aviso(`${j.nome} agora é ${c.nome}!`); if (j.modo === "fig") fala(`${j.nome}, agora você é ${c.nome}!`); pinta(); },
  cor(p, c) { op("cor", +p, c); som("toque"); pinta(); },
  chapeu(p) { op("chapeu", +p, !S.jog[p].chapeu); som("toque"); pinta(); },
  tira(p) { op("tira", +p); som("toque"); pinta(); },
  hab(p) { const j = S.jog[p], c = classe(p); if (op("hab", +p) === false) return; som("festa"); confete(22, 25, 30); if (j.modo === "fig") fala(`${c.h} ligada!`); V.dance = "giro"; pinta(); setTimeout(() => { V.dance = ""; if (V.t === "h" + p && !V.j) pinta(); }, 1600); },
  poupa(p, n) { if (op("poupa", +p, +n) === false) return; som("moeda"); confete(8, 50, 25); pinta(); },
  devolve(p) { const n = +$("#dv-" + p).value; if (op("devolve", +p, n) === false) { naoDeu(); return; } som("moeda"); aviso(`${n} moedas voltaram para ${S.jog[p].nome}.`); pinta(); },
  real(p, i) { janela(null); if (op("real", +p, i) === false) { naoDeu(); return; } som("bau"); confete(20); pinta(); },
  provar(i) { V.pv = i; som("toque"); const x = Arte.ITENS.find(q => q.id === i); if (x.slot === "festa") pinta(); else dança("pulo"); if (S.jog[V.q].modo === "fig") A.diz2(i, 1); },
  usa(p, i) { op("usa", +p, i, S.jog[p].on[itemDe(i).slot] !== i); som("toque"); pinta(); },
  compra(p, i) { if (op("compra", +p, i) === false) return; som("bau"); confete(18); janela({ k0: "novoitem", id: i }); pinta(); },
  aba(a) { V.vepin = null; V.aba = a; V.figde = V.zera = ""; pinta(); },
  ad(k, i, x) {
    if (k === "cedo") { V.cedo = !V.cedo; pinta(); return; }
    if (k === "briga" || k === "brigah") { const min = k === "briga" ? agoraMin() : +$("#hb").value, b = parecida(min); if (b) { janela({ k0: "mesma", b: b.id, min }); return; } op("briga", min); V.cedo = 0; aviso("Briga registrada. Dá para desfazer."); }
    if (k === "outra") { op("briga", +i, [x]); V.cedo = 0; janela(null); aviso("Briga registrada. Dá para desfazer."); }
    if (k === "mesma") { V.cedo = 0; janela(null); aviso("Certo. Continua contando uma só."); }
    if (k === "dupm") { op("mesma", i); aviso("Certo. Conta uma só."); }
    if (k === "dupd") { op("duas", i); aviso("Certo. Contam as duas."); }
    if (k === "desfaz") { op("desfaz", i); aviso("Desfeito."); }
    if (k === "teste") { janela({ k0: "fimdia" }); som("festa"); confete(26); return; }
    const f = S.feitas.find(q => q.id === i), ped = S.pedidos.find(q => q.id === i), doOutro = h => h && h.a !== V.ad ? h : null, h = f ? recusaM(f) : ped ? recusaP(ped) : null;
    if ((k === "ok" || k === "pdeu") && doOutro(h)) { som("toque"); janela({ k0: "negou", c: k + 2, id: i }); return; }
    if (["ok", "ok2", "pdeu", "pdeu2"].includes(k)) { janela(null); if (op(k.replace("2", ""), i, h?.em) === false) { naoDeu(); return; } som("moeda"); }
    if (k === "nao" && op("nao", i) === false || k === "pvolta" && op("pnao", i) === false || k === "deu" && op("deu", i) === false) { naoDeu(); return; }
    if (k === "todas") { const l = espera(), fica = l.filter(q => doOutro(recusaM(q))); l.filter(q => !fica.includes(q)).forEach(q => op("ok", q.id, recusaM(q)?.em)); som("moeda"); if (fica.length) aviso(fica.length > 1 ? `${fica.length} ficaram: ${nomeA(1 - V.ad)} já disse ainda não.` : `Uma ficou: ${nomeA(1 - V.ad)} já disse ainda não.`); }
    if (k === "acorda") op("acorda");
    if (k === "troca") { op("trocacls"); aviso("Os dois já podem trocar de classe."); }
    if (k === "gesto") { op("gesto"); aviso("Baú enviado para a ilha."); }
    pinta();
  },
  fig(i) { V.figde = V.figde === i ? "" : i; pinta(); },
  figok(i, f) { op("mfig", i, f); V.figde = ""; pinta(); },
  rx(i) { op("rx", i); pinta(); },
  mx(i) { op("mx", i); pinta(); },
  mais(q) { const i = q === "rl" ? op("rnovo") : q === "pr" ? op("prnovo") : op("mnova", q === "d" ? q : +q); pinta(); $(`#${q === "rl" ? "rt" : q === "pr" ? "pr" : "mt"}-${i}`)?.focus(); },
  copia() { const e = $("#copia"); e.value = btoa(unescape(encodeURIComponent(JSON.stringify({ ...S, pin: "", adt: S.adt.map(a => ({ n: a.n })) })))); e.select(); (navigator.clipboard?.writeText(e.value) || Promise.reject()).then(() => aviso("Cópia pronta para colar onde quiser.")).catch(() => aviso("Selecione o texto e copie.")); },
  volta() { const s = leCopia($("#copia").value); if (!s) { som("erro"); aviso("Essa cópia não serviu. Cole o texto inteiro."); return; } op("importa", s, S.fuso, true); aviso("Progresso recuperado em todos os celulares."); vai("ilha"); },
  trocadono() { V.trd = 1; pinta(); }, trocadono0() { V.trd = 0; pinta(); }, trocadono2() { V.trd = 0; Casa.deQuem(null); V.t = "capa"; pinta(); },
  vercod() { V.vercod = !V.vercod; pinta(); },
};
const leCopia = t => { try { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return s.v === 1 && s.pronto ? s : null; } catch { return null; } };
const falaAbre = () => fala([`Bem-vindos, ${eles()}! Esta ilha é de vocês dois.`, mundoDiz(), poe(S.pai.carta)][V.passo]);
const entra = () => vai(menino() ? "h" + dono() : "pin");
function abertura() { V.passo = 0; vai("abre"); }
function pinta0() { const f = festas.splice(0); V.quieto = 1; pinta(); V.quieto = 0; festas.push(...f); }
const edita = {}; let edt = 0;
function descarrega() { clearTimeout(edt); for (const k in edita) { const x = edita[k]; delete edita[k]; op("campo", ...x.map(q => q ?? null)); } }
app.addEventListener("focusout", descarrega);
app.addEventListener("click", e => {
  descarrega(); toque = Date.now(); const b = e.target.closest("[data-a]"); if (!b || b.disabled || !b.dataset.a) return;
  const [a, ...r] = b.dataset.a.split(":"); A[a](...r);
});
app.addEventListener("input", e => {
  toque = Date.now();
  const [c, i] = (e.target.dataset.c || "").split(":"), v = e.target.value; if (!c) return;
  if (c === "nome") { S.jog[i].nome = v; tela.querySelector('[data-a="passo"]').disabled = !S.jog.every(j => j.modo && j.nome.trim()); return; }
  if (c === "ap") { V.ap = v; return; } if (c === "nd") { V.nd = v; return; }
  if (c === "mov") { try { localStorage.setItem(CH + "-mov", v); } catch { } aplicaMov(); return; }
  const k = c + ":" + (i ?? ""); clearTimeout(edt); edita[k] = [c, i, v]; edt = setTimeout(descarrega, e.target.matches("select") ? 0 : 900); if (["rde", "rate"].includes(c)) setTimeout(pinta, 60);
});
let dia = hoje(), minuto = agoraMin();
let ultOp = 0, fz = 0;
function tique() {
  if (V.t === "adulto" && Date.now() - toque > OCIOSO_AD) { if (V.j) janela(null); vai(menino() ? "ilha" : "pin"); }
  const g = Date.now() - ultOp > 4000 && Casa.dono !== null && !Casa.M.cedo; if (g && fechaveis()) { ultOp = Date.now(); if (op("dias") !== false && V.t !== "luta") V.t === "ilha" || V.t === "adulto" && V.aba === "agora" ? pinta() : proxima(); }
  if (g && menino() && S.pronto && meuFuso && S.fuso !== meuFuso && Date.now() - fz > 6e4) { fz = Date.now(); op("fuso", meuFuso); }   // a hora do jogo é a de onde os meninos estão
  const d0 = dorme0(); if (d0 !== V.dormia) { V.dormia = d0; if (V.t === "ilha" && !V.j || V.t === "adulto" && V.aba === "agora" && !V.j) pinta(); }
  const mn = agoraMin(); if (mn !== minuto) { minuto = mn; const a = $("#hoje"); if (a && !d0) { const e = estadoDia(); a.innerHTML = hojeBox(e); } else if (V.t === "adulto" && V.aba === "agora" && !V.cedo && !V.j) pinta(); }
  if (dia !== hoje()) { dia = hoje(); if (V.t[0] === "h" && !V.j) pinta(); }
  if (V.conv && Date.now() - V.conv.t > 45e3) { janela(null); aviso(`${S.jog[irmao()].nome} não respondeu.`); }
  if (V.l && !Casa.aqui(irmao())) { if (V.l.conduz) manda({ fase: "saiu" }); V.aceitei = 0; acabaL("A conexão caiu. Nada se perdeu."); }
  if (V.j?.k0 === "esperal" && Date.now() - toque > 25e3) { V.aceitei = 0; janela(null); aviso("A batalha não começou. Tentem de novo."); }
  Casa.rapido(!!(V.l || V.conv || V.j?.k0 === "convite" || V.j?.k0 === "esperal"));
  const on = Casa.aqui(menino() ? irmao() : 0); if (on !== V.on0) { V.on0 = on; if (V.t === "ilha" && !V.j) pinta(); }
}
setInterval(tique, 500);
document.addEventListener("visibilitychange", () => { if (document.hidden) descarrega(); else { tique(); vivifica(); try { Palco.acorda(); } catch { } } });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); V.inst = e; if (V.t === "capa") pinta(); });
let antesS = "";
Casa.liga({
  zero: () => norma({}), poe: s => { S = s.premioD && s.fin !== undefined && s.cofreDe && s.jog[0].sombras ? s : norma(s); }, estado: () => S, aplica, recado, recusou: () => setTimeout(naoDeu, 50),
  mudou(teve) {                                            // chegou coisa de outro celular: redesenha só se mudou e sem atrapalhar quem digita
    const a = JSON.stringify(S) + Casa.M.online + Casa.M.erro, igual = a === antesS; antesS = a; if (igual && V.t !== "capa") { proxima(); return; }
    if (["luta", "voo", "abre", "pronto", "dono", "seg", "cria"].includes(V.t) || document.activeElement?.matches("input,textarea,select")) return;
    if (V.j && !["premio", "convite", "esperal", "respirar"].includes(V.j.k0) && !(V.j.k0 === "pazes" && !V.j.e)) pintaJ(); pinta();
  }
});
V.dormia = dorme0(); pinta();
if ("serviceWorker" in navigator && location.protocol === "https:") {   // versão nova: baixa sozinha e troca quando ninguém está no meio de algo
  const sw = navigator.serviceWorker, tinha = !!sw.controller; let nova = 0;
  const troca = () => { if (nova && !V.l && !V.conv && !V.j && ["capa", "ilha", "h0", "h1", "premios", "base", "pin"].includes(V.t) && !document.activeElement?.matches("input,textarea,select")) { nova = 0; location.reload(); } };
  sw.addEventListener("controllerchange", () => { if (tinha) { nova = 1; troca(); setInterval(troca, 3000); } });
  sw.register("sw.js", { updateViaCache: "none" }).then(r => { let u = Date.now(); document.addEventListener("visibilitychange", () => { if (!document.hidden) { troca(); if (Date.now() - u > 6e5) { u = Date.now(); r.update().catch(() => { }); } } }); }).catch(() => { });
}
}
