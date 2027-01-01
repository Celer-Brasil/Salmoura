"""Separa a exportacao S31 em dados publicos e pacote instalavel pelo Hub."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "build/Salmoura"
REPO = "https://raw.githubusercontent.com/Celer-Brasil/Salmoura/"
NATIVE = {"c3d.bin", "farol.bin"}


def assets():
    rooms = {p.stem for p in (ROOT / "godot/salas").glob("*.tscn")}
    expected = {name + ".bin" for name in rooms | {"alagada", "panorama", "models"}}
    if {p.name for p in APP.glob("*.bin")} != expected | NATIVE or len(rooms) != 20:
        raise ValueError("Exporte a campanha completa da S31 antes de publicar.")
    return sorted(expected)


def rewrite(path, old, new, count=1):
    source = path.read_text()
    if source.count(old) != count:
        raise ValueError(f"Confira o adaptador {path.name} antes de publicar.")
    path.write_text(source.replace(old, new))


def build(dest, revision):
    names = assets()
    if not revision:
        data = dest / "dados"
        data.mkdir(exist_ok=True)
        for name in names:
            shutil.copyfile(APP / name, data / name)
        return
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError("Informe o commit completo dos dados.")
    index = []
    for name in names:
        raw = (APP / name).read_bytes()
        if raw.startswith(b"CLRN") or raw != subprocess.check_output(
                ["git", "-C", dest, "show", f"{revision}:dados/{name}"]):
            raise ValueError(f"Dados divergentes ou executaveis: {name}")
        index.append([name, len(raw), hashlib.md5(raw).hexdigest()])
    folder = dest / APP.name
    folder.mkdir(exist_ok=True)
    files = {p.name for p in APP.iterdir()} - set(names)
    if {p.name for p in folder.iterdir()} - files - {"dados.js"}:
        raise ValueError("Confira os arquivos alheios no destino.")
    for name in sorted(files):
        shutil.copyfile(APP / name, folder / name)
    meta = folder / "app.json"
    app = json.loads(meta.read_text())
    app["permissions"].append("net")
    size = f"{sum(row[1] for row in index)/1048576:.1f}".replace(".", ",")
    app["description"] = ("Sobreviva no Ilhéu Raso e resgate a tripulação. "
                          f"Guition S31 com CLRN. Na primeira abertura, baixe {size} MiB "
                          "por Wi-Fi para o microSD. Depois, jogue offline.")
    meta.write_text(json.dumps(app, ensure_ascii=False, indent=2) + "\n")
    # Somente nativeLoadFile recebe o diretorio dos dados. Os dois executaveis
    # continuam na pasta do app e passam pela validacao CLRN da Loja.
    for offset in ("arena", "roomAt"):
        call = f"S.nativeLoadFile(h, {offset}, "
        rewrite(folder / "c3d.js", call + "cfg.dir", call + 'require("dados").dir')
    rewrite(folder / "abertura.js", 'S.appDir()+"/panorama.bin"', 'require("dados").dir+"/panorama.bin"')
    rewrite(folder / "main.js", '        if (preview) preview.start();',
            '        require("dados").preparar(S, FS, Net);\n        if (preview) preview.start();')
    header = ("var origem = " + json.dumps(REPO + revision + "/dados/") + ";\n"
              "var arquivos = " + json.dumps(index, separators=(",", ":")) + ";\n")
    (folder / "dados.js").write_text(header + (ROOT / "tools/dados.js").read_text())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destino", type=Path, help="Worktree da distribuicao S31")
    parser.add_argument("--dados", help="Commit dos dados. Sem esta opcao, prepara apenas os dados.")
    opts = parser.parse_args()
    build(opts.destino.resolve(), opts.dados)
