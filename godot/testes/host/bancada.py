"""Prepara SalmouraBench ao lado de uma exportacao. Nao acessa a placa.

Depois de compilar, execute python3 testes/host/bancada.py DIRETORIO_VAZIO.
Instale apenas a pasta SalmouraBench gerada no destino. Procure S31FPS no
log do aparelho. Remova apenas esse teste depois da ultima medicao.
Gere a tabela com bancada.py --log arquivo.txt --mhz FREQUENCIA_DA_PLACA.
"""
import argparse
import json
from pathlib import Path
import re
import shutil
from statistics import harmonic_mean
import subprocess

APP = Path(__file__).resolve().parents[3] / "build/SalmouraGodot"


def report(text, mhz):
    """Converter os ciclos nativos de uma passagem completa, sem supor o clock."""
    rooms = dict(galpao="Galpão", atrio="Átrio", corredor="Corredor", bombas="Bombas",
                 maquinas="Máquinas", arquivo="Arquivo", alojamento="Alojamento",
                 cartas="Cartas", oficina="Oficina", radio="Rádio", vigia="Vigia",
                 lanterna="Lanterna")
    # Registros antigos so medem deslocamento. O combate e uma passagem
    # separada e nao deve entrar duas vezes na media das salas.
    if "S31FPS disparos " in text:
        rooms["disparos"] = "Corredor com seis disparos"
    if "S31FPS desvio " in text:
        rooms["desvio"] = "Galpão com perseguição"
    rows = {}
    for line in text.splitlines():
        match = re.search(r"S31FPS (\w+) (fps=.*)", line)
        if not match or match[1] not in rooms:
            continue
        if match[1] in rows:
            raise ValueError("O log contem mais de uma passagem.")
        rows[match[1]] = dict(re.findall(r"(\w+)=([\d.]+)", match[2]))
    if rows.keys() != rooms.keys() or "S31FPS fim" not in text:
        raise ValueError("Falta uma ou mais salas ou o fim da medicao.")
    print("| Sala | FPS | p95 quadro (ms) | Máximo (ms) | Acima de 26 ms | C3D mediana (ms) | C3D p95 (ms) |")
    print("|---|---:|---:|---:|---:|---:|---:|")
    rates = []
    for room, name in rooms.items():
        row = rows[room]
        fps = float(row["fps"])
        if room not in ("disparos", "desvio"):
            rates.append(fps)
        median, p95 = (int(row[key]) / (mhz * 1000) for key in ("c50", "c95"))
        print((f'| {name} | {fps:.2f} | {row["p95"]} | {row["max"]} | {row["lentos"]} | '
               f'{median:.2f} | {p95:.2f} |').replace(".", ","))
    mean = f"{harmonic_mean(rates):.2f}".replace(".", ",")
    print(f"\nA média harmônica foi de {mean} FPS. "
          f"{sum(v >= 45 for v in rates)} das 12 salas chegaram a 45 FPS na média.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("destino", type=Path, nargs="?")
    mode.add_argument("--log", type=Path)
    parser.add_argument("--mhz", type=int)
    args = parser.parse_args()
    if args.log:
        if not args.mhz or args.mhz < 1:
            parser.error("Informe --mhz com a frequencia do processador no ensaio.")
        try:
            report(args.log.read_text(), args.mhz)
        except (KeyError, ValueError) as exc:
            parser.error(f"Medicao invalida: {exc}")
        return
    out = args.destino / "SalmouraBench"
    src = (APP / "main.js").read_text()
    # Sem persistencia e sem entrada de hardware. A simulacao usa o mesmo
    # adaptador de movimento do toque, com inclinacao de 72% e sem eventos.
    src = (src[:src.index("    // NVS antiga")] +
           '    function sessionStorage() { return {warning:"",write:function(){}}; }\n' +
           src[src.index("    var C3D = require"):])
    src = src.replace('typeof Input !== "undefined" && Input.padState ? Input.padState() : null', "null")
    src = src.replace("var t = S.getTouches(), now", "var t = [], now")
    src = src.replace("        input();\n        var now",
                      "        input();\n        if (!detour) movement.read(pad,frame%54<27 ? -0.72 : 0.72,0);\n        var now")
    loop = Path(__file__).with_name("bancada.js").read_text()
    src = src[:src.index("        if (preview) preview.start();")] + loop + src[src.rindex("    } catch (e) {"):]
    if re.search(r"\b(Storage|FS|Input)\b|\.getTouches", src) or src.count("movement.read(pad,frame%54") != 1:
        raise ValueError("O adaptador mudou. Confira o isolamento da bancada.")
    manifest = json.loads((APP / "app.json").read_text())
    manifest.update(name="SalmouraBench", packageName="local.c3d.salmourabench", permissions=[],
                    description="Medição temporária da campanha sem persistência.")
    out.mkdir(parents=True, exist_ok=False)
    for file in APP.iterdir():
        if file.name not in ("app.json", "main.js"):
            shutil.copyfile(file, out / file.name)
    (out / "main.js").write_text(src)
    subprocess.run(["node", "--check", out / "main.js"], check=True)
    (out / "app.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    print(out)


if __name__ == "__main__":
    main()
