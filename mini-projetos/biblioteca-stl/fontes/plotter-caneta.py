"""Suporte de caneta BIC Cristal para a Ender 3 V2 (modo plotter).

Uso:  pip install manifold3d numpy
      python fontes/plotter-caneta.py
Medidas em mm. Todas as peças saem na posição de impressão (sem suportes).
"""
import base64
import json
import struct
from pathlib import Path

import numpy as np
from manifold3d import Manifold

FURO_GUIA = 8.8                  # a caneta precisa correr solta
ANEIS = (7.9, 8.2, 8.5)          # imprima os 3 e use o que apertar sem forçar
ALTURA = 40.0
TUBO_D = 14.0

# Fixação nos 2 parafusos do suporte do CR Touch (lado esquerdo). ESTIMATIVAS.
# x = 0 é a lateral direita da capa; -Y é a frente.
FACE_SUPORTE = -55.0             # face externa do suporte do CR Touch
EIXO_X, EIXO_Y = -60.0, -24.0    # centro da caneta, à frente do sensor
Z_PARAFUSOS = 34.0               # altura dos parafusos, com a base do tubo em 0
SEG = 96


def caixa(x0, x1, y0, y1, z0, z1):
    return Manifold.cube((x1 - x0, y1 - y0, z1 - z0)).translate((x0, y0, z0))


def cilindro(d, h, x=0.0, y=0.0, z=0.0):
    return Manifold.cylinder(h, d / 2, d / 2, SEG).translate((x, y, z))


def suporte():
    """Tubo à frente do CR Touch e placa presa pelos parafusos do suporte dele."""
    z0 = Z_PARAFUSOS - 6
    peca = cilindro(TUBO_D, ALTURA, x=EIXO_X, y=EIXO_Y)
    peca += caixa(FACE_SUPORTE - 4, FACE_SUPORTE, EIXO_Y, 18, z0, ALTURA)

    # ganchos do elástico, com a parte de baixo inclinada
    for lado in (-1, 1):
        def bloco(a, b, za, zb):
            y0, y1 = sorted((EIXO_Y + lado * a, EIXO_Y + lado * b))
            return caixa(EIXO_X - 1.5, EIXO_X + 1.5, y0, y1, za, zb)
        peca += Manifold.batch_hull([bloco(5.5, 6.5, 4, 11), bloco(10, 11, 8, 11)])
        peca += bloco(10, 11.5, 8, 13.5)

    peca -= cilindro(FURO_GUIA, ALTURA + 2, x=EIXO_X, y=EIXO_Y, z=-1)
    # um rasgo comprido aceita os 2 parafusos M3 com até ~22 mm entre centros
    z = Z_PARAFUSOS - 1.7
    peca -= caixa(FACE_SUPORTE - 8, FACE_SUPORTE + 2, -10, 16, z, z + 3.4)
    return peca


def anel(furo):
    return cilindro(15, 7) - cilindro(furo, 9, z=-1) - caixa(0, 9, -0.6, 0.6, -1, 8)


def aneis():
    """Anéis com fenda; a quantidade de entalhes indica o tamanho (1 = menor)."""
    conjunto = Manifold()
    for i, furo in enumerate(ANEIS):
        argola = anel(furo)
        for n in range(i + 1):
            entalhe = cilindro(1.6, 9, x=-7.5, z=-1)
            argola -= entalhe.rotate((0, 0, (n - i / 2) * 20))
        conjunto += argola.translate((i * 19, 0, 0))
    return conjunto


def salvar(peca, caminho):
    malha = peca.to_mesh()
    v = np.asarray(malha.vert_properties)[:, :3]
    faces = np.asarray(malha.tri_verts)
    with open(caminho, "wb") as f:
        f.write(b"\0" * 80 + struct.pack("<I", len(faces)))
        for tri in v[faces]:
            n = np.cross(tri[1] - tri[0], tri[2] - tri[0])
            n = n / (np.linalg.norm(n) or 1)
            f.write(struct.pack("<12fH", *n, *tri.flatten(), 0))


def montagem():
    """Vista ilustrativa: caneta e elástico são só referência, não se imprimem."""
    eixo = EIXO_X
    corpo = Manifold.cylinder(140, 4.1, 4.1, 6).translate((eixo, EIXO_Y, -20))
    ponta = Manifold.cylinder(8, 0.6, 3.5, 24).translate((eixo, EIXO_Y, -28))
    tampa = cilindro(8.6, 8, x=eixo, y=EIXO_Y, z=120)

    def no(x, y, z):
        return Manifold.sphere(0.8, 12).translate((x, EIXO_Y + y, z))

    caminho = [(eixo, -10.6, 11.5), (eixo + 5.5, -7.8, ALTURA + 7.8),
               (eixo + 5.5, 7.8, ALTURA + 7.8), (eixo, 10.6, 11.5)]
    elastico = Manifold()
    for a, b in zip(caminho, caminho[1:]):
        elastico += Manifold.batch_hull([no(*a), no(*b)])
    return [((0.39, 0.40, 0.95), suporte()),
            ((0.95, 0.78, 0.25), anel(ANEIS[1]).translate((eixo, EIXO_Y, ALTURA))),
            ((0.80, 0.84, 0.90), corpo),
            ((0.20, 0.35, 0.85), ponta + tampa),
            ((0.85, 0.30, 0.25), elastico)]


def cabecote():
    """Esquema do cabeçote, fora de escala real: serve só para mostrar onde prender."""
    contorno = [(-42, 0), (-8, 0), (0, 9), (-2, 24), (0, 40), (-7, 47),
                (-43, 47), (-50, 40), (-48, 24), (-50, 9)]
    faces = [caixa(x - 0.1, x + 0.1, -22, -21.8, z - 0.1, z + 0.1) for x, z in contorno]
    faces += [caixa(x - 0.1, x + 0.1, 19.8, 20, z - 0.1, z + 0.1) for x, z in contorno]
    capa = Manifold.batch_hull(faces)
    grade = Manifold()
    for linha in range(6):                                         # colmeia na frente
        for coluna in range(6):
            x = -40 + coluna * 6 + (linha % 2) * 3
            furo = cilindro(4.6, 8).rotate((90, 0, 0)).translate((x, -17, 9 + linha * 5.6))
            capa -= furo
    for i in range(-2, 3):                                         # grade lateral
        capa -= caixa(-4, 3, -10 + abs(i), 10 - abs(i), 23 + i * 4.5, 25 + i * 4.5)
    bico = caixa(-33, -17, -8, 8, -13, 0) + Manifold.cylinder(7, 0.7, 4, 24).translate((-25, 0, -20))
    sensor = caixa(-68, -56, -10, 6, 0, Z_PARAFUSOS - 7) + cilindro(3, 10, x=-62, y=-2, z=-10)
    suporte_sensor = caixa(FACE_SUPORTE, -50, -12, 18, Z_PARAFUSOS - 6, ALTURA + 2)
    suporte_sensor += caixa(-68, -50, -10, 6, Z_PARAFUSOS - 7, Z_PARAFUSOS - 6)
    parafusos = Manifold()
    for y in (-4.0, 10.0):
        cabeca = Manifold.cylinder(3, 2.8, 2.8, 24).rotate((0, 90, 0))
        parafusos += cabeca.translate((FACE_SUPORTE - 7, y, Z_PARAFUSOS))
    carro = caixa(-52, 2, 24, 27, 6, 56)
    trilho = caixa(-90, 45, 30, 50, 18, 38)
    return [((0.30, 0.30, 0.33), capa),
            ((0.80, 0.62, 0.30), bico),
            ((0.62, 0.66, 0.70), sensor),
            ((0.75, 0.22, 0.22), suporte_sensor),
            ((0.90, 0.92, 0.95), parafusos),
            ((0.55, 0.57, 0.60), carro),
            ((0.18, 0.18, 0.20), trilho)]


def salvar_montagem(pasta):
    temp = pasta / "_parte.stl"
    partes = []
    for cor, peca in montagem() + cabecote():
        salvar(peca, temp)
        partes.append({"cor": cor, "stl": base64.b64encode(temp.read_bytes()).decode()})
    temp.unlink()
    destino = pasta.parent / "montagens"
    destino.mkdir(exist_ok=True)
    (destino / "plotter-caneta.js").write_text(
        f"MONTAGENS['plotter-caneta']={json.dumps(partes)};\n", encoding="utf-8")


if __name__ == "__main__":
    pasta = Path(__file__).parent.parent / "stl"
    salvar_montagem(pasta)
    for nome, peca in (("suporte-caneta", suporte()), ("aneis-caneta", aneis())):
        salvar(peca, pasta / f"{nome}.stl")
        x0, y0, z0, x1, y1, z1 = peca.bounding_box()
        print(f"{nome}: {x1 - x0:.1f} x {y1 - y0:.1f} x {z1 - z0:.1f} mm, "
              f"{len(peca.decompose())} corpo(s), {peca.volume() / 1000:.1f} cm3, status {peca.status()}")
