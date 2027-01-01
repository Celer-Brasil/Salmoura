"""Prepara SalmouraBench ao lado de uma exportacao. Nao acessa a placa.

Depois de compilar, execute python3 testes/host/bancada.py DIRETORIO_VAZIO.
Instale apenas a pasta SalmouraBench gerada no destino. Procure S31FPS e S31MESAS no
log do aparelho. Remova apenas esse teste depois da ultima medicao.
Gere a tabela com bancada.py --log arquivo.txt --mhz FREQUENCIA_DA_PLACA.
Para uma passagem curta no Corredor, use --combate tanto ao gerar a pasta
SalmouraCombate quanto ao ler o log. Nesse caso --mhz é dispensável.
Para medir o clipe anda sem combate, use --caminhada nas duas etapas. Instale
SalmouraPasso e informe --mhz ao ler o log.
Para corrida com esquiva e mira com disparos, use --movimentos nas duas
etapas e instale SalmouraGestos. Esse modo também dispensa --mhz.
Use --aparicao para três séries em Cartas e uma esquiva perfeita. Instale
SalmouraOutra e leia uma passagem com --aparicao --log arquivo.txt.
Use --dobre para as duas câmeras das três salas novas e suas pranchas.
"""
import argparse
import json
from pathlib import Path
import re
import shutil
from statistics import harmonic_mean
import subprocess

APP = Path(__file__).resolve().parents[3] / "build/Salmoura"


def report(text, mhz, legacy=False):
    """Converter os ciclos nativos de uma passagem completa, sem supor o clock."""
    rooms = dict(galpao="Galpão", atrio="Átrio", corredor="Corredor", bombas="Bombas",
                 maquinas="Máquinas", arquivo="Arquivo", alojamento="Alojamento",
                 cartas="Cartas", oficina="Oficina", radio="Rádio", vigia="Vigia",
                 lanterna="Lanterna")
    if not legacy or "S31FPS salina " in text or "S31FPS sonar " in text:
        rooms.update(salina="Salina", sonar="Sonar")
    if not legacy or "S31FPS doca " in text:
        rooms.update(doca="Doca", fundicao="Fundição", estufa="Estufa",
                     aquario="Aquário", cupula="Cúpula", telegrafo="Telégrafo")
    if not legacy or "S31FPS sinos " in text:
        rooms.update(sinos="Sinos", velorio="Velório", cripta="Cripta")
    # Registros antigos so medem deslocamento. O combate e uma passagem
    # separada e nao deve entrar duas vezes na media das salas.
    if not legacy or "S31FPS disparos " in text:
        rooms["disparos"] = "Corredor com seis disparos"
    if not legacy or "S31FPS desvio " in text:
        rooms["desvio"] = "Galpão com perseguição"
    if not legacy or "S31FPS maquete " in text:
        rooms["maquete"] = "Maquete com reflexo"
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
    if not legacy:
        measures = []
        for line in text.splitlines():
            if "S31MESAS " in line:
                measures.extend(re.findall(r"(\w+)=(\d+)", line.split("S31MESAS ")[1]))
        boards = dict(measures)
        if len(boards) != 36 or len(measures) != len(boards):
            raise ValueError("São necessárias 36 pranchas distintas na mesma passagem.")
        for room, row in rows.items():
            count, ms = int(row["n"]), int(row["ms"])
            if count != (450 if room == "desvio" else 135) or ms <= 0:
                raise ValueError(f"Amostra incompleta em {room}.")
            if abs(1000 * count / ms - float(row["fps"])) > 0.006:
                raise ValueError(f"Tempo incompatível com os FPS de {room}.")
        if int(rows["maquete"]["refl"]) == 0:
            raise ValueError("A maquete não exibiu reflexo.")
    print("| Sala | FPS | p95 quadro (ms) | Máximo (ms) | Acima de 26 ms | C3D mediana (ms) | C3D p95 (ms) |")
    print("|---|---:|---:|---:|---:|---:|---:|")
    rates, frames, elapsed = [], 0, 0
    for room, name in rooms.items():
        row = rows[room]
        fps = float(row["fps"])
        if room not in ("disparos", "desvio", "maquete"):
            rates.append(fps)
            if not legacy:
                frames += int(row["n"])
                elapsed += int(row["ms"])
        median, p95 = (int(row[key]) / (mhz * 1000) for key in ("c50", "c95"))
        print((f'| {name} | {fps:.2f} | {row["p95"]} | {row["max"]} | {row["lentos"]} | '
               f'{median:.2f} | {p95:.2f} |').replace(".", ","))
    rate = harmonic_mean(rates) if legacy else 1000 * frames / elapsed
    mean = f"{rate:.2f}".replace(".", ",")
    print(f"\nA média das salas foi de {mean} FPS. "
          f"{sum(v >= 45 for v in rates)} das {len(rates)} salas chegaram a 45 FPS na média.")
    if not legacy:
        worst = max(boards, key=lambda key: int(boards[key]))
        print(f"\n{frames} quadros em {elapsed} ms. Abertura mais longa das 36 pranchas em {worst} ({boards[worst]} ms).")


def report_combat(text, moves=False):
    """Validar a sequência inteira antes de comparar os dois tipos de entrada."""
    lines = re.findall(r"S31FPS ([^\r\n]+)", text)
    if len(lines) != 8 or lines[0] != "inicio casos=6" or lines[-1] != "fim":
        raise ValueError("Esperava uma passagem com três pares de ensaios.")
    groups = {("corrida" if moves else "disparos"): [], "mira": []}
    for index, line in enumerate(lines[1:-1]):
        kind = ("corrida" if moves else "disparos") if index % 2 == 0 else "mira"
        if not line.startswith(kind + " "):
            raise ValueError(f"Esperava {kind} na amostra {index+1}.")
        row = dict(re.findall(r"(\w+)=([\d.]+)", line))
        elapsed = int(row["ms"])
        if int(row["n"]) != 135 or elapsed <= 0 or abs(135000/elapsed-float(row["fps"])) > 0.006:
            raise ValueError(f"Tempo incompatível em {kind}.")
        if kind=="corrida" and (int(row["corre"])+int(row["esquiva"])!=135 or not int(row["esquiva"])):
            raise ValueError("Corrida sem esquiva ou com interrupção.")
        if int(row["tiros"]) != {"corrida":0, "disparos":6, "mira":3}[kind]:
            raise ValueError(f"Quantidade de disparos divergente em {kind}.")
        groups[kind].append(row)
    for kind, rows in groups.items():
        ms = sum(int(r["ms"]) for r in rows)
        slow = sum(int(r["lentos"]) for r in rows)
        peak = max(int(r["max"]) for r in rows)
        print(f"{kind}: {405000/ms:.2f} FPS, 405 quadros em {ms} ms, "
              f"{slow} acima de 26 ms, máximo {peak} ms")


def report_ghost(text, bells=False):
    """Comparar os mesmos 50 quadros de cada gesto e conferir o encontro inteiro."""
    lines = re.findall(r"S31FPS ([^\r\n]+)", text)
    kinds = ["sozinha", "semhalo", "saltar", "ouvir"] * 3 + ["perfeita"]
    if bells:
        kinds = ["sinos","velorio","cripta"]*2
        boards = re.findall(r"S31MESAS ([^\r\n]+)", text)
        if len(boards)!=1 or not re.fullmatch(r"dobre=\d+ velas=\d+ lacres=\d+", boards[0]):
            raise ValueError("Faltou a abertura das três pranchas")
        print(boards[0])
    if len(lines) != len(kinds)+2 or lines[0] != f"inicio casos={len(kinds)}" or lines[-1] != "fim":
        if bells:
            raise ValueError("Esperava as duas câmeras de Sinos, Velório e Cripta.")
        raise ValueError("Esperava três séries em Cartas e uma sequência completa.")
    groups = {}
    for kind, line in zip(kinds, lines[1:-1]):
        if not line.startswith(kind+" "):
            raise ValueError("Esperava "+kind)
        row = {k:int(v) for k,v in re.findall(r"(\w+)=(\d+)\b",line) if k!="fps"}
        fps = float(line.split("fps=")[1].split()[0]) if "fps=" in line else 0
        perfect = kind in ("perfeita","sinos","cripta")
        if row["n"]!={"perfeita":370,"sinos":510,"velorio":180,"cripta":660}.get(kind,50) or row["ms"]<1 or abs(row["n"]*1000/row["ms"]-fps)>.006:
            raise ValueError("Tempo incompatível em "+kind)
        if row["desc"] or row["cortes"] or row["vida"]!=100 or not row["tris"]:
            raise ValueError("Descarte, corte ou cena inválida em "+kind)
        if perfect and not (row["esquiva"] and row["luz"] and row["mun"]==10):
            raise ValueError("Faltou o clarão, a esquiva ou o prêmio")
        groups.setdefault(kind,[]).append(row)
    for kind, rows in groups.items():
        frames = sum(r["n"] for r in rows)
        ms = sum(r["ms"] for r in rows)
        print(f"{kind}  {frames} quadros em {ms} ms  {1000*frames/ms:.2f} FPS  "
              f"máx {max(r['max'] for r in rows)} ms  {sum(r['lentos'] for r in rows)} acima de 26 ms  "
              f"pico de {max(r['tris'] for r in rows)} triângulos")


def report_walk(text, mhz):
    lines = re.findall(r"S31FPS ([^\r\n]+)", text)
    if len(lines) != 6 or lines[0] != "inicio casos=4" or lines[-1] != "fim":
        raise ValueError("Esperava quatro passagens completas do Corredor.")
    elapsed = slow = 0
    for i, line in enumerate(lines[1:-1], 1):
        row = dict(re.findall(r"(\w+)=([\d.]+)", line))
        ms = int(row["ms"])
        if not line.startswith("anda ") or int(row["n"]) != 162 or ms < 1 or int(row["passos"]) != 162:
            raise ValueError(f"Caminhada incompleta na passagem {i}.")
        if abs(162000/ms - float(row["fps"])) > 0.006 or int(row["desc"]) or int(row["cortes"]):
            raise ValueError(f"Tempo inválido, descartes ou corte na passagem {i}.")
        elapsed += ms
        slow += int(row["lentos"])
        print(f'{i} · {row["fps"]} FPS · p95 {row["p95"]} ms · '
              f'C3D mediana {int(row["c50"])/(1000*mhz):.2f} ms · p95 {int(row["c95"])/(1000*mhz):.2f} ms')
    print(f"{648000/elapsed:.2f} FPS em 648 quadros, {slow} acima de 26 ms")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("destino", type=Path, nargs="?")
    mode.add_argument("--log", type=Path)
    parser.add_argument("--mhz", type=int)
    parser.add_argument("--legado", action="store_true", help="Aceitar relatórios anteriores ao teste da maquete")
    short = parser.add_mutually_exclusive_group()
    short.add_argument("--caminhada", action="store_true", help="Quatro ciclos de teste do clipe anda na S31")
    short.add_argument("--dobre", action="store_true", help="Medir Sinos, Velório e Cripta")
    short.add_argument("--aparicao", action="store_true", help="Medir os dois gestos em Cartas")
    short.add_argument("--movimentos", action="store_true", help="Alternar corrida com esquiva e mira com disparos")
    short.add_argument("--combate", action="store_true",
                        help="Gerar SalmouraCombate com três pares de ensaios no Corredor")
    args = parser.parse_args()
    if args.dobre:
        args.aparicao = True
    if args.movimentos:
        args.combate = True
    if args.log:
        if not args.aparicao and not args.combate and (not args.mhz or args.mhz < 1):
            parser.error("Informe --mhz com a frequencia do processador no ensaio.")
        try:
            if args.aparicao:
                report_ghost(args.log.read_text(),args.dobre)
            elif args.combate:
                report_combat(args.log.read_text(), args.movimentos)
            elif args.caminhada:
                report_walk(args.log.read_text(), args.mhz)
            else:
                report(args.log.read_text(), args.mhz, args.legado)
        except (KeyError, ValueError) as exc:
            parser.error(f"Medicao invalida: {exc}")
        return
    name = "SalmouraPasso" if args.caminhada else "SalmouraCombate" if args.combate else "SalmouraBench"
    if args.movimentos:
        name = "SalmouraGestos"
    if args.aparicao:
        name = "SalmouraDobre" if args.dobre else "SalmouraOutra"
    out = args.destino / name
    src = (APP / "main.js").read_text()
    # Sem persistencia e sem entrada de hardware. A simulacao usa o mesmo
    # adaptador de movimento do toque ou o gatilho com mira e seis toques.
    src = (src[:src.index("    // NVS antiga")] +
           '    function sessionStorage() { return {warning:"",write:function(){}}; }\n' +
           src[src.index("    var C3D = require"):])
    src = src.replace('typeof Input !== "undefined" && Input.padState ? Input.padState() : null', "null")
    src = src.replace("var t = S.getTouches(), now", "var t = [], now")
    src = src.replace("        input();\n        var now",
                      "        input();\n"
                      "        if (aimTest) { pad.aim=true; pad.action=pad.hitAction=firing && frame%23===0; } "
                      "else if (sprint) { movement.read(pad,frame%50<25 ? -1 : 1,0); "
                      "pad.dodge=firing && (frame===26 || frame===102); } "
                      "else if (!detour && !ghostOnly) movement.read(pad,frame%54<27 ? -0.72 : 0.72,0);\n        var now")
    if args.aparicao:
        # Mesmo passo nas quatro condições, tempo real medido por S.millis().
        # Só a cor muda na referência sem halo. A luz das pistas permanece.
        src = src.replace("lastTime = now;", """lastTime = now;
        ms = 22;
        if (perfect && haunt && haunt.etapa===2 && haunt.lampejo && !haunt.aparou) pad.dodge=true;""")
        src = src.replace(".halo(s.halo,", ".halo(noHalo ? 0 : s.halo,")
        if "noHalo ? 0" not in src or "if (perfect && haunt" not in src:
            raise ValueError("Confira a entrada e o halo do ensaio")
    loop = Path(__file__).with_name("bancada.js").read_text()
    loop = (f"        var combatOnly={json.dumps(args.combate)}, "
            f"bellsOnly={json.dumps(args.dobre)}, ghostOnly={json.dumps(args.aparicao)}, movesOnly={json.dumps(args.movimentos)}, walkOnly={json.dumps(args.caminhada)};\n" + loop)
    src = src[:src.index("        if (preview) preview.start();")] + loop + src[src.rindex("    } catch (e) {"):]
    if re.search(r"\b(Storage|FS|Input)\b|\.getTouches", src) or src.count("movement.read(pad,frame%54") != 1:
        raise ValueError("O adaptador mudou. Confira o isolamento da bancada.")
    manifest = json.loads((APP / "app.json").read_text())
    manifest.update(name=name, packageName="local.c3d."+name.lower(), permissions=[],
                    description="Medição temporária da campanha sem persistência.")
    out.mkdir(parents=True, exist_ok=False)
    rooms = ("sinos.bin","velorio.bin","cripta.bin") if args.dobre else ("cartas.bin",)
    for file in APP.iterdir():
        if args.aparicao and file.suffix == ".bin" and file.name not in ("models.bin","c3d.bin",*rooms):
            continue
        if (args.combate or args.caminhada) and file.suffix == ".bin" and file.name not in ("models.bin", "corredor.bin", "c3d.bin"):
            continue
        if file.name not in ("app.json", "main.js"):
            shutil.copyfile(file, out / file.name)
    with (out / "mesa.js").open("a") as mesa:
        mesa.write("\nmodule.exports.ids=Object.keys(boards);\n")
    (out / "main.js").write_text(src)
    subprocess.run(["node", "--check", out / "main.js"], check=True)
    (out / "app.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    print(out)


if __name__ == "__main__":
    main()
