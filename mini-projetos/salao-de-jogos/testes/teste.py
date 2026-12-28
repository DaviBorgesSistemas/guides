"""Abre os 18 jogos, começa uma partida em cada um e falha se houver erro na página."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parent.parent / "index.html").as_uri()
mesas = "tafl morris duel ludo paths damas gamao reversi mancala go patolli lasers onca quatro domino".split()
jogos = [("#goChess", "#menu", "#new", "#back", "#chessHub"),
         ("#goSenet", "#sMenu", "#sNew", "#sBack", "#sHub"),
         ("#goUr", "#uMenu", "#uNew", "#uBack", "#uHub")]
jogos += [(f"#go-{j}", "#gMenu", "#gNew", "#gBack", "#gHub") for j in mesas]

with sync_playwright() as p:
    navegador = p.chromium.launch()
    pagina = navegador.new_page(viewport={"width": 390, "height": 760})
    erros = []
    pagina.on("pageerror", lambda e: erros.append(str(e)))
    pagina.goto(url)
    for cartao, menu, comecar, voltar, inicio in jogos:
        pagina.click(cartao)
        pagina.click(comecar)
        pagina.wait_for_timeout(300)
        pagina.click(voltar)
        pagina.click(inicio)
        print("ok", cartao)
    navegador.close()
assert not erros, erros
print("18 jogos abertos sem erros")
