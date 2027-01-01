"""Procura posicoes livres, encostadas em parede, para um objeto de piso na sala.

cd godot && python3 ferramentas/candidatos.py ../build/jogo.json alojamento 0.6,0.5,0.9 [--mostra 12]

Os tres numeros sao largura, profundidade e altura da caixa do objeto, em
metros. A ferramenta percorre cada parede em passos de 20 cm com a caixa
encostada (3 cm de folga), descarta o que bate em movel, outra parede, porta,
ponto de interacao ou canto de navegacao, e mostra as melhores posicoes: em cada
camera, a altura em pixels e a fracao do objeto que entra no quadro e fica a
frente do fundo assado. As posicoes saem no eixo do Godot (x, z). O fundo precisa
ser de antes do objeto: um fundo que ja o contem responde sempre visivel.
"""
import json
import sys
import zlib
from pathlib import Path

import numpy as np

W, H = 704, 528
FOLGA = 0.03


def godot(v):
    """Eixo do jogo (x, y, z com z para cima) -> eixo do Godot (y para cima)."""
    return np.array((v[0], v[2], -v[1]))


def depth(room, index):
    data = Path(f"fundos/{room}/{index}.depth").read_bytes()
    if data.startswith(b"C3DZ"):
        data = zlib.decompress(data[4:])
    return np.frombuffer(data, dtype="<f4").reshape(H, W)


def caixas(solids):
    """Solids [x0, y0, x1, y1] do jogo -> (x0, z0, x1, z1) no Godot."""
    return [(s[0], -s[3], s[2], -s[1]) for s in solids]


def overlap(a, b, margem=0.0):
    return a[0] - margem < b[2] and b[0] < a[2] + margem and a[1] - margem < b[3] and b[1] < a[3] + margem


def main():
    args = sys.argv[1:]
    mostra = 12
    if "--mostra" in args:
        k = args.index("--mostra")
        mostra = int(args[k + 1])
        del args[k:k + 2]
    if len(args) != 3:
        raise SystemExit(__doc__)
    nome, medidas = args[1], [float(c) for c in args[2].split(",")]
    sala = json.loads(Path(args[0]).read_text())["rooms"][nome]
    larg, prof, alt = medidas
    lados = [c for c in caixas(sala["solids"]) if min(c[2] - c[0], c[3] - c[1]) <= 0.3]
    moveis = [c for c in caixas(sala["solids"]) if min(c[2] - c[0], c[3] - c[1]) > 0.3]
    pontos = [godot(v)[:2] for v in sala["spots"].values()] + [np.array((d["at"][0], -d["at"][1])) for d in sala["doors"]]
    cantos = [np.array((c[0], -c[1])) for c in sala["navigation"]["corners"]]
    rotas = [[(e[0], -e[1]), (e[2], -e[3])] for e in sala["navigation"]["walls"]]
    vistas = [(v["name"], godot(v["eye"]), [godot(v[k]) for k in ("fwd", "right", "up")], v["focal"]) for v in sala["views"]]
    fundos = [depth(nome, i) for i in range(len(vistas))]
    # Cada parede rende duas fileiras de posicoes, uma de cada face.
    fileiras = []
    for c in lados:
        if c[2] - c[0] >= c[3] - c[1]:
            fileiras += [(c[0], c[2], c[1], "z-", c), (c[0], c[2], c[3], "z+", c)]
        else:
            fileiras += [(c[1], c[3], c[0], "x-", c), (c[1], c[3], c[2], "x+", c)]
    amostras = [(dx, dz, dy) for dy in (0, 1) for dx, dz in ((-.5, -.5), (.5, -.5), (-.5, .5), (.5, .5))] + [(0, 0, 1), (0, 0, 0)]
    vistos, candidatos = set(), []
    for lo, hi, face, lado, parede in fileiras:
        for t in np.arange(lo + larg / 2 + 0.1, hi - larg / 2 - 0.1 + 1e-6, 0.2):
            if lado == "z-":
                x, z, caixa = t, face - FOLGA - prof / 2, (t - larg / 2, face - FOLGA - prof, t + larg / 2, face - FOLGA)
            elif lado == "z+":
                x, z, caixa = t, face + FOLGA + prof / 2, (t - larg / 2, face + FOLGA, t + larg / 2, face + FOLGA + prof)
            elif lado == "x-":
                x, z, caixa = face - FOLGA - larg / 2, t, (face - FOLGA - larg, t - prof / 2, face - FOLGA, t + prof / 2)
            else:
                x, z, caixa = face + FOLGA + larg / 2, t, (face + FOLGA, t - prof / 2, face + FOLGA + larg, t + prof / 2)
            if (round(x, 2), round(z, 2)) in vistos:
                continue
            vistos.add((round(x, 2), round(z, 2)))
            if any(overlap(caixa, c) for c in lados if c is not parede) or any(overlap(caixa, c, 0.08) for c in moveis):
                continue
            if any(np.hypot(x - p[0], z - p[1]) < 0.75 for p in pontos) or any(np.hypot(x - c[0], z - c[1]) < 0.4 for c in cantos):
                continue
            livre = min((min(segmento(px, pz, *r) for px, pz in ((caixa[0], caixa[1]), (caixa[2], caixa[1]), (caixa[0], caixa[3]), (caixa[2], caixa[3]))) for r in rotas), default=9.0)
            linhas, textos = [], []
            for i, (nm, olho, eixos, focal) in enumerate(vistas):
                dentro = frente = 0
                for dx, dz, dy in amostras:
                    q = np.array((x + dx * larg, dy * alt, z + dz * prof)) - olho
                    d = float(q @ eixos[0])
                    if d <= 0.3:
                        continue
                    s = W * focal / d
                    a, b = W / 2 + float(q @ eixos[1]) * s, H / 2 - float(q @ eixos[2]) * s
                    if 0 <= a < W and 0 <= b < H:
                        dentro += 1
                        frente += d <= fundos[i][int(b), int(a)] + 0.04
                q = np.array((x, alt / 2, z)) - olho
                d = float(q @ eixos[0])
                px = alt * W * focal / d if d > 0.3 else 0.0
                linhas.append((dentro / 10, frente / 10, px))
                textos.append(f"{nm}: {px:.0f} px, quadro {dentro * 10}%, frente {frente * 10}%")
            nota = sum(min(quadro, frente) * min(px, 110) * (0.25 if 0.05 < quadro < 0.9 else 1.0) for quadro, frente, px in linhas)
            if nota > 0:
                candidatos.append((nota, (round(float(x), 2), round(float(z), 2)), livre, textos))
    candidatos.sort(key=lambda c: -c[0])
    escolhidos = []
    for c in candidatos:
        if all(np.hypot(c[1][0] - e[1][0], c[1][1] - e[1][1]) >= 0.7 for e in escolhidos):
            escolhidos.append(c)
        if len(escolhidos) >= mostra:
            break
    print(f"{nome}: objeto {larg}x{prof}x{alt} m, {len(candidatos)} posicoes livres encostadas em parede")
    for nota, pos, livre, textos in escolhidos:
        print(f"  ({pos[0]}, {pos[1]})  nota {nota:.0f}  rota mais proxima {livre:.1f} m")
        for t in textos:
            print(f"      {t}")


def segmento(px, pz, a, b):
    """Distancia do ponto (px, pz) ao segmento a-b, no plano."""
    a, b = np.array(a), np.array(b)
    ab = b - a
    t = 0.0 if ab @ ab == 0 else min(1.0, max(0.0, (np.array((px, pz)) - a) @ ab / (ab @ ab)))
    return float(np.hypot(*(np.array((px, pz)) - (a + t * ab))))


if __name__ == "__main__":
    main()
