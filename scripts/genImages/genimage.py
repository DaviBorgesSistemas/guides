import sys
import urllib.request
from pathlib import Path

URL = "https://picsum.photos/500"
SCRIPT_DIR = Path(__file__).resolve().parent


def baixar_imagem(indice: int) -> None:
    destino = SCRIPT_DIR / f"imagem_{indice}.jpg"
    urllib.request.urlretrieve(URL, destino)
    print(f"Salva: {destino.name}")


def main() -> None:
    if len(sys.argv) != 2:
        print("Uso: python genimage.py <quantidade de imagens>")
        sys.exit(1)

    try:
        quantidade = int(sys.argv[1])
    except ValueError:
        print("Erro: informe um numero inteiro para a quantidade.")
        sys.exit(1)

    if quantidade <= 0:
        print("Erro: a quantidade deve ser maior que zero.")
        sys.exit(1)

    for i in range(1, quantidade + 1):
        baixar_imagem(i)

    print(f"Concluido: {quantidade} imagem(ns) salva(s) em {SCRIPT_DIR}")


if __name__ == "__main__":
    main()
