"""Cria um pacote separado para medir o quadro na S31, sem alterar a campanha."""
import json
from pathlib import Path
import shutil

here = Path(__file__).resolve().parent
work = here.parents[1] / "build-salmoura"
out = work / "SalmouraBench"
shutil.copytree(work / "Salmoura", out, dirs_exist_ok=True)
manifest = out / "app.json"
app = json.loads(manifest.read_text())
app.update(name="Salmoura Bench", packageName="celeros.salmourabench")
manifest.write_text(json.dumps(app, ensure_ascii=False, indent=2) + "\n")

# A instrumentacao usa o mesmo escopo do jogo. Substitui so o laco principal.
main = out / "main.js"
source = main.read_text()
start = source.index("        mode = \"titulo\"; screenTitle(); since")
end = source.index("    } catch (e) {", start)
main.write_text(source[:start] + (here / "bench.js").read_text() + source[end:])
print(out)
