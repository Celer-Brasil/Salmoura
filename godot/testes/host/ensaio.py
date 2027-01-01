"""Abre cada cena do ensaio no adaptador S31 sem expor FS ou Storage."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[2]/"ferramentas"))
import compilar as compiler


def main(arena):
    data = json.loads((compiler.OUT/"jogo.json").read_text())
    normal = compiler.OUT/compiler.PACKAGE
    loot = {i:[name,point,item,n] for name,room in data["rooms"].items()
            for i,point,item,n in room["items"]}
    scenes = data["rehearsals"]
    expected = {"res://vigilia/vigilia.tscn","res://linha/linha.tscn"}
    for folder in ("salas","interface/desafios","linha/trechos"):
        expected.update("res://"+folder+"/"+p.name for p in (compiler.PROJECT/folder).glob("*.tscn"))
    assert set(scenes)==expected
    for invalid in ("","res://salas/../jogo/salmoura.tscn","res://jogo/salmoura.tscn","res://salas/ausente.tscn"):
        try:
            compiler.manifest(invalid)
        except ValueError:
            continue
        raise AssertionError(invalid)
    with tempfile.TemporaryDirectory() as work:
        app = Path(work)/"SalmouraEnsaio"
        shutil.copytree(normal,app)
        for path,context in scenes.items():
            compiler.write_runtime(app,data,loot,path)
            manifest = json.loads((app/"app.json").read_text())
            assert manifest["name"] == app.name and manifest["permissions"]==["input"]
            assert manifest["packageName"]!=compiler.manifest()["packageName"]
            if "room" in context:
                subprocess.run([compiler.OUT/"ensaio_duk",app],check=True,timeout=15)
            if "board" in context:
                context = dict(context,title=data["boards"][context["board"]]["titulo"])
            subprocess.run(["node",Path(__file__).with_name("campanha.js"),app,app.parent/"log",
                            arena,"ensaio",json.dumps(context)],check=True,timeout=15)
    print("OK: 23 entradas de sala com main.js, Duktape e C3D no host")
    print("OK:",len(scenes),"cenas da S31 sem gravacao, incluindo solucao e repeticao da otica")


if __name__ == "__main__":
    main(sys.argv[1])
