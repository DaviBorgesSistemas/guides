#!/usr/bin/env python3
"""Baixa as N primeiras imagens de uma busca no Pinterest.

Setup (uma vez):
    pip install playwright requests
    playwright install chromium

Uso:
    python pinterest_dl.py "gato laranja" 30
    python pinterest_dl.py "arquitetura brutalista" 50 -o minhas_fotos
    python pinterest_dl.py "cafe" 20 --ver     # abre o navegador visível (útil se pedir login)
"""
import argparse
import re
import sys
from pathlib import Path
from urllib.parse import quote_plus

import requests
from playwright.sync_api import sync_playwright

TAMANHOS_OK = re.compile(r"pinimg\.com/(236x|474x|564x|736x)/(.+)$")
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}


def coletar(query: str, n: int, headless: bool) -> list[str]:
    """Rola a página de busca e devolve até n caminhos únicos de imagem."""
    achados: dict[str, None] = {}  # dict preserva a ordem de aparição
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=headless)
        page = browser.new_page(viewport={"width": 1400, "height": 1000}, locale="pt-BR")
        page.goto(
            f"https://www.pinterest.com/search/pins/?q={quote_plus(query)}",
            wait_until="domcontentloaded",
        )
        page.wait_for_timeout(3000)

        sem_novidade = 0
        while len(achados) < n and sem_novidade < 6:
            antes = len(achados)
            srcs = page.eval_on_selector_all(
                "img[src*='pinimg.com']", "els => els.map(e => e.src)"
            )
            for src in srcs:
                m = TAMANHOS_OK.search(src)  # ignora avatares e ícones
                if m:
                    achados.setdefault(m.group(2))
            sem_novidade = sem_novidade + 1 if len(achados) == antes else 0
            page.mouse.wheel(0, 3000)
            page.wait_for_timeout(1500)
        browser.close()
    return list(achados)[:n]


def baixar(caminho: str, destino: Path) -> bool:
    """Tenta a versão original; se falhar, cai para 736x."""
    for tam in ("originals", "736x"):
        r = requests.get(f"https://i.pinimg.com/{tam}/{caminho}", headers=HEADERS, timeout=30)
        if r.status_code == 200 and r.content:
            destino.with_suffix(Path(caminho).suffix or ".jpg").write_bytes(r.content)
            return True
    return False


def main():
    ap = argparse.ArgumentParser(description="Baixa imagens de uma busca do Pinterest")
    ap.add_argument("busca")
    ap.add_argument("quantidade", type=int)
    ap.add_argument("-o", "--saida", default=None, help="pasta de saída")
    ap.add_argument("--ver", action="store_true", help="mostra o navegador")
    a = ap.parse_args()

    pasta = Path(a.saida or re.sub(r"\W+", "_", a.busca).strip("_"))
    pasta.mkdir(parents=True, exist_ok=True)

    print(f"Buscando '{a.busca}'...")
    caminhos = coletar(a.busca, a.quantidade, headless=not a.ver)
    if not caminhos:
        sys.exit("Nada encontrado. Tente --ver (pode ser tela de login/captcha).")

    ok = 0
    for i, c in enumerate(caminhos, 1):
        if baixar(c, pasta / f"{i:03d}"):
            ok += 1
            print(f"[{i}/{len(caminhos)}] ok")
        else:
            print(f"[{i}/{len(caminhos)}] falhou")
    print(f"Pronto: {ok} imagens em {pasta.resolve()}")
    if ok < a.quantidade:
        print("Veio menos que o pedido: o Pinterest pode ter pedido login ou acabado os resultados.")


if __name__ == "__main__":
    main()
