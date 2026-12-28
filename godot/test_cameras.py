"""Varre o piso caminhavel nas duas direcoes de cada corte, inclusive nas sobreposicoes."""
import json
from pathlib import Path
import numpy as np

from cameras import Camera

work = Path(__file__).resolve().parents[2] / "build-salmoura"
rooms = json.loads((work / "Salmoura/models.js").read_text()[15:-2])["rooms"]


def floor(name, room):
    w, h = room["size"]
    x, y = np.mgrid[.27:w-.26:.04, .27:h-.26:.04].reshape(2, -1)
    walk = np.ones(len(x), bool)
    if name == "corredor":  # exterior do L
        walk &= (x >= 9.6) | (y <= 2.4)
    for a, b, c, d in room["solids"]:
        dx = x - np.clip(x, a, c)
        dy = y - np.clip(y, b, d)
        walk &= dx*dx + dy*dy >= .269**2
    entries = [door["spawn"] for source in rooms.values() for door in source["doors"] if door["to"] == name]
    return np.r_[x[walk], [p[0] for p in entries]], np.r_[y[walk], [p[1] for p in entries]]


def check(name, room):
    x, y = floor(name, room)
    covered = np.zeros(len(x), bool)
    exits = set()
    for i, view in enumerate(room["views"]):
        cam = Camera(work / "assado-704" / name, i)
        label = name + "/" + view["name"]
        # viewAt conserva a camera anterior enquanto ela ainda cobre o ponto.
        area = np.zeros(len(x), bool)
        for a, b, c, d in view["zone"]:
            area |= (x >= a) & (x <= c) & (y >= b) & (y <= d)
        covered |= area
        u, v = x[area], y[area]
        body = np.stack([np.column_stack((u, v, np.full_like(u, z))) for z in (0, .95, 1.45, 1.78)])
        margin, clear, _ = cam.project(body)
        assert margin.min() > 6, (label, "fora do quadro", margin.min())
        for j, door in enumerate(room["doors"]):
            a, b = door["at"]
            near = (u-a)**2 + (v-b)**2 <= 1.2**2
            if not near.any():
                continue
            exits.add(j)
            assert j in dict(view["signs"]), (label, door["to"], "sem sinal")
            assert (clear[2:, near].max(axis=0) > -.04).all(), (label, door["to"], "Dalva oculta")
            # Centro da porta e sinal livres de objetos do cenario.
            points = np.array([(a, b, z) for z in (1.1, room["signZ"])])
            edge, depth, _ = cam.project(points)
            assert edge.min() >= 20 and depth.min() > -.04, (label, door["to"], edge, depth)
    assert covered.all(), (name, "piso sem camera", x[~covered], y[~covered])
    assert len(exits) == len(room["doors"]), (name, "saida inacessivel")
    return len(x)


count = sum(check(n, r) for n, r in rooms.items())
check("alagada",rooms["bombas"])
print("OK:", count, "posicoes,", sum(len(r["doors"]) for r in rooms.values()), "saidas com sinal")
