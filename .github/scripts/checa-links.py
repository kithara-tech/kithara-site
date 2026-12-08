#!/usr/bin/env python3
"""Confere que todo href/src local das páginas publicadas aponta para um arquivo que existe.

Roda sobre as mesmas pastas que o deploy publica (ver pages.yml). Links externos,
âncoras, mailto:, tel: e wa.me ficam de fora. Sai com código 1 se achar link quebrado.
"""
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit, unquote

RAIZ = Path(__file__).resolve().parents[2]
<<<<<<< HEAD
PUBLICADO = ["index.html", "cases", "tecnologia", "palestras", "sobre", "pablo", "materiais",
             "investidores", "proposta", "assets"]
=======
PUBLICADO = ["index.html", "cases", "tecnologia", "sobre", "pablo", "materiais",
             "investidores", "proposta", "assets"]
>>>>>>> 4def81aa69ca1a31829b1708f38f13e1b3dff030
ATRIB = re.compile(r'''(?:href|src|poster)\s*=\s*["']([^"']+)["']''', re.I)

def paginas():
    for item in PUBLICADO:
        p = RAIZ / item
        if p.is_file() and p.suffix == ".html":
            yield p
        elif p.is_dir():
            yield from p.rglob("*.html")

def alvo(pagina: Path, url: str):
    partes = urlsplit(url)
    if partes.scheme or partes.netloc or url.startswith(("#", "mailto:", "tel:", "data:", "javascript:")):
        return None
    caminho = unquote(partes.path)
    if not caminho:
        return None
    base = RAIZ if caminho.startswith("/") else pagina.parent
    destino = (base / caminho.lstrip("/")).resolve()
    if destino.is_dir() or caminho.endswith("/"):
        destino = destino / "index.html"
    return destino

quebrados = []
total = 0
for pagina in sorted(paginas()):
    html = pagina.read_text(encoding="utf-8")
    html = re.sub(r"<!--.*?-->|<script\b[^>]*>.*?</script>", "", html, flags=re.S | re.I)
    for url in ATRIB.findall(html):
        destino = alvo(pagina, url)
        if destino is None:
            continue
        total += 1
        if not destino.exists():
            quebrados.append(f"{pagina.relative_to(RAIZ)}: {url}")

print(f"{total} links locais conferidos")
if quebrados:
    print(f"{len(quebrados)} quebrados:")
    print("\n".join("  " + q for q in quebrados))
    sys.exit(1)
