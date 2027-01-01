"""Mostra onde um ponto do cenario aparece em cada camera da sala, antes de renderizar.

cd godot && python3 ferramentas/enquadramento.py ../build/jogo.json alojamento 5.6,0,-3.3 0.62 [x,y,z altura ...]

Cada ponto e a base de um objeto no eixo do Godot, seguido da altura que serve
para medir o tamanho na tela. Cada linha traz o pixel da base e do topo, a
distancia, a altura em pixels e se o objeto inteiro esta a frente do fundo
assado. Rode na pasta godot, que guarda os fundos; jogo.json e gravado pela
ultima compilacao completa em ../build. A comparacao com o fundo so vale
antes de renderizar o objeto: um fundo que ja o contem responde sempre visivel.
As camaras saem no eixo do jogo (Z para cima); a geometria do cenario ja esta
no eixo do Godot.
"""
import json
import sys
import zlib
from pathlib import Path

import numpy as np

W, H = 704, 528


def godot(v):
    """Eixo do jogo (x, y, z com z para cima) -> eixo do Godot (y para cima)."""
    return np.array((v[0], v[2], -v[1]))


def depth(room, index):
    data = Path(f"fundos/{room}/{index}.depth").read_bytes()
    if data.startswith(b"C3DZ"):
        data = zlib.decompress(data[4:])
    return np.frombuffer(data, dtype="<f4").reshape(H, W)


def pixel(eye, axes, focal, point):
    q = np.asarray(point, float) - eye
    z = float(q @ axes[0])
    scale = W * focal / z
    return W / 2 + float(q @ axes[1]) * scale, H / 2 - float(q @ axes[2]) * scale, z


def main():
    args = sys.argv[1:]
    if len(args) < 4 or (len(args) - 2) % 2:
        raise SystemExit(__doc__)
    data = json.loads(open(args[0]).read())
    room = data["rooms"][args[1]]
    views = [(v["name"], [godot(v[k]) for k in ("fwd", "right", "up")], v["focal"]) for v in room["views"]]
    for base, height in zip(args[2::2], args[3::2]):
        base = np.array([float(c) for c in base.split(",")])
        height = float(height)
        print(f"{args[1]} base={base.tolist()} altura={height}")
        for i, (name, axes, focal) in enumerate(views):
            if float((base - godot(room["views"][i]["eye"])) @ axes[0]) <= 0.3:
                continue
            eye = godot(room["views"][i]["eye"])
            plate = depth(args[1], i)
            marks = [pixel(eye, axes, focal, base + np.array((0, h, 0))) for h in (0, height / 2, height)]
            inside = all(0 <= a < W and 0 <= b < H for a, b, _ in marks)
            clear = inside and all(z <= plate[int(b), int(a)] + 0.04 for a, b, z in marks)
            size = height * W * focal / marks[0][2]
            state = "visivel" if clear else ("dentro do quadro" if inside else "fora do quadro")
            print(f"  {name}: base=({marks[0][0]:.0f}, {marks[0][1]:.0f}) topo=({marks[2][0]:.0f}, {marks[2][1]:.0f}) "
                  f"distancia={marks[0][2]:.1f} m altura={size:.0f} px {state}")


if __name__ == "__main__":
    main()
