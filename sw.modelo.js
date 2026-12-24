// Guarda o jogo no celular, para abrir rápido e sem internet. A versão muda sozinha quando um arquivo muda (ferramentas/versao.py).
const V = "missao-%V%", ARQ = %L%;
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => Promise.all(ARQ.map(a => fetch(a, { cache: "reload" }).then(r => { if (!r.ok) throw 0; return c.put(a, r); })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("missao-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;   // o banco vai sempre direto
  const guarda = () => caches.open(V).then(c => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true }));
  if (u.pathname.endsWith("/config.js")) { e.respondWith(fetch(e.request, { cache: "no-store" }).then(r => { if (r.ok) { const x = r.clone(); caches.open(V).then(c => c.put("config.js", x)); } return r; }).catch(guarda)); return; }   // o endereço do banco pode mudar sem versão nova
  e.respondWith(guarda().then(r => r || fetch(e.request)));
});
