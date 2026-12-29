"""Monta o projeto portatil e confere a copia extraida antes de substituir o ZIP."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import sys
import subprocess
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile

from compilar import NATIVE, PROJECT, REPO, OUT, sdk


def run(project, *args, expected=None):
    test = subprocess.run(["godot", "--headless", "--path", project, *args],
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=120, text=True)
    if (test.returncode or "ERROR:" in test.stdout or "WARNING:" in test.stdout or
            (expected and expected not in test.stdout)):
        raise RuntimeError(test.stdout)
    for line in test.stdout.splitlines():
        if line.startswith(("OK:", "Ensaio C3D:")):
            print(line, flush=True)


def include_compiler(bundle, folder):
    """O projeto portatil traz a mesma implementacao de C3R1, C3M2 e ES5."""
    prefix = Path("Salmoura/ferramentas")
    files = ["LICENSE","requirements.txt","modelkit.py","packroom.py","c3d.js","bake.py","engine.cpp","ordered.h"]
    files += ["platforms/godot/"+f for f in ("archive.py","device.py","postcard.py","postcard.h","fixed.py","fixed_bake.py","rules.py","canvas.js","state_props.js","navigation.js")]
    for relative in ("core","platforms/celeros"):
        files += [file.relative_to(sdk.C3D) for file in sorted((sdk.C3D/relative).rglob("*"))
                  if file.suffix in (".h",".inc",".cpp",".hpp")]
    for name in files:
        bundle.write(sdk.C3D/name,prefix/"c3d"/name)
    hashes = {}
    for core, name in (("core","c3d.bin"),("farol","farol.bin")):
        sdk.build("--src", NATIVE/(core+".cpp"), "--out", folder/name)
        hashes[name] = hashlib.sha256((folder/name).read_bytes()).hexdigest()
        bundle.write(folder/name,prefix/"s31"/name)
    bundle.writestr(str(prefix/"s31/nativos.json"),json.dumps(hashes,indent=2))


def compile_copy(project):
    env = {k:v for k,v in os.environ.items() if k not in ("C3D_DIR","CELEROS_DIR","PYTHONPATH","PYTHONHOME")}
    test = subprocess.run([sys.executable,"-I","-B",project/"ferramentas/compilar.py","--editor"],
                          cwd=project,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=300)
    if test.returncode or "ERROR:" in test.stdout or "App: " not in test.stdout:
        raise RuntimeError(test.stdout)
    return project.parent/(project.name+"-CelerOS")/"SalmouraGodot"


def check_compiler(project, compare, linux):
    app = compile_copy(project)
    files = {p.name for p in app.iterdir()}
    if not {"main.js","models.bin","c3d.bin","farol.bin","panorama.bin","app.json"} <= files:
        raise ValueError("Pacote portatil incompleto")
    if compare:
        other = OUT/"SalmouraGodot"
        diff = files ^ {p.name for p in other.iterdir()}
        diff.update(f for f in files if (other/f).is_file() and (app/f).read_bytes()!=(other/f).read_bytes())
        if diff:
            raise ValueError("Pacotes divergentes: "+str(sorted(diff)))
        print("OK: todos os",len(files),"arquivos identicos ao build do SDK")
    print("OK: pacote S31 gerado em extracao isolada sem checkout ou cache",flush=True)
    before = {name:(app/name).read_bytes() for name in files}
    zipped = project.parent / "Exportacao S31.zip"
    env = {k:v for k,v in os.environ.items() if k not in ("C3D_DIR","CELEROS_DIR","PYTHONPATH","PYTHONHOME")}
    env["C3D_PYTHON"] = sys.executable
    result = subprocess.run(["godot","--headless","--path",project,"--export-release","Guition S31",zipped],
                            env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=300)
    if result.returncode or "ERROR:" in result.stdout or "WARNING:" in result.stdout or "C3D ZIP OK" not in result.stdout:
        raise RuntimeError(result.stdout)
    with ZipFile(zipped) as bundle:
        expected = {"SalmouraGodot/"+name:value for name,value in before.items()}
        if set(bundle.namelist())!=set(expected) or any(bundle.read(k)!=v for k,v in expected.items()):
            raise ValueError("Exportacao do Godot diverge do compilador")
    print("OK: preset Guition S31 no Godot, pasta e ZIP identicos",flush=True)
    if linux:
        # Exportar antes de alterar o recurso da visita. Usar o ZIP extraido nos dois destinos.
        run(project, "--export-release", "Linux", linux)
        subprocess.run([sys.executable, "-I", project/"ferramentas/testar_linux.py", linux, "--s31", app],
                       cwd=project.parent, env=env, timeout=360, check=True)
    edit = project/"editar_copia.gd"
    edit.write_text("""extends SceneTree

func _initialize() -> void:
	var perfil = load("res://jogo/progressao.tres")
	perfil.carga_visita = 31 if perfil.carga_visita != 31 else 30
	assert(ResourceSaver.save(perfil)==OK)
	print("OK: nova carga de visita ",perfil.carga_visita)
	quit()
""")
    run(project,"-s",edit,"--quit-after","5",expected="OK: nova carga")
    compile_copy(project)
    changed = {name for name in files if (app/name).read_bytes()!=before[name]}
    if changed!={"torre.js"}:
        raise ValueError(f"Alteracao de recurso da visita atingiu {changed}")
    print("OK: ResourceSaver alterou somente o modulo da campanha no segundo build",flush=True)

    # Somente na copia isolada. Um teste pode sair com codigo zero antes da ultima amostra.
    original = zipped.read_bytes()
    (project/"testes/paridade.gd").write_text("""extends SceneTree

func _initialize() -> void:
	var saida := FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE)
	saida.store_line("[]")
	saida.close()
	quit()
""")
    broken = subprocess.run([sys.executable, "-I", "-B", project/"ferramentas/compilar.py",
                             "--editor", "--s31-zip", zipped], cwd=project, env=env,
                            text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=120)
    if not broken.returncode or "Falha ao gerar amostras em testes/paridade.gd" not in broken.stdout:
        raise RuntimeError(broken.stdout)
    if zipped.read_bytes() != original:
        raise ValueError("Teste de paridade incompleto substituiu o ZIP anterior")
    print("OK: amostras incompletas interrompem a exportacao e preservam o ZIP", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--comparar",action="store_true",help="Exige o mesmo pacote do build local atual")
    parser.add_argument("--linux",action="store_true",help="Gera o executavel Linux e confere a paridade com a S31")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT) as scratch, tempfile.TemporaryDirectory(prefix="C3D prova ") as isolated:
        folder = Path(scratch)
        archive = folder / "Salmoura-Godot.zip"
        with ZipFile(archive, "w", compression=ZIP_DEFLATED, compresslevel=6) as bundle:
            # Materializa somente o addon oficial. O ZIP deve abrir sem Git.
            addon = PROJECT / "addons/c3d_fixed"
            files = [p for p in PROJECT.rglob("*") if p != addon and addon not in p.parents]
            files.extend(addon.rglob("*"))
            for file in sorted(files):
                relative = file.relative_to(PROJECT)
                if relative.parts[0]=="export" or any(k.startswith(".") or k=="__pycache__" for k in relative.parts) or file.suffix in (".import",".pyc"):
                    continue
                if relative.as_posix() in {"ferramentas/empacotar.py", "testes/perfil.py",
                                           "testes/rodar.sh", "testes/paridade.cpp"}:
                    continue
                if relative.parent == Path("testes/host") and file.name != "test_torre.js":
                    continue
                if file.is_symlink():
                    raise ValueError(f"Link externo no projeto: {file}")
                if file.is_file():
                    bundle.write(file, Path("Salmoura") / relative)
            bundle.write(REPO / "LICENSE", "Salmoura/LICENSE")
            include_compiler(bundle,folder)
            bundle.writestr("Salmoura/LEIA-ME.txt",
                            "Abra project.godot no Godot 4.8. F5 inicia a campanha. "
                            "F6 testa uma cena de salas/ ou interface/desafios/.\n"
                            "Projeto > Exportar > Linux > Exportar Projeto gera Salmoura.x86_64.\n"
                            "Para a Guition S31, siga a seção do ZIP em GUIA.md. "
                            "Projeto > Exportar > Guition S31 > Exportar Projeto gera o ZIP. "
                            "Com celerctl, use Guition S31 na barra de execução para conferir ou instalar. "
                            "Projeto > Ferramentas > C3D - Compilar para CelerOS gera a pasta "
                            "Salmoura-CelerOS/SalmouraGodot ao lado do projeto.\n")
        with ZipFile(archive) as bundle:
            bundle.extractall(isolated)
        project = Path(isolated) / "Salmoura"
        run(project, "--import")
        run(project, "--editor", "res://vigilia/vigilia.tscn", "--quit-after", "45")
        run(project, "res://interface/panorama.tscn", "--quit-after", "6")
        run(project, "res://vigilia/vigilia.tscn", "--quit-after", "6")
        run(project, "--editor", "res://linha/trechos/06_sino.tscn", "--quit-after", "45")
        run(project, "res://linha/linha.tscn", "--quit-after", "6")
        run(project, "res://linha/trechos/06_sino.tscn", "--quit-after", "6")
        run(project, "--editor", "res://interface/painel.tscn", "--quit-after", "50")
        run(project, "res://interface/painel.tscn", "--quit-after", "5")
        run(project, "--editor", "res://interface/mapa.tscn", "--quit-after", "50")
        run(project, "--script", "res://ferramentas/exportar.gd", "--quit-after", "5",
            "--", "--verificar", expected="OK:")
        run(project, "--editor", "res://interface/desafios/canal.tscn", "--quit-after", "50")
        run(project, "--editor", "res://interface/telas/Pertences.tscn", "--quit-after", "50")
        for page in sorted((project/"interface/telas").glob("*.tscn")):
            run(project, "--quit-after", "6", "res://interface/telas/" + page.name)
        for board in sorted((project/"interface/desafios").glob("*.tscn")):
            run(project, "--quit-after", "6", "res://interface/desafios/" + board.name,
                expected="Ensaio de desafio: " + board.stem)
        run(project, "--editor", "res://efeitos/sinalizador.tscn", "--quit-after", "50")
        run(project, "--quit-after", "12", "res://efeitos/sinalizador.tscn", expected="Ensaio C3D: bombas")
        for test in ("cenarios", "efeitos", "audio", "painel", "caderno", "pranchas", "telas", "partidas", "sessao", "interacoes", "controles", "atrio", "animacoes", "patrulha", "navegacao", "caminhada"):
            run(project, "--fixed-fps", "60", "-s", f"testes/{test}.gd", "--quit-after", "24000",
                expected="OK:")
        for room in sorted((project/"salas").glob("*.tscn")):
            run(project, "--quit-after", "12", "res://salas/" + room.name, expected="Ensaio C3D: " + room.stem)
        linux = folder / "Salmoura.x86_64" if args.linux else None
        check_compiler(project,args.comparar,linux)
        if linux:
            print(linux.replace(OUT / linux.name))
        print(archive.replace(OUT / archive.name))


if __name__ == "__main__":
    main()
