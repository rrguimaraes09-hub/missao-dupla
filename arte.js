// Dados e figuras do jogo. Os personagens são feitos nos arquivos 3D; aqui ficam os retratos prontos e os ícones.
var Arte = (() => {
  const HEROIS = [
    { id: "nilo", nome: "Nilo", tipo: "skatista da cidade", h: 1 }, { id: "maya", nome: "Maya", tipo: "exploradora de braço mecânico", h: 1 }, { id: "brasa", nome: "Brasa", tipo: "gigante de lava" }, { id: "zas", nome: "Zás", tipo: "ninjinha veloz" }, { id: "jabu", nome: "Jabu", tipo: "jabuti jardineiro" },
    { id: "vulto", nome: "Vulto", tipo: "sombra encapuzada" }, { id: "uivo", nome: "Uivo", tipo: "fantasma bravo" }, { id: "iris", nome: "Íris", tipo: "piloto punk", h: 1 }, { id: "ferro", nome: "Tranco", tipo: "robô de combate" },
    { id: "aco", nome: "Breu", tipo: "cavaleiro negro" }, { id: "xen", nome: "Xilo", tipo: "alien de quatro braços" }, { id: "luma", nome: "Luma", tipo: "heroína do trovão", h: 1 },
    { id: "kapi", nome: "Kapi", tipo: "capivara cavaleira" }, { id: "orbi", nome: "Orbi", tipo: "astronauta geleia" }, { id: "faisca", nome: "Faísca", tipo: "raposa elétrica" },
    { id: "rocha", nome: "Rocha", tipo: "golem da montanha", velho: 1 }, { id: "zuca", nome: "Zuca", tipo: "tucano veloz", velho: 1 }   // só aparecem para quem já escolheu
  ];
  const PELES = ["#ffdcc0", "#f0c4a0", "#dba377", "#c98a5c", "#a9683f", "#8a5230", "#643a22", "#45271a"];
  const CABELOS = ["#1d1a24", "#5a2a18", "#a5602c", "#e8b84a", "#d8432a", "#ff3fa4", "#8a45ff", "#22b8f0", "#35c96b", "#eef1f8"];
  const CORTES = [["black", "Black"], ["espetado", "Espetado"], ["moicano", "Moicano"], ["dread", "Dread"], ["tranca", "Trança"], ["maria", "Maria-chiquinha"]];
  const RAR = ["#64788f", "#2f8dea", "#a63be6", "#e89a00"];
  const DIZ = { bone: "Fica na cabeça do seu herói.", gorro: "Um gorro colorido na cabeça.", oculos: "Óculos em forma de raio.", estrela: "Óculos em forma de estrela.", fones: "Fones grandes nos ouvidos.", capa: "Uma capa vermelha nas costas.", fogo: "Pinta o herói com cores de fogo.", mascara: "Uma máscara de herói no rosto.", bastao: "Um bastão brilhante na mão.", escudo: "Um escudo de cristal na mão.", viking: "Um elmo com chifres na cabeça.", gelo: "Pinta o herói com cores de gelo.", asas: "Asas de energia nas costas.", guitarra: "Seu herói segura uma guitarra.", coroa: "Uma coroa dourada na cabeça.", foguete: "Uma mochila-foguete nas costas.", galaxia: "Pinta o herói com cores de galáxia.", ouro: "Deixa o herói todo dourado.", bolhas: "Bolhas sobem em volta do seu herói.", giro: "Seu herói gira quando comemora.", estrelas: "Estrelas dançam em volta do seu herói.", mortal: "Seu herói dá um salto mortal quando comemora.", raios: "Raios giram rápido em volta do seu herói.", danca: "Seu herói dança quando comemora.", pintinho: "Um pintinho que anda ao seu lado.", gato: "Um gatinho roxo que fica ao seu lado.", robo: "Um robozinho que fica ao seu lado.", dragaozinho: "Um dragãozinho que voa ao seu lado." };
  const it = (id, nome, slot, p) => ({ id, nome, slot, p, d: DIZ[id] });
  const ITENS = [
    it("bone", "Boné estrela", "cabeca", 15), it("gorro", "Gorro de festa", "cabeca", 20), it("oculos", "Óculos de raio", "rosto", 25), it("estrela", "Óculos estrela", "rosto", 35), it("fones", "Fones turbo", "cabeca", 40),
    it("capa", "Capa vermelha", "costas", 45), it("fogo", "Cor de fogo", "cor", 50), it("mascara", "Máscara de herói", "rosto", 55), it("bastao", "Bastão de luz", "mao", 60), it("escudo", "Escudo de cristal", "mao", 80),
    it("viking", "Elmo viking", "cabeca", 90), it("gelo", "Cor de gelo", "cor", 90), it("asas", "Asas de energia", "costas", 110), it("guitarra", "Guitarra", "mao", 120), it("coroa", "Coroa do guardião", "cabeca", 150), it("foguete", "Mochila-foguete", "costas", 160), it("galaxia", "Cor de galáxia", "cor", 180), it("ouro", "Tudo de ouro", "cor", 400),
    it("bolhas", "Bolhas", "efeito", 30), it("giro", "Giro da vitória", "festa", 35), it("estrelas", "Chuva de estrelas", "efeito", 65), it("mortal", "Salto mortal", "festa", 75), it("raios", "Raios", "efeito", 130), it("danca", "Dança", "festa", 140),
    it("pintinho", "Pintinho", "mascote", 60), it("gato", "Gatinho roxo", "mascote", 120), it("robo", "Robozinho", "mascote", 200), it("dragaozinho", "Dragãozinho", "mascote", 500)
  ];
  const DUO = [
    { id: "dr_festa", nome: "Chapéu para o dragão", p: 60 }, { id: "dr_cachecol", nome: "Cachecol para o dragão", p: 90 }, { id: "lago", nome: "Lagoa dos patos", p: 120 }, { id: "dr_oculos", nome: "Óculos para o dragão", p: 140 },
    { id: "balao", nome: "Balão", p: 200 }, { id: "nave", nome: "Foguete", p: 320 }, { id: "arco", nome: "Arco-íris", p: 450 }
  ];
  const CLASSES = [
    { id: "mago", nome: "Mago", cor: "#7a3cf0", h: "Magia da sorte", ic: "estrela", d: "O próximo baú que você abrir vem com 5 moedas a mais." },
    { id: "espadachim", nome: "Espadachim", cor: "#e8323f", h: "Golpe de coragem", ic: "ok", d: "A próxima missão que você fizer dá 5 moedas a mais na hora." },
    { id: "ninja", nome: "Ninja", cor: "#2b2f55", h: "Passo silencioso", ic: "vento", d: "O próximo dia de paz dá 5 cristais a mais para a dupla." },
    { id: "arqueiro", nome: "Arqueiro", cor: "#2fae4a", h: "Flecha certeira", ic: "maos", d: "A próxima missão da dupla dá 5 cristais a mais." },
    { id: "inventor", nome: "Inventor", cor: "#ff8a1c", h: "Máquina de presentes", ic: "bau", d: "O próximo baú do parceiro dá 3 moedas a mais para cada um." },
    { id: "guardiao", nome: "Guardião", cor: "#2f7bff", h: "Escudo da paz", ic: "coracao", d: "Se tiver briga, ela desconta só metade do tempo. Se não tiver, você ganha 5 moedas no dia de paz." },
    { id: "necro", nome: "Necromante", cor: "#2fae4a", h: "Colheita das sombras", ic: "sombra", auto: 1, d: "A primeira vitória do dia dá 5 moedas a mais para você." },
    { id: "vampiro", nome: "Vampiro", cor: "#e8323f", h: "Caçada da noite", ic: "morcego", auto: 1, d: "A primeira vitória do dia dá 5 cristais a mais para a dupla." }
  ];
  const CORES = ["#7a3cf0", "#e8323f", "#2b2f55", "#2fae4a", "#ff8a1c", "#2f7bff", "#ff5fa8", "#12b5a6"];
  // cores do dragão: a tinta e o tom dela, para o desenho parado acompanhar
  const DCORES = [["orig", "Original", "linear-gradient(135deg,#22cdb4 50%,#ffbe1f 50%)", 0], ["turquesa", "Turquesa", "#22cdb4", 170], ["azul", "Azul", "#3f8cff", 215], ["roxo", "Roxo", "#9a5cf5", 265], ["rosa", "Rosa", "#ff7fc0", 330], ["vermelho", "Vermelho", "#ff4a4f", 358], ["verde", "Verde", "#5fd13a", 105], ["noite", "Noite", "#3a3f73", 235]];
  const FASES = ["Ovo", "Filhote", "Aprendiz", "Explorador", "Guardião", "Lendário"];
  const BASE = [
    { id: "bandeira", nome: "Bandeira da dupla", p: 10 }, { id: "fogueira", nome: "Fogueira", p: 15 }, { id: "barraca", nome: "Barraca", p: 25 }, { id: "arvore", nome: "Árvore gigante", p: 40 },
    { id: "portal", nome: "Portal de energia", p: 60 }, { id: "torre", nome: "Torre de vigia", p: 80 }, { id: "farol", nome: "Farol", p: 110 }, { id: "castelo", nome: "Castelo", p: 150 },
    { id: "horta", nome: "Horta", p: 45, a: 1 }, { id: "cais", nome: "Cais com barco", p: 70, a: 1 }, { id: "casa", nome: "Casa na árvore", p: 100, a: 2 }, { id: "cascata", nome: "Cachoeira", p: 130, a: 2 },
    { id: "pista", nome: "Pista de skate", p: 120, a: 3 }, { id: "moinho", nome: "Moinho", p: 140, a: 3 }, { id: "vulcao", nome: "Vulcão", p: 180, a: 4 }, { id: "estatua", nome: "Estátua da dupla", p: 220, a: 4 },
    { id: "fonte", nome: "Fonte de cristal", p: 40, w: 1 }, { id: "cogumelo", nome: "Casa cogumelo", p: 80, w: 1 }, { id: "jardim", nome: "Jardim de luz", p: 90, a: 1, w: 1 }, { id: "telesc", nome: "Telescópio", p: 130, a: 1, w: 1 },
    { id: "cupula", nome: "Cidade na cúpula", p: 170, a: 2, w: 1 }, { id: "trilho", nome: "Trilho maluco", p: 200, a: 2, w: 1 }, { id: "palacio", nome: "Palácio de cristal", p: 280, a: 3, w: 1 }, { id: "ovo", nome: "Ovo dourado", p: 320, a: 3, w: 1 }
  ];
  // cada mundo tem as suas áreas; para somar outro, basta mais uma linha aqui, com peças e criaturas dele
  const MUNDOS = [{ nome: "Ilha da dupla", areas: [["Clareira", 0], ["Praia", 60], ["Floresta", 120], ["Vila", 200], ["Montanha", 300]] }, { nome: "Reino dos Cristais", areas: [["Vale", 0], ["Lago de luz", 100], ["Cidade", 180], ["Topo", 280]] }];
  // criaturas que querem levar a comida e a luz da ilha; vencidas, viram amigas e ficam morando nela
  const BICHOS = [
    { id: "gosmao", nome: "Gosmão", hp: 14, a: 0, d: "quer grudar na ilha inteira" }, { id: "garrao", nome: "Garrão", hp: 17, a: 0, d: "quer beliscar as construções" }, { id: "trovoco", nome: "Trovoco", hp: 20, a: 1, d: "quer cobrir o sol" },
    { id: "morcegao", nome: "Morcegão", hp: 23, a: 2, d: "quer levar todas as frutas" }, { id: "minhocao", nome: "Bocarrão", hp: 27, a: 3, d: "quer engolir o caminho" }, { id: "polvorao", nome: "Polvorão", hp: 32, a: 4, d: "quer puxar a ilha para baixo" },
    { id: "lumiposa", nome: "Lumiposa", hp: 28, a: 0, w: 1, f: 1, d: "quer apagar as luzes do reino" }, { id: "cristalao", nome: "Cristalão", hp: 32, a: 1, w: 1, d: "quer guardar todos os cristais" }, { id: "ourelo", nome: "Espinhaço", hp: 36, a: 2, w: 1, d: "quer furar a cidade" }, { id: "eclipse", nome: "Rei Eclipse", hp: 42, a: 3, w: 1, d: "quer esconder as estrelas" },
    { id: "cometao", nome: "Cometão", hp: 24, a: 0, w: 2, d: "não deixa ninguém passar" }, { id: "nebulao", nome: "Nebulão", hp: 30, a: 1, w: 2, d: "esconde o caminho" }, { id: "apagao", nome: "Apagão", hp: 38, a: 2, w: 2, d: "guardou a estrela de vocês na barriga" }
  ];
  const at = o => esc(JSON.stringify(o)), esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = (f, cls = "", o) => `<img class="ft ${cls}" src="img/${f}.webp" alt="" ${o ? `data-f="${at(o)}"` : ""}>`;
  const heroi = (hero, rar, on, cls, mais) => { const o = { tipo: "heroi", hero, rar, on: on || {}, ...mais }; return img(`h-${hero}-${rar}`, cls, Object.keys(o.on).length || o.cls || o.modo || o.pele || o.cab || o.corte ? o : null); };
  // cena viva em 3D, com um desenho parado por baixo para quando o 3D não abre
  const viva = (o, plano, cls = "") => `<div class="cena ${cls}" data-v="${at(o)}"><div class="plano ${o.tipo === "heroi" ? "mv-" + (o.modo || "parado") : ""}">${plano}${o.on?.efeito ? `<div class="px px-${o.on.efeito}">${"<i></i>".repeat(7)}</div>` : ""}</div></div>`;
  const cena = o => viva({ tipo: "ilha", ...o }, `<div class="mapa">${img(o.mundo ? "ilha1" : "ilha")}${o.built.filter(b => BASE.some(x => x.id === b && !x.a && !x.w)).map(b => img("m-" + b)).join("")}${img(o.dorme ? "z-" + o.fase : "d-" + o.fase, "pd")}${o.a ? heroi(o.a.hero, o.a.rar, {}, "pa") : o.vaga ? `<b class="vaga pa">?</b>` : ""}${o.b ? heroi(o.b.hero, o.b.rar, {}, "pb") : o.vaga ? `<b class="vaga pb">?</b>` : ""}</div>`);

  const F = {
    cama: '<path d="M2 9h3v11H2zM19 13h3v7h-3z" fill="#8b5a2b"/><path d="M5 13h14v5H5z" fill="#2f8fff"/><path d="M5 10h6v4H5z" fill="#fff"/><path d="M11 12h8v3h-8z" fill="#6db8ff"/>',
    dentes: '<path d="M3 13h13v3H3z" fill="#ff4f6d"/><path d="M14 13h8v3h-8z" fill="#ffd21f"/><path d="M3 8h2v5H3zM6 8h2v5H6zM9 8h2v5H9z" fill="#fff"/><path d="M3 6h9v2H3z" fill="#5be4ff"/><circle cx="17" cy="7" r="2" fill="#bdf3ff"/><circle cx="20.500" cy="4.500" r="1.300" fill="#bdf3ff"/>',
    banho: '<path d="M2 12h20v4a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#fff"/><path d="M2 12h20v2H2z" fill="#c9d8ea"/><circle cx="8" cy="10" r="3" fill="#8fe9ff"/><circle cx="13" cy="9" r="3.500" fill="#d5f8ff"/><path d="M19 4h2v8h-2zM15 4h4v2h-4z" fill="#8a95a8"/>',
    prato: '<circle cx="12" cy="12" r="8" fill="#fff"/><circle cx="12" cy="12" r="5" fill="#d9e4f2"/><path d="M1.500 5h1v5h-1zM3.500 5h1v5h-1zM1.500 9h3v3h-1v8h-1v-8h-1z" fill="#8a95a8"/><path d="M20.500 5h2v8h-1v7h-1z" fill="#8a95a8"/>',
    fruta: '<path d="M12 8c5-3 9 0 9 5s-4 8-6 8c-1.500 0-2-.7-3-.7s-1.500.7-3 .7c-2 0-6-3-6-8s4-8 9-5z" fill="#ff3d4f"/><path d="M11 3h2v5h-2z" fill="#7a4c22"/><path d="M13 5c1-3 4-3 6-3 0 3-3 5-6 3z" fill="#4bbd3f"/><path d="M6 12c0-2 1-3 2.500-3" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round"/>',
    roupa: '<path d="M8 3h8l6 4-2 5-3-1v10H7V11l-3 1-2-5z" fill="#ffd21f"/><path d="M8 3h8a4 4 0 0 1-8 0z" fill="#e0a800"/><path d="M13 9l-4 5h3l-1 4 4-5h-3z" fill="#ff4f5e"/>',
    brinquedo: '<path d="M3 11h18v10H3z" fill="#2f6bff"/><path d="M3 11h18v3H3z" fill="#5f90ff"/><circle cx="8" cy="8" r="3.500" fill="#ff4f6d"/><path d="M13 4h6v7h-6z" fill="#4bbd3f"/><path d="M14.500 2.500h3V4h-3z" fill="#4bbd3f"/><path d="M10 15h4v3h-4z" fill="#ffd21f"/>',
    mochila: '<path d="M8 3h8v4H8z" fill="none" stroke="#8b2f5a" stroke-width="2"/><path d="M4 8a4 4 0 0 1 4-3h8a4 4 0 0 1 4 3v13H4z" fill="#e0457b"/><path d="M7 13h10v6H7z" fill="#ff8ab0"/><path d="M11 13h2v3h-2z" fill="#ffd21f"/>',
    livro: '<path d="M2 5c4-1 7 0 10 2v14c-3-2-6-3-10-2z" fill="#fff"/><path d="M22 5c-4-1-7 0-10 2v14c3-2 6-3 10-2z" fill="#d9e4f2"/><path d="M4.500 9h5v1.500h-5zM4.500 12h5v1.500h-5zM14.500 9h5v1.500h-5zM14.500 12h5v1.500h-5z" fill="#2f8fff"/>',
    lixo: '<path d="M5 8h14l-1.500 13h-11z" fill="#4bbd3f"/><path d="M3.500 5h17v3h-17zM9 3h6v2H9z" fill="#2f8f35"/><path d="M8.500 11h1.500v7H8.500zM11.300 11h1.500v7h-1.500zM14 11h1.500v7H14z" fill="#c6f0b8"/>',
    bola: '<circle cx="12" cy="12" r="9.500" fill="#fff"/><path d="M12 7l4.500 3.200-1.700 5.300H9.200L7.500 10.200z" fill="#26233f"/><path d="M12 2.500V7M21 9.500l-4.500.7M18 19.500l-3.200-4M6 19.500l3.200-4M3 9.500l4.500.7" stroke="#26233f" stroke-width="1.600"/>',
    lapis: '<path d="M4 16L15 5l4 4L8 20l-5 1z" fill="#ffb31a"/><path d="M15 5l2-2 4 4-2 2z" fill="#ff6f91"/><path d="M4 16l4 4-5 1z" fill="#ffe3bd"/><path d="M3.300 19.300l1.500 1.500-2 .4z" fill="#26233f"/>',
    agua: '<path d="M6 4h12l-1.500 17h-9z" fill="#dff6ff"/><path d="M6.600 10h10.800l-1 11H7.500z" fill="#35b6ff"/><path d="M14 1h2l-2 8h-2z" fill="#ff4f6d"/>',
    lua: '<path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z" fill="#ffd21f"/><path d="M18 4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="#fff"/>',
    coracao: '<path d="M12 21C4 15 2 11.500 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3.500-2 7-10 13z" fill="#ff3d62"/><path d="M5.500 8.500c0-1.500 1-2.500 2.300-2.500" stroke="#fff" stroke-width="1.700" fill="none" stroke-linecap="round"/>',
    maos: '<path d="M2 10l6-4 4 4v7l-4 3-6-4z" fill="#ff9d1c"/><path d="M22 10l-6-4-4 4v7l4 3 6-4z" fill="#2fc7ff"/><path d="M11.300 1h1.500v3.500h-1.500zM6 2l1.300-.8L9 4l-1.200.8zM18 2l-1.300-.8L15 4l1.200.8z" fill="#ffd21f"/>',
    blocos: '<path d="M3 13h8v8H3z" fill="#ff4f5e"/><path d="M13 13h8v8h-8z" fill="#2f8fff"/><path d="M8 4h8v8H8z" fill="#ffd21f"/><path d="M3 13h8v2H3zM13 13h8v2h-8zM8 4h8v2H8z" fill="#fff" opacity=".45"/>',
    vassoura: '<path d="M17 1.500l2 1.300-7 11-2-1.300z" fill="#b77b3c"/><path d="M8 11l6 4-3 7H3z" fill="#ffcf4a"/><path d="M8 11l6 4-1 2.300-6.500-4.200z" fill="#ff4f5e"/>',
    dado: '<rect x="3" y="3" width="18" height="18" rx="4" fill="#fff"/><g fill="#ff4f5e"><circle cx="8" cy="8" r="1.900"/><circle cx="16" cy="8" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="8" cy="16" r="1.900"/><circle cx="16" cy="16" r="1.900"/></g>',
    estrela: '<path d="M12 1.800l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.400 5.800 20.900l1.400-7L2 9.100l7-.8z" fill="#ffd21f"/>'
  };
  const U = {
    som: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15 8.500a5 5 0 0 1 0 7M17.500 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    mudo: '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.500 9.500l5 5M20.500 9.500l-5 5" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    adulto: '<rect x="4" y="10" width="16" height="11" rx="2.500" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.400"/>',
    moeda: '<circle cx="12" cy="12" r="10" fill="#e39a00"/><circle cx="12" cy="11" r="9" fill="#ffd21f"/><path d="M8 7h8v8H8z" fill="#ffb31a"/><path d="M8 7h8v2H8z" fill="#fff" opacity=".6"/>',
    cristal: '<path d="M12 1.500l7 6-7 15-7-15z" fill="#22d3ee"/><path d="M12 1.500l7 6h-7z" fill="#bff7ff"/><path d="M5 7.500h7v15z" fill="#0fa8cf"/>',
    ilha: '<path d="M2 12l10-5 10 5-10 5z" fill="#5fcf4a"/><path d="M2 12l10 5v5L5 17z" fill="#a8683a"/><path d="M22 12l-10 5v5l7-5z" fill="#74462a"/><path d="M11 2h2v7h-2z" fill="#e9eef7"/><path d="M13 2h6v4h-6z" fill="#ff4f6d"/>',
    martelo: '<path d="M10 9l3-3 9 12-3 3z" fill="#b77b3c"/><path d="M2 8l7-6 5 5-7 6z" fill="#8a95a8"/><path d="M2 8l7-6 1.500 1.500-7 6z" fill="#d5deea"/>',
    trofeu: '<path d="M6 3h12v7a6 6 0 0 1-12 0z" fill="#ffd21f"/><path d="M6 5H2v3a4 4 0 0 0 4 4M18 5h4v3a4 4 0 0 1-4 4" fill="none" stroke="#e0a800" stroke-width="2"/><path d="M10.500 15h3v4h-3z" fill="#e0a800"/><path d="M7 19h10v3H7z" fill="#a8683a"/>',
    ok: '<path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    vento: '<path d="M2 9h11a3 3 0 1 0-3-3M2 13h16a3 3 0 1 1-3 3M2 17h8a2.500 2.500 0 1 1-2.500 2.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    bau: '<path d="M2 11h20v10H2z" fill="#a8683a"/><path d="M4 4h16l2 7H2z" fill="#c98a4a"/><path d="M2 10h20v2.500H2z" fill="#ffc400"/><path d="M10 9h4v6h-4z" fill="#ffe97a"/><path d="M11.300 11h1.500v2.500h-1.500z" fill="#26233f"/>',
    carta: '<path d="M2 5h20v15H2z" fill="#fff3d6"/><path d="M2 5l10 9 10-9z" fill="#ffd98a"/><path d="M2 20l8-8M22 20l-8-8" stroke="#d9a24a" stroke-width="1.300"/><path d="M12 17.500c-3-2-3.700-3.200-3.700-4.500a1.900 1.900 0 0 1 3.700-.6 1.900 1.900 0 0 1 3.700.6c0 1.300-.7 2.500-3.700 4.500z" fill="#ff3d62"/>',
    volta: '<path d="M14 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',
    loja: '<path d="M4 9h16l1.500 12h-19z" fill="#ff4f6d"/><path d="M4 9h16l.4 3H3.600z" fill="#ff8a9d"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    cofre: '<path d="M4 9c0-3 4-5 9-5s8 3 8 7c0 3-1.500 5-3 6v4h-4v-2h-4v2H6v-4c-1.200-.8-2-2-2.300-3H1.500V9.500H4z" fill="#ff8ab0"/><path d="M10 6.500h5" stroke="#8b2f5a" stroke-width="2" stroke-linecap="round"/><circle cx="7.500" cy="10.500" r="1.200" fill="#26233f"/>',
    avatar: '<path d="M3 21l9-18 9 18z" fill="#7a3cf0"/><path d="M5 17h14l2 4H3z" fill="#ffd21f"/><path d="M12 8l1 2 2.200.3-1.600 1.500.4 2.200-2-1-2 1 .4-2.200-1.600-1.500 2.200-.3z" fill="#fff3a0"/>',
    espada: '<path d="M20 2l2 2-1 5-9.500 9.500-4-4L17 5z" fill="#dfe9f8"/><path d="M20 2l2 2-12.500 12.500-2-2z" fill="#fff"/><path d="M4.500 12.500l7 7-1.700 1.700-2.600-2.600L4 21.800 2.200 20l3.200-3.200-2.600-2.600z" fill="#ffb31a"/>',
    raio: '<path d="M14 1L4 14h6l-2 9 11-14h-7z" fill="#ffd21f" stroke="#14213d" stroke-width="1.200" stroke-linejoin="round"/>',
    sombra: '<path d="M12 1.500c5 0 8.500 3.700 8.500 8.800V22l-3-2.300-2.700 2.300-2.800-2.300L9.200 22l-2.700-2.300-3 2.300V10.300C3.500 5.200 7 1.500 12 1.500z" fill="#0e6b3a"/><path d="M12 1.500c5 0 8.500 3.700 8.500 8.800V14C18 8 13 6 6 6.500 7.300 3.400 9.300 1.500 12 1.500z" fill="#2fae4a"/><ellipse cx="8.700" cy="11.500" rx="1.900" ry="2.500" fill="#c8ff6a"/><ellipse cx="15.300" cy="11.500" rx="1.900" ry="2.500" fill="#c8ff6a"/>',
    morcego: '<path d="M12 8l1.500-3 1 2.200C17 4.500 20 4.500 23 6c-1 1.700-1 3.200-.6 5-1.900-.4-3.300.2-4.200 1.800-1.300-.7-2.400-.3-3.200 1.200L12 19l-3-5c-.8-1.500-1.900-1.900-3.200-1.200C4.900 11.200 3.500 10.600 1.600 11 2 9.200 2 7.700 1 6c3-1.500 6-1.500 8.500 1.200l1-2.200z" fill="#2b2036"/><circle cx="10.600" cy="10.400" r="1" fill="#ff4a5e"/><circle cx="13.400" cy="10.400" r="1" fill="#ff4a5e"/>',
    escudo: '<path d="M12 1.500l9 3v7c0 6-4 9.500-9 11.500-5-2-9-5.500-9-11.500v-7z" fill="#2f7bff"/><path d="M12 1.500v21.500c-5-2-9-5.500-9-11.500v-7z" fill="#5fa2ff"/><path d="M12 6l1.700 3.400 3.800.6-2.700 2.700.6 3.800-3.400-1.800-3.400 1.800.6-3.800L6.500 10l3.800-.6z" fill="#fff"/>',
    ampulheta: '<path d="M5 2h14v3H5zM5 19h14v3H5z" fill="#b77b3c"/><path d="M7 5h10c0 4-3 5.500-3 7s3 3 3 7H7c0-4 3-5.500 3-7S7 9 7 5z" fill="#dff6ff"/><path d="M8.500 8h7L12 12zM8 19c0-3 4-4 4-4s4 1 4 4z" fill="#ffb31a"/>'
  };
  const svg = (s, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`;
  return {
    HEROIS, PELES, CABELOS, CORTES, ITENS, DUO, CLASSES, CORES, BASE, MUNDOS, BICHOS, FASES, DCORES, RAR, cena, heroi, viva,
    cabeca: (id, cls, vis) => img("c-" + id, cls, vis && Object.keys(vis).length ? { tipo: "cabeca", hero: id, ...vis } : null), dragao: (f, dorme, cls) => img((dorme ? "z-" : "d-") + f, cls), peca: (id, cls) => img("p-" + id, cls), mascote: (id, cls) => img("s-" + id, cls), bicho: (id, cls) => img("b-" + id, cls),
    fig: (id, cls = "") => svg(F[id] || F.estrela, "fi " + cls), ui: (id, cls) => svg(U[id], cls), FIGS: Object.keys(F)
  };
})();
if (typeof module !== "undefined") module.exports = Arte;
