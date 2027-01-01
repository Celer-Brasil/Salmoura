"""Confere o projeto versionado sem depender do editor, do Blender ou do SDK."""
import hashlib
import json
from pathlib import Path
import re
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]


def check(condition, message):
    if not condition:
        raise ValueError(message)


def check_resources():
    for suffix in ("*.tscn", "*.tres"):
        for source in ROOT.rglob(suffix):
            rel = source.relative_to(ROOT)
            if rel.parts[0] in (".godot", "export"):
                continue
            for ref in re.findall(r'^\[ext_resource .*?path="([^"]+)"', source.read_text(), re.M):
                target = Path(ref.removeprefix("res://"))
                check(ref.startswith("res://") and not target.is_absolute() and ".." not in target.parts
                      and (ROOT / target).is_file(), f"{rel}: referencia ausente ou externa {ref}")
    rooms = {p.stem for p in (ROOT/"salas").glob("*.tscn")}
    puzzles = {p.stem for p in (ROOT/"jogo/desafios").glob("*.tres")}
    check(rooms == {p.stem for p in (ROOT/"cenarios").glob("*.tscn")}, "Cada sala precisa de um cenario")
    check(len(rooms) == 23 and len(puzzles) == 36, "Confira as salas e os desafios")
    check(puzzles == {p.stem for p in (ROOT/"interface/desafios").glob("*.tscn")},
          "As pranchas e as fichas de desafio devem corresponder")
    return rooms


def check_plates(rooms):
    base = ROOT/"fundos"
    expected = set()
    count = 0
    for name in sorted(rooms | {"alagada"}):
        folder = base/name
        meta = folder/"c3d.json"
        expected.add(meta)
        views = json.loads(meta.read_text())["views"]
        check(views, f"{name}: sala sem fundo")
        for index, view in enumerate(views):
            for kind in ("png", "depth"):
                path = folder/f"{index}.{kind}"
                expected.add(path)
                data = path.read_bytes()
                check(hashlib.sha256(data).hexdigest() == view[kind], f"Fundo alterado em {path}")
                if kind == "png":
                    check(data.startswith(b"\x89PNG\r\n\x1a\n") and struct.unpack_from(">II", data, 16) == (704, 528), path)
                else:
                    check(data.startswith(b"C3DZ"), path)
                    stream = zlib.decompressobj()
                    size = 704 * 528 * 4
                    raw = stream.decompress(data[4:], size+1)
                    check(len(raw) == size and stream.eof and not stream.unused_data, path)
            count += 1
    actual = {p for p in base.rglob("*") if p.suffix in (".json", ".png", ".depth")}
    check(actual == expected, f"Arquivos de fundo sem uso: {sorted(actual-expected)}")
    check(count == 51, "Confira o numero de vistas incluindo as bombas alagadas")
    print(f"OK: recursos locais, {len(rooms)} salas, 36 desafios e {count} fundos com profundidade")


if __name__ == "__main__":
    check_plates(check_resources())
