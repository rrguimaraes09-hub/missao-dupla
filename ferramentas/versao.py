# Refaz o sw.js com a lista de arquivos e uma versão tirada do conteúdo. Rode na pasta do jogo depois de mudar qualquer arquivo: python3 ferramentas/versao.py
import hashlib, json, os
arq = ["index.html", "manifest.webmanifest", "config.js"] + sorted(f for f in os.listdir(".") if f.endswith(".js") and f not in ("sw.js", "sw.modelo.js", "config.js"))
for p in ("img", "icones", "fontes"): arq += sorted(f"{p}/{f}" for f in os.listdir(p) if not f.endswith(".txt"))
h = hashlib.sha256()
for a in arq: h.update(a.encode()); h.update(open(a, "rb").read())
t = open("sw.modelo.js", encoding="utf8").read(); h.update(t.encode())
open("sw.js", "w", encoding="utf8").write(t.replace("%V%", h.hexdigest()[:10]).replace("%L%", json.dumps(["./"] + arq[1:])))
print(len(arq), "arquivos, versão", h.hexdigest()[:10])
