#!/usr/bin/env python3
"""Baixa as N primeiras imagens de uma busca no Pinterest.

Setup (uma vez):
    pip install playwright requests
    playwright install chromium

Uso:
    python pinterest_dl.py "gato laranja" 30
    python pinterest_dl.py "arquitetura brutalista" 50 -o minhas_fotos
    python pinterest_dl.py --login             # uma vez: entra no Pinterest e salva a sessão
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
PERFIL = Path(__file__).parent / ".perfil"  # sessão salva (cookies); fica fora do git
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}


def coletar(query: str, n: int, headless: bool) -> list[str]:
    """Rola a página de busca e devolve até n caminhos únicos de imagem."""
    achados: dict[str, None] = {}  # dict preserva a ordem de aparição
    with sync_playwright() as p:
        browser = p.chromium.launch_persistent_context(
            str(PERFIL), headless=headless,
            viewport={"width": 1400, "height": 1000}, locale="pt-BR",
        )
        page = browser.pages[0] if browser.pages else browser.new_page()
        def on_response(resp):
            # a paginação vem em JSON (BaseSearchResource); pega tudo, mesmo o que não foi renderizado
            if "resource/" not in resp.url:
                return
            try:
                texto = resp.text().replace("\\/", "/")
            except Exception:
                return
            for m in re.finditer(r"pinimg\.com/(?:236x|474x|564x|736x)/([^\"\\\s]+)", texto):
                achados.setdefault(m.group(1))

        page.on("response", on_response)
        page.goto(
            f"https://www.pinterest.com/search/pins/?q={quote_plus(query)}",
            wait_until="domcontentloaded",
        )
        page.wait_for_timeout(3000)
        page.mouse.move(700, 500)

        sem_novidade = 0
        while len(achados) < n and sem_novidade < 12:
            antes = len(achados)
            srcs = page.eval_on_selector_all(
                "img[src*='pinimg.com']", "els => els.map(e => e.src)"
            )
            for src in srcs:
                m = TAMANHOS_OK.search(src)  # ignora avatares e ícones
                if m:
                    achados.setdefault(m.group(2))
            sem_novidade = sem_novidade + 1 if len(achados) == antes else 0
            page.mouse.wheel(0, 800)  # passo menor que a viewport: o grid é virtualizado
            page.wait_for_timeout(1200)
        browser.close()
    return list(achados)[:n]


def login():
    """Abre o navegador para você entrar no Pinterest; a sessão fica salva no perfil."""
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(str(PERFIL), headless=False, locale="pt-BR")
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto("https://www.pinterest.com/login/")
        input("Faça login na janela aberta e, quando estiver logado, volte aqui e aperte Enter... ")
        ctx.close()
    print("Sessão salva.")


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
    ap.add_argument("busca", nargs="?")
    ap.add_argument("quantidade", type=int, nargs="?")
    ap.add_argument("--login", action="store_true", help="faz login uma vez e salva a sessão")
    ap.add_argument("-o", "--saida", default=None, help="pasta de saída")
    ap.add_argument("--ver", action="store_true", help="mostra o navegador")
    a = ap.parse_args()
    if a.login:
        return login()
    if not a.busca or not a.quantidade:
        ap.error("informe busca e quantidade (ou use --login)")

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
