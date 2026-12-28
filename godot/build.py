"""Monta o pacote instalavel em build-salmoura/Salmoura.

Rode bake.sh antes, na primeira vez ou quando rooms.py mudar.
"""
import json, pathlib, shutil, subprocess, sys
sys.dont_write_bytecode = True
here = pathlib.Path(__file__).resolve().parent
root = here.parents[1]
from motor import sdk
import models, rooms
from cameras import Camera, SIGN_Z
from modelkit import write_pack
from packroom import pack_room

work = root / "build-salmoura"
out = work / "Salmoura"
out.mkdir(parents=True, exist_ok=True)
index = {"meshes": write_pack(out / "models.bin", models.everything()), "rooms": {}}
for name in rooms.ROOMS:
    index["rooms"][name], size, raw = pack_room(work / "assado-704" / name, out / (name + ".bin"), (704, 528))
    print("%-11s %5d KB (cru %d KB)" % (name, size // 1024, raw // 1024))
# A escada ja existe no bake da 0.3. Conecta tambem quem reutiliza o cache.
index["rooms"]["maquinas"]["doors"].append({"at":[5.55,6.52],"to":"atrio","spawn":[4.7,.9,90]})
for name, room in index["rooms"].items():
    room["signZ"] = SIGN_Z
    for i, view in enumerate(room["views"]):
        view["signs"] = Camera(work / "assado-704" / name, i).signs(room["doors"])
# Variante visual, sem outra sala no mapa ou no save.
if index["rooms"].pop("alagada") != index["rooms"]["bombas"]:
    sys.exit("As duas versoes da casa de bombas precisam das mesmas cameras e colisoes.")
text = json.dumps(index, separators=(",", ":"))
assert len(text) < 60000
(out / "models.js").write_text("module.exports=" + text + ";\n")
for f in (here / "app").iterdir():
    shutil.copy(f, out / f.name)
shutil.copy(sdk.C3D / "c3d.js", out / "c3d.js")
shutil.copy(sdk.C3D / "orbit.js", out / "orbit.js")
sdk.build("--src", here / "core.cpp", "--out", out / "c3d.bin", "--keep-elf", work / "c3d.elf")
sdk.build("--src", here / "farol.cpp", "--out", out / "farol.bin", "--keep-elf", work / "farol.elf")
# Os cenarios passam do teto de arquivo da Loja: o pacote vai direto para o SD.
lint = subprocess.run(["node", sdk.SDK / "tools" / "app_lint" / "lint.js", out], capture_output=True, text=True).stdout
left = [l for l in lint.splitlines() if "erro[" in l and "(max " not in l]
if left:
    sys.exit("\n".join(left))
print("total", sum(f.stat().st_size for f in out.iterdir()) // 1024, "KB em", out)
