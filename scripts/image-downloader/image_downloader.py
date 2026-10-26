#!/usr/bin/env python3
"""Baixa as N primeiras imagens de uma busca no Pinterest ou no DeviantArt.

Setup (uma vez):
    pip install requests
    # Pinterest e feed do DeviantArt usam navegador:
    pip install playwright && playwright install chromium

Uso:
    python image_downloader.py pinterest "gato laranja" 30
    python image_downloader.py pinterest "arquitetura brutalista" 50 -o minhas_fotos --ver
    python image_downloader.py deviantart "pixel art city" 30
    python image_downloader.py deviantart "ui design" 50 --popular
    python image_downloader.py deviantart --galeria nome_do_artista 20
    python image_downloader.py deviantart --feed 40       # seu feed (exige login antes)
    python image_downloader.py login pinterest            # uma vez: entra e salva a sessão
    python image_downloader.py login deviantart
"""
import argparse
import re
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import quote_plus

import requests

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}
PERFIS = Path(__file__).parent / ".perfil"  # sessões salvas (cookies), uma pasta por site; fora do git
LOGIN_URL = {"pinterest": "https://www.pinterest.com/login/", "deviantart": "https://www.deviantart.com/users/login"}

TAMANHOS_OK = re.compile(r"pinimg\.com/(236x|474x|564x|736x)/(.+)$")
RSS = "https://backend.deviantart.com/rss.xml"
RSS_NS = {"media": "http://search.yahoo.com/mrss/"}
RSS_PAGINA = 60  # tamanho de página do feed RSS
URL_FEED_DA = "https://www.deviantart.com/watch/deviations"


# ---------------------------------------------------------------- navegador (compartilhado)
def contexto(p, site: str, headless: bool):
    """Abre o Chromium com o perfil persistente do site."""
    return p.chromium.launch_persistent_context(
        str(PERFIS / site), headless=headless, viewport={"width": 1400, "height": 1000}, locale="pt-BR",
    )


def login(site: str):
    """Abre o navegador para você entrar no site; a sessão fica salva no perfil."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(str(PERFIS / site), headless=False, locale="pt-BR")
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto(LOGIN_URL[site])
        input("Faça login na janela aberta e, quando estiver logado, volte aqui e aperte Enter... ")
        ctx.close()
    print("Sessão salva.")


# ---------------------------------------------------------------- Pinterest
def coletar_pinterest(query: str, n: int, headless: bool) -> list[str]:
    """Rola a página de busca e devolve até n caminhos únicos de imagem."""
    from playwright.sync_api import sync_playwright
    achados: dict[str, None] = {}  # dict preserva a ordem de aparição
    with sync_playwright() as p:
        ctx = contexto(p, "pinterest", headless)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()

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
        page.goto(f"https://www.pinterest.com/search/pins/?q={quote_plus(query)}", wait_until="domcontentloaded")
        page.wait_for_timeout(3000)
        page.mouse.move(700, 500)

        sem_novidade = 0
        while len(achados) < n and sem_novidade < 12:
            antes = len(achados)
            srcs = page.eval_on_selector_all("img[src*='pinimg.com']", "els => els.map(e => e.src)")
            for src in srcs:
                m = TAMANHOS_OK.search(src)  # ignora avatares e ícones
                if m:
                    achados.setdefault(m.group(2))
            sem_novidade = sem_novidade + 1 if len(achados) == antes else 0
            page.mouse.wheel(0, 800)  # passo menor que a viewport: o grid é virtualizado
            page.wait_for_timeout(1200)
        ctx.close()
    return list(achados)[:n]


def baixar_pinterest(caminho: str, destino: Path) -> bool:
    """Tenta a versão original; se falhar, cai para 736x."""
    for tam in ("originals", "736x"):
        r = requests.get(f"https://i.pinimg.com/{tam}/{caminho}", headers=HEADERS, timeout=30)
        if r.status_code == 200 and r.content:
            destino.with_suffix(Path(caminho).suffix or ".jpg").write_bytes(r.content)
            return True
    return False


def pinterest(a):
    if not a.busca or not a.quantidade:
        sys.exit("Informe busca e quantidade: image_downloader.py pinterest \"busca\" 30")
    pasta = Path(a.saida or re.sub(r"\W+", "_", a.busca).strip("_"))
    pasta.mkdir(parents=True, exist_ok=True)
    print(f"Buscando '{a.busca}'...")
    caminhos = coletar_pinterest(a.busca, a.quantidade, headless=not a.ver)
    if not caminhos:
        sys.exit("Nada encontrado. Tente --ver (pode ser tela de login/captcha).")
    ok = 0
    for i, c in enumerate(caminhos, 1):
        if baixar_pinterest(c, pasta / f"{i:03d}"):
            ok += 1
            print(f"[{i}/{len(caminhos)}] ok")
        else:
            print(f"[{i}/{len(caminhos)}] falhou")
    print(f"Pronto: {ok} imagens em {pasta.resolve()}")
    if ok < a.quantidade:
        print("Veio menos que o pedido: o Pinterest pode ter pedido login ou acabado os resultados.")


# ---------------------------------------------------------------- DeviantArt
def coletar_rss(q: str, n: int) -> list[str]:
    """Pagina o feed RSS público e devolve até n URLs únicas de imagem."""
    achados: dict[str, None] = {}
    offset = 0
    while len(achados) < n:
        r = requests.get(RSS, params={"q": q, "type": "deviation", "offset": offset}, headers=HEADERS, timeout=30)
        r.raise_for_status()
        itens = ET.fromstring(r.content).findall("./channel/item")
        if not itens:
            break
        for item in itens:
            media = item.find("media:content", RSS_NS)
            # medium="image" exclui vídeos, textos e outros tipos de deviation
            if media is not None and media.get("medium") == "image" and media.get("url"):
                achados.setdefault(media.get("url"))
        offset += RSS_PAGINA
        time.sleep(0.5)
    return list(achados)[:n]


def coletar_feed_da(n: int, headless: bool) -> list[str]:
    """Rola o feed de quem você segue e devolve até n URLs únicas de imagem."""
    from playwright.sync_api import sync_playwright
    achados: dict[str, str] = {}  # chave: caminho da imagem sem o token; valor: URL completa
    with sync_playwright() as p:
        ctx = contexto(p, "deviantart", headless)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto(URL_FEED_DA, wait_until="domcontentloaded")
        page.wait_for_timeout(4000)
        if re.search(r"/(users/login|join)", page.url):
            ctx.close()
            sys.exit("Sem sessão. Rode primeiro: python image_downloader.py login deviantart")

        sem_novidade = 0
        while len(achados) < n and sem_novidade < 12:
            antes = len(achados)
            srcs = page.eval_on_selector_all("img[src*='wixmp']", "els => els.map(e => e.src)")
            for src in srcs:
                if "/avatars/" in src:  # ignora fotos de perfil
                    continue
                achados.setdefault(src.split("?")[0].split("/v1/")[0], src)
            sem_novidade = sem_novidade + 1 if len(achados) == antes else 0
            page.mouse.wheel(0, 800)  # passo menor que a viewport: o feed carrega sob demanda
            page.wait_for_timeout(1200)
        ctx.close()
    return list(achados.values())[:n]


def baixar_urls(urls: list[str], pasta: Path) -> int:
    pasta.mkdir(parents=True, exist_ok=True)
    ok = 0
    for i, url in enumerate(urls, 1):
        ext = (re.search(r"\.(jpe?g|png|gif|webp)(?:\?|$)", url, re.I) or [None, "jpg"])[1].lower()
        destino = pasta / f"{i:03d}.{ext}"
        try:
            r = requests.get(url, headers=HEADERS, timeout=30)
            r.raise_for_status()
            destino.write_bytes(r.content)
            ok += 1
            print(f"[{i}/{len(urls)}] {destino.name}")
        except requests.RequestException as e:
            print(f"[{i}/{len(urls)}] falhou: {e}", file=sys.stderr)
    return ok


def deviantart(a):
    # `--galeria fulano 20` e `--feed 40`: o número cai em "busca"
    if (a.galeria or a.feed) and a.busca and a.busca.isdigit():
        a.quantidade = int(a.busca)
    n = a.quantidade or 30

    if a.feed:
        urls, nome = coletar_feed_da(n, headless=not a.ver), "feed"
        if not urls:
            sys.exit("Nada encontrado no feed. Rode com --ver para ver o que o DeviantArt está mostrando.")
    else:
        if a.galeria:
            q, nome = f"gallery:{a.galeria}", a.galeria
        elif a.busca:
            q, nome = a.busca, a.busca
        else:
            sys.exit("Informe a busca, --galeria USUARIO ou --feed.")
        if a.popular:
            q = f"boost:popular {q}"
        urls = coletar_rss(q, n)
        if not urls:
            sys.exit("Nada encontrado. Confira o termo (conteúdo adulto não aparece no feed).")

    pasta = Path(a.saida or re.sub(r"[^\w-]+", "_", nome).strip("_").lower() or "deviantart")
    ok = baixar_urls(urls, pasta)
    print(f"{ok}/{len(urls)} imagens salvas em {pasta}/")


# ---------------------------------------------------------------- CLI
def main():
    ap = argparse.ArgumentParser(description="Baixa imagens do Pinterest e do DeviantArt.")
    sub = ap.add_subparsers(dest="cmd", required=True)

    def comum(sp):
        sp.add_argument("busca", nargs="?", help="termo pesquisado (use aspas se tiver espaços)")
        sp.add_argument("quantidade", nargs="?", type=int, help="quantas imagens baixar")
        sp.add_argument("-o", "--saida", help="pasta de destino (padrão: nome da busca)")
        sp.add_argument("--ver", action="store_true", help="mostra o navegador (quando o modo usa navegador)")

    comum(sub.add_parser("pinterest", help="busca no Pinterest (usa navegador)"))
    da = sub.add_parser("deviantart", help="busca, galeria ou feed do DeviantArt")
    comum(da)
    da.add_argument("--popular", action="store_true", help="ordena a busca por popularidade")
    da.add_argument("--galeria", metavar="USUARIO", help="baixa da galeria de um artista em vez de buscar")
    da.add_argument("--feed", action="store_true", help="baixa do seu feed (exige login antes)")
    lg = sub.add_parser("login", help="entra no site uma vez e salva a sessão")
    lg.add_argument("site", choices=list(LOGIN_URL))

    a = ap.parse_args()
    {"pinterest": pinterest, "deviantart": deviantart}.get(a.cmd, lambda a: login(a.site))(a)


if __name__ == "__main__":
    main()
