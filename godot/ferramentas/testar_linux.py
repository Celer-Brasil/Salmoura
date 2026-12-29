"""Testa a distribuicao Linux isolada e, opcionalmente, compara com o app S31."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile

PROJECT = Path(__file__).resolve().parents[1]
TESTS = PROJECT / "testes"
GODOT = os.environ.get("GODOT_BIN", "godot")
TRACES = ("paridade", "acoes", "progressao", "pranchas", "telas", "iluminacao",
          "sons", "mostrador", "vigilia", "linha")


def run(folder, env, *args, expect="", video=False):
    result = subprocess.run(args, cwd=folder, env=env, timeout=120, text=True,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    log = result.stdout
    warnings = [line for line in log.splitlines() if "WARNING:" in line and not
                (video and ("wd.xic" in line or "V-Sync mode" in line))]
    if result.returncode or "ERROR:" in log or warnings or expect not in log:
        raise RuntimeError(f"{args}\n{log[-5000:]}")
    for line in log.splitlines():
        if line.startswith("OK:"):
            print(line, flush=True)
    return log


def frames(tmp, env, binary):
    # Dois processos, o mesmo relogio e o mesmo driver de video em telas virtuais.
    for name, command in (("editor", [GODOT, "--path", PROJECT]), ("linux", [binary])):
        folder = tmp / name
        folder.mkdir()
        run(tmp, dict(env, LIBGL_ALWAYS_SOFTWARE="1"), "xvfb-run", "-a", "-s",
            "-screen 0 1024x600x24", *command, "--write-movie", folder / "menu.png",
            "--fixed-fps", "60", "--quit-after", "8", "--disable-vsync", video=True)
    images = list((tmp / "linux").glob("*.png"))
    if len(images) != 8 or len({p.read_bytes() for p in images}) < 2:
        raise ValueError("Faltam quadros da animacao do menu")
    for p in images:
        if p.read_bytes() != (tmp / "editor" / p.name).read_bytes():
            raise ValueError("Quadro diferente no Linux: " + p.name)
    print("OK: oito quadros identicos na abertura do projeto e do Linux", flush=True)


def check(binary, app=None, video=False):
    with tempfile.TemporaryDirectory(prefix="Salmoura Linux ") as scratch:
        tmp = Path(scratch)
        env = dict(os.environ, XDG_DATA_HOME=scratch, XDG_CONFIG_HOME=scratch, XDG_CACHE_HOME=scratch)
        # O template nao registra as classes do editor. Teste o ELF diretamente.
        run(tmp, env, binary, "--headless", "--quit-after", "10", expect="Godot Engine")
        print("OK: abertura com o template Linux fora do projeto", flush=True)
        if video:
            frames(tmp, env, binary)
        # Os testes externos mantem assert ativo. Todos os res:// vem do executavel.
        packed = [GODOT, "--headless", "--main-pack", binary, "--fixed-fps", "60"]
        manifest = tmp / "fundos.json"
        run(tmp, env, *packed, "-s", TESTS / "exportado.gd", "--quit-after", "10",
            "--", manifest, expect="OK:")
        depths = {p.relative_to(PROJECT).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                  for p in (PROJECT / "fundos").glob("*/*.depth")}
        if not depths or json.loads(manifest.read_text()) != depths:
            raise ValueError("Profundidade dos cenarios difere do projeto")
        for name in ("partidas", "controles", "atrio", "patrulha", "navegacao", "efeitos", "animacoes", "caderno", "sessao", "caminhada"):
            run(tmp, env, *packed, "-s", TESTS / (name + ".gd"), "--quit-after", "24000",
                expect="ate o resgate" if name == "caminhada" else "OK:")
        total = 0
        for name in TRACES:
            trace = tmp / (name + ".jsonl")
            source = tmp / (name + ".original")
            test = ["-s", TESTS / (name + ".gd"), "--quit-after", "500", "--"]
            run(tmp, env, GODOT, "--headless", "--path", PROJECT, "--fixed-fps", "60", *test, source)
            run(tmp, env, *packed, *test, trace)
            if not trace.stat().st_size or trace.read_bytes() != source.read_bytes():
                raise ValueError("Divergencia entre projeto e pacote Linux: " + name)
            if name == "progressao" and Path(str(trace)+".mapa").read_bytes() != Path(str(source)+".mapa").read_bytes():
                raise ValueError("Mapa ou portas diferentes no Linux")
            total += len(trace.read_bytes().splitlines())
            if app:
                run(tmp, env, "node", TESTS / (name + ".js"), app, trace, expect="OK:")
        print(f"OK: {total} registros identicos entre projeto e pacote Linux", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("executavel", type=Path, help="Exportacao do preset Linux com PCK embutido")
    parser.add_argument("--s31", type=Path, help="Pasta do app SalmouraGodot para comparar via Node")
    parser.add_argument("--video", action="store_true", help="Comparar o menu com Xvfb e Mesa")
    args = parser.parse_args()
    check(args.executavel.resolve(), args.s31.resolve() if args.s31 else None, args.video)
