"""Compila as cenas do Godot com o runtime de campanha da S31 em pasta independente."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
import tempfile

PROJECT = Path(__file__).resolve().parents[1]
REPO = PROJECT.parent
TOOLS = PROJECT / "ferramentas"
PACKAGE = "Salmoura"
BUNDLED = TOOLS / "c3d"
PORTABLE = BUNDLED.is_dir()
SIGN_Z = 2.12
GODOT = os.environ.get("GODOT_BIN","godot")

if PORTABLE:
    C3D = BUNDLED
    OUT = PROJECT.parent / (PROJECT.name + "-CelerOS")
else:
    sys.path.insert(0, str(REPO / "tools"))
    import sdk
    C3D = sdk.C3D
    OUT = REPO / "build"
    if not (C3D / "platforms/godot/fixed.py").is_file():
        raise SystemExit("Inicialize a C3D com git submodule update --init --recursive.")
    if (PROJECT / "addons/c3d_fixed").resolve() != C3D / "platforms/godot/addons/c3d_fixed":
        raise SystemExit("Confira o link godot/addons/c3d_fixed para o submodulo C3D.")

ADAPTERS = TOOLS / "celeros"
NATIVE = TOOLS / "s31"

sys.path.insert(0,str(C3D))
from modelkit import write_pack
from platforms.godot.archive import archive
from platforms.godot.postcard import spans
from platforms.godot.rules import compile_methods, compile_resource
from platforms.godot.fixed import articulated, fixed_room, prepare_plates


def compact(value):
    return json.dumps(value, separators=(",", ":"), ensure_ascii=False)


def rounded(value):
    if isinstance(value, dict):
        return {k: rounded(v) for k, v in value.items()}
    if isinstance(value, list):
        return [rounded(v) for v in value]
    if isinstance(value, float):
        return round(value, 4)
    return value


def rules(constants):
    methods = "reiniciar lembrar desfazer feixe fluxo peso cycle_at cycle_index nivel passo avancar jogar".split()
    fields = dict(a="a", origem="from", usados="used", historico="historico", erro="error",
                  id="id", dados="dados", quantidade="count", segredo="segredo")
    generated = compile_methods((PROJECT / "addons/c3d_fixed/cycles.gd").read_text()+"\n"+(PROJECT / "jogo/mecanismo.gd").read_text(), methods, fields, constants)
    adapter = (ADAPTERS / "regras.js").read_text()
    return generated + "\n" + adapter


def actions(out, profile, controls, buttons):
    methods = ("soltar intensidade chegar orientar velocidade girar postura contato preparar_esquiva "
               "rumo_esquiva esquivar deslizar protegido carga carga_tiro gatilho dano_tiro selecionar contornar "
               "ferimento nascer ronda ferir pausa oscilar perceber escutar perseguir assombrar reflexo").split()
    if not 1 <= profile["sondas_por_lado"] <= 8 or not 10 <= profile["arco_sonda"] <= 175:
        raise ValueError("Confira quantidade e arco das sondas de contorno")
    if profile["fim_corrida"] > profile["inicio_corrida"]:
        raise ValueError("Fim de corrida acima do limiar de inicio")
    if profile["protecao"] > profile["duracao_esquiva"] or profile["duracao_esquiva"] > profile["recarga"]:
        raise ValueError("Confira protecao, duracao e recarga da esquiva")
    script = (PROJECT / "jogo/acoes.gd").read_text()
    code = compile_methods(script, methods, {k:k for k in profile}, {}, scalar=True)
    exports = ",".join(k + ":gd_" + k for k in methods)
    code += "\nvar perfil=" + compact(profile) + ";\nmodule.exports={perfil:perfil," + exports + "};\n"
    script = (PROJECT / "jogo/controles.gd").read_text()
    code += compile_methods(script, ["direcao","ler_pad","apontar"], {k:k for k in controls}, {},
                            scalar=True, prelude=False)
    code += "\nmodule.exports.entrada={perfil:"+compact(controls)+",botoes:"+compact(buttons)
    code += ",ler_pad:gd_ler_pad,apontar:gd_apontar};\n"
    (out / "movimento.js").write_text(code + (ADAPTERS / "movimento.js").read_text())


def boards(out, data):
    """Compila a interface e o toque das cenas com o mesmo perfil escalar."""
    platform = C3D / "platforms/godot"
    methods = "caixa disco traco texto barra postal correio cursor_grade dentro agir moldura botao cadeado mostrador peca optica detalhes desenhar".split()
    fields = {k:k for k in "comandos tela cursor rodas cores id anotacao".split()}
    gd = (PROJECT / "addons/c3d_fixed/canvas.gd").read_text() + "\n" + (PROJECT / "interface/instrumentos.gd").read_text()
    code = compile_methods(gd, methods, fields, {}, scalar=True)
    code += "\n" + (platform / "canvas.js").read_text()
    for name, key in (("layout","map"),("boards","boards"),("colors","colors")):
        code += "var " + name + "=" + compact(data[key]) + ";\n"
    menu = (ADAPTERS / "mesa.js").read_text()
    (out / "mesa.js").write_text(code + menu)


def progression(out, data):
    profile = data["progress"]
    tower = data["tower"]
    keys = ("correio","sal","rooms","wings","hints","notes","locks","games","rescue","surge","weights","capacities","edges","especiais","assombros","postais","colecao","epilogo","drenos","setores","turno")
    code = "".join("var "+k+"="+compact(tower[k])+";\n" for k in keys)
    code += rules(data["constants"])
    gd = (PROJECT / "jogo/progressao.gd").read_text()
    methods = "preparar_modo vazamento pendente desvios aviso_dreno vestigio objetivo chave bloqueio abrir papel destaque rotulo aviso_porta destrancar examinar achado requisito coletar beber premiar inventario quadro anotacao pistas placas".split()
    fields = {k:k for k in [*profile,"dados"]}
    code += compile_methods(gd, methods, fields, {}, prelude=False)
    tables = ("correio","hints","rescue","games","locks","notes","especiais","assombros","postais","colecao","epilogo","drenos","setores","turno")
    code += "\nvar progressProfile = " + compact(profile) + ";\n"
    code += "progressProfile.dados={rumos:"+compact(tower["rumos"])+",notas_ids:Object.keys(notes),drenos_ids:Object.keys(drenos),turno_ids:Object.keys(turno)," + ",".join(k+":"+k for k in tables) + "};\n"
    code += "var progress={perfil:progressProfile," + ",".join(k+":gd_"+k for k in methods) + "};\n"
    checkpoint = (PROJECT / "jogo/salvamento.gd").read_text()
    methods = "numero inteiro pose valida do_c3d ler para_c3d".split()
    code += compile_methods(checkpoint, methods, {"perfil":"perfil"}, {}, scalar=True, prelude=False)
    code += "\nvar checkpoint={perfil:"+compact(data["checkpoint"])+",ler:gd_ler,do_c3d:gd_do_c3d,para_c3d:gd_para_c3d};\n"
    code += "module.exports={checkpoint:checkpoint,checkDial:checkDial,beam:gd_feixe,wet:gd_fluxo,weight:weight," \
            "progress:progress,create:create,flow:flow," + ",".join(k+":"+k for k in keys) + "};\n"
    area = (PROJECT / "addons/c3d_fixed/targeting.gd").read_text()
    selection = compile_resource(area, data["targeting"], ["begin","offer","inspect_object"])
    code += "\nmodule.exports.targeting=" + selection + ";\n"
    code += "module.exports.targets=" + compact({k:r["targets"] for k,r in data["rooms"].items()}) + ";\n"
    (out/"torre.js").write_text(code)
    route = compile_methods((PROJECT/"addons/c3d_fixed/routes.gd").read_text(), ["shortest_path"], {}, {})
    display = (PROJECT/"addons/c3d_fixed/canvas.gd").read_text()+"\n"+(PROJECT/"interface/mostrador.gd").read_text()
    methods = ("caixa disco anel traco texto legenda triangulo linhas placa icone atalho tecla_circular vigor "
               "municao esquiva cadencia arredondar manche base_direcional direcional base projetar piso marca jogador radar_base radar_movel radar recado faixa painel leitura")
    route += compile_methods(display,methods.split(),{k:k for k in ("layout","pal","comandos","fundo_pronto")},{},scalar=True,prelude=False)
    route += "\n"+(C3D/"platforms/godot/canvas.js").read_text()
    route += "\nvar layout="+compact(data["controls"])+",pal="+compact(data["hud"])+ ";\n"
    (out/"navega.js").write_text(route + (ADAPTERS/"navega.js").read_text())


def screens(out, data):
    """Liga as cenas de interface e a inspecao dos objetos ao canvas da placa."""
    addon = PROJECT / "addons/c3d_fixed"
    ui = PROJECT / "interface"
    gd = (addon / "canvas.gd").read_text() + "\n" + (ui / "folhas.gd").read_text()
    methods = ("caixa disco traco texto legenda triangulo dentro linhas fundo botao sombra campanha capa alvo_menu navegar "
               "icone carta passo linha miniatura acao_item pertences leitura pistas quadro resultado mapa exibir")
    code = compile_methods(gd, methods.split(), {k:k for k in "comandos r c pal".split()}, {}, scalar=True)
    code += "\n" + (C3D / "platforms/godot/canvas.js").read_text()
    pages = {**data["pages"], "Mapa":data["map"]}
    for name, value in (("pages", pages), ("catalog", data["catalog"]), ("palette", data["colors"])):
        code += "var " + name + "=" + compact(value) + ";\n"
    code += (ADAPTERS / "telas.js").read_text()
    public = "selecionar acao_treino dica_treino apos_resultado persistencia anterior resumo paginas iniciar avancar".split()
    session = compile_resource((PROJECT / "jogo/sessao.gd").read_text(), data["session"], public, internal=["curva"])
    (out / "telas.js").write_text(code + "\nmodule.exports.session=" + session + ";\n")
    game = (addon/"canvas.gd").read_text()+"\n"+(PROJECT/"vigilia/sinais.gd").read_text()
    methods = ("caixa disco anel traco texto legenda triangulo linhas iniciar acender ouvir tempo alvo passo feixe barco desenhar")
    code = compile_methods(game,methods.split(),{k:k for k in ("s","turnos","pal","comandos")},{},scalar=True)
    code += "\nvar calls="+compact(data["calls"])+",palette="+compact(data["colors"])+";\n"
    code += (C3D/"platforms/godot/canvas.js").read_text()
    (out/"vigilia.js").write_text(code+(ADAPTERS/"vigilia.js").read_text())
    rescue = "\n".join(p.read_text() for p in (addon/"canvas.gd",addon/"ballistics.gd",PROJECT/"linha/cabo.gd"))
    methods = ("caixa disco anel traco texto legenda triangulo circular integrar iniciar origem preparar alvo "
               "terminar voar passo mistura costa posto guia botao painel desenhar")
    code = compile_methods(rescue, methods.split(), {k:k for k in ("s","rotas","pal","comandos","resgate")}, {}, scalar=True)
    code += "\nvar routes="+compact(data["routes"])+",tow="+str(data["tow"])+",palette="+compact(data["colors"])+";\n"
    code += (C3D/"platforms/godot/canvas.js").read_text()
    (out/"linha.js").write_text(code+(ADAPTERS/"linha.js").read_text())
    orbit = (addon / "orbit.gd").read_text()
    fields = {k:k for k in re.findall(r"^var (\w+)", orbit, re.M)}
    code = compile_methods(orbit + "\n" + (ui / "inspecao.gd").read_text(),
                           "iniciar zoom atualizar posicao configurar".split(), fields, {}, scalar=True)
    (out / "orbit.js").write_text(code + "\n" + (ADAPTERS / "orbita.js").read_text())


def sounds(bank):
    code = compile_methods((PROJECT/"efeitos/sons.gd").read_text(), ["permitir","painel","premio"],
                           {}, {}, scalar=True, prelude=False)
    source = (ADAPTERS/"sons.js").read_text()
    return "// C3D:SFX\n" + code + "\n    var SOUND = "+compact(bank)+";\n" + source + "// C3D:/SFX"


def manifest(scene=None):
    app = json.loads((ADAPTERS/"app.json").read_text())
    if app["name"] != PACKAGE:
        raise ValueError("Confira a pasta do jogo no manifesto")
    if scene is None:
        return app
    spec = json.loads((ADAPTERS/"ensaio.json").read_text())
    if (not re.fullmatch(r"res://(?:[a-z0-9_]+/)+[a-z0-9_]+\.tscn", scene)
            or not {scene,scene.rsplit("/",1)[0]}.intersection(spec["scenes"])
            or not (PROJECT/scene[6:]).is_file()):
        raise ValueError("Abra uma sala, um desafio, a Vigilia ou Linha de Vida para ensaiar")
    if (not re.fullmatch("[A-Za-z][A-Za-z0-9_-]{0,47}", spec["name"])
            or spec["name"].casefold() == PACKAGE.casefold()
            or not re.fullmatch(r"[a-z][a-z0-9_.]+", spec["packageName"])
            or spec["packageName"].casefold() == app["packageName"].casefold()):
        raise ValueError("Use uma pasta e um identificador separados para o ensaio")
    app.update(name=spec["name"], packageName=spec["packageName"], permissions=["input"],
               description="Ensaio sem gravar a campanha. Cena " + scene[6:])
    return app


def campaign(out, data, scene=None):
    """Monta os modulos em ordem explicita. Nenhum arquivo de outro jogo e reescrito."""
    fx = data["fx"]
    script = (PROJECT/"addons/c3d_fixed/lighting.gd").read_text() + "\n" + (PROJECT/"efeitos/resposta.gd").read_text()
    code = compile_methods(script, ["place","ofuscar","estrobo","pulso","progresso","escala","pulsar"], {k:k for k in fx}, {}, scalar=True)
    code += "\nvar fx="+compact(fx)+";\n"
    (out/"mare.js").write_text(code + (ADAPTERS/"mare.js").read_text())
    panorama = dict(data["panorama"])
    pixels = spans(panorama.pop("scene"))
    header = struct.pack("<4sI9H",b"C3P1",len(pixels),*panorama["lens"],*panorama["sun"],
                         panorama["horizon"],*panorama["palette"])
    panorama["bytes"] = len(header)+len(pixels)
    if panorama["bytes"] >= 320*1024:
        raise ValueError("Panorama acima de 320 KiB. Afaste a camera ou reduza a maquete.")
    (out/"panorama.bin").write_bytes(header+pixels)
    (out/"abertura.js").write_text("var panorama="+compact(panorama)+";\n"+(ADAPTERS/"abertura.js").read_text())
    shutil.copyfile(ADAPTERS/"icon.png",out/"icon.png")
    shutil.copyfile(C3D/"c3d.js",out/"c3d.js")
    tower = data["tower"]
    tower["surge"] = {}
    loot = {}
    for name, room in data["rooms"].items():
        tower["rooms"][name] = room["title"]
        if room["surge"]:
            tower["surge"][name] = room["surge"]
        for i, point, item, count in room["items"]:
            if i in loot or i < 0:
                raise ValueError(f"{name}/{point}: indice de item invalido ou repetido")
            loot[i] = [name, point, item, count]
    if sorted(loot) != list(range(len(loot))):
        raise ValueError("Os indices persistentes de item devem ser continuos")
    actions(out,data["actions"],data["input"],data["buttons"])
    progression(out,data)
    boards(out,data)
    screens(out,data)
    write_runtime(out, data, loot, scene)


def write_runtime(out, data, loot, scene=None):
    app = manifest(scene)
    preview = None
    if scene is not None:
        preview = data["rehearsals"].get(scene)
        if not preview:
            raise ValueError("Cena ausente da campanha: "+scene)
    (out/"app.json").write_text(json.dumps(app,ensure_ascii=False,indent=2)+"\n")
    # Um unico escopo para os adaptadores de quadro, sem parse de modulos no laco.
    parts = ['(function (S) {\n    "use strict";',
             "    var LOOT = "+compact([loot[i] for i in range(len(loot))])+";",
             "    var INICIO = "+compact(data["start"])+";",
             "    var nav = require(\"navega\"), HUD = nav.layout;", sounds(data["sounds"])]
    parts.append((C3D/"platforms/godot/navigation.js").read_text())
    parts.append((C3D/"platforms/godot/state_props.js").read_text())
    parts.append("    var preview = "+compact(preview)+";")
    for name in ("ensaio" if preview else "persistencia","estado","painel","entrada","salas","campanha","interacao",
                 "sessao","menus","combate","simulacao","ciclo"):
        parts.append((ADAPTERS/(name+".js")).read_text().rstrip())
    parts.append("})(System);\n")
    (out/"main.js").write_text("\n".join(parts))


def native(out):
    if PORTABLE:
        folder = NATIVE
        hashes = json.loads((folder/"nativos.json").read_text())
        for name in ("c3d.bin","farol.bin"):
            content = (folder/name).read_bytes()
            if hashlib.sha256(content).hexdigest()!=hashes[name]:
                raise ValueError("Nucleo da S31 ausente ou alterado: "+name)
            (out/name).write_bytes(content)
        return
    for label in ("core","farol"):
        sdk.build("--src",NATIVE/(label+".cpp"),"--out",out/("c3d.bin" if label=="core" else "farol.bin"))
    check = subprocess.run(["node",sdk.SDK/"tools/app_lint/lint.js",out],capture_output=True,text=True)
    failures = [line for line in check.stdout.splitlines() if "erro[" in line]
    if check.returncode and (not failures or any("(max " not in line for line in failures)):
        raise ValueError(f"app_lint retornou {check.returncode}\n"+check.stdout+check.stderr)
    if failures:
        print("Somente microSD. Limites da Loja excedidos:", len(failures))


# Motor, modelos, sala e o mapa do painel dividem um bloco de 2560 KB. Depois da
# primeira sessao a placa fica com perto de 2610 KB contiguos (30/12/2026).
ROOM_BYTES = 789000


def compile_room(out, name, room, signs=False):
    folder = PROJECT / "fundos" / name
    meta = folder / "c3d.json"
    if not meta.is_file():
        raise ValueError(f"Falta {meta}. Prepare os fundos antes de compilar.")
    plates = json.loads(meta.read_text())
    if room["plates"][name] != plates["signature"]:
        raise ValueError(f"{name}: geometria, camera ou luz mudou. Execute --bake {room['name']}.")
    if name==room["name"]:
        for i,v in enumerate(room["views"]):
            if v["plate"]!=f"res://fundos/{name}/{i}.png" or v["depth"]!=f"res://fundos/{name}/{i}.depth":
                raise ValueError(f"{name}/{i}: confira os caminhos do fundo e da profundidade na camera")
    packed = PROJECT / ".godot/c3d" / (name+".c3r")
    # Fundo cru: a C3D aplica a penumbra e a lanterna pela paleta em tempo real.
    return fixed_room(room,folder,out/(name+".bin"),plates=plates,
                      sign_z=SIGN_Z if signs else None,packed=packed,optimize_565=True,limit=ROOM_BYTES)


def build(out, data, godot=GODOT, scene=None, status=None):
    actors = {name: articulated(actor) for name, actor in data["actors"].items()}
    meshes = {**actors, **{name: articulated(obj) for name, obj in data["objects"].items()}}
    header = (NATIVE / "background.h").read_text()
    limit = int(re.search(r"^#define C3D_MAX_VERTICES (\d+)$", header, re.M)[1])
    for name, mesh in meshes.items():
        if len(mesh.verts) > limit:
            raise ValueError(f"{name}: {len(mesh.verts)} vertices excedem o limite de {limit} da S31")
    index = {"meshes": write_pack(out / "models.bin", meshes), "rooms": {}}
    for name, actor in data["actors"].items():
        index["meshes"][name]["fades"] = actor["fades"]
    for name, room in data["rooms"].items():
        if not re.fullmatch("[a-z][a-z0-9_]*", name) or room["name"] != name:
            raise ValueError("Nome da sala divergente")
        for door in room["doors"]:
            if door["to"] not in data["rooms"]:
                raise ValueError(f"{name}: saida sem destino")
        info = compile_room(out,name,room,True)
        # A assinatura do fundo depende das luzes originais, nao da exposicao dos modelos.
        info.update(room["modelos"])
        info["signZ"] = SIGN_Z
        info["species"] = room["species"]
        for field in ("perception","patrol","props","navigation"):
            if room.get(field):
                info[field] = room[field]
        info["surge_species"] = room.get("surge_species")
        for key in room["plates"]:
            if key != name:
                compile_room(out,key,room)
        index["rooms"][name] = info
    contents = compact(index)
    if len(contents.encode()) >= 60000:
        raise ValueError("Indice de modelos acima de 60 KB")
    (out / "models.js").write_text("module.exports=" + contents + ";\n")
    campaign(out, data, scene)
    if status:
        status("Conferindo núcleos e paridade com o Godot")
    validate_package(out, godot)


def trace(godot, folder, name):
    # Logs e amostras separados evitam disputa pelo log da partida.
    path = folder / (name + ".jsonl")
    run = subprocess.run([godot, "--headless", "--path", PROJECT, "--log-file", folder / (name + ".log"),
                          "-s", f"testes/{name}.gd", "--quit-after", "5", "--", path],
                         text=True, timeout=30, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    # --quit-after pode encerrar com codigo zero e um arquivo parcial.
    finished = any(line.startswith("OK:") for line in run.stdout.splitlines())
    if run.returncode or "ERROR:" in run.stdout or not finished or not path.is_file() or not path.stat().st_size:
        raise ValueError(f"{run.stdout.rstrip()}\nFalha ao gerar amostras em testes/{name}.gd")
    return path


def validate_package(out, godot):
    names = ("paridade", "acoes", "progressao", "pranchas", "telas", "iluminacao", "sons", "mostrador", "vigilia", "linha")
    # Os testes GDScript leem o projeto. So os comparadores ES5 precisam do app pronto.
    limit = os.environ.get("C3D_JOBS", "4")
    if limit not in ("1", "2", "3", "4"):
        raise ValueError("Defina C3D_JOBS de 1 a 4.")
    jobs = min(int(limit), os.cpu_count() or 1)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        binaries = pool.submit(native, out)
        traces = {name: pool.submit(trace, godot, out.parent, name) for name in names}
    binaries.result()
    for name, result in traces.items():
        subprocess.run(["node", PROJECT / f"testes/{name}.js", out, result.result()], check=True)
    test = PROJECT/"testes/host/test_torre.js"
    subprocess.run(["node",test,out],check=True)


def bake(path, room, name, samples):
    blender = os.environ.get("BLENDER", "blender")
    if blender == "blender" and shutil.which(blender) == "/snap/bin/blender" and Path("/snap/blender/current/blender").is_file():
        blender = "/snap/blender/current/blender"
    script = TOOLS / "fotografia.py"
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        names = [name] + [k for k in room["plates"] if k != name]
        subprocess.run([blender, "-b", "--factory-startup", "--python-exit-code", "1", "-P", script,
                        "--", C3D, path, tmp, name, str(samples), *names[1:]], check=True)
        for key in names:
            current = Path(tmp) / key
            for i in range(len(room["views"])):
                for ext in ["png", "npy", "json"]:
                    if not (current / f"{i}.{ext}").is_file():
                        raise ValueError(f"Bake incompleto em {key}")
        for key in names:
            prepare_plates(Path(tmp)/key, PROJECT/"fundos"/key, room["plates"][key], compress_depth=True)
    print("Fundos atualizados:",name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--editor", action="store_true")
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--s31-zip",type=Path)
    action.add_argument("--sd-check",metavar="PORTA",help="Grava e rele temporarios sem compilar o jogo")
    action.add_argument("--devices",action="store_true",help="Lista as S31 disponiveis")
    action.add_argument("--verify-device",metavar="PORTA",help="Compara o app instalado sem escrever na placa")
    action.add_argument("--deploy",metavar="PORTA",help="Instala o app completo no microSD e abre o jogo")
    parser.add_argument("--scene",metavar="res://CENA.tscn",help="Gera um ensaio da cena em app separado")
    parser.add_argument("--device-status",type=Path,help=argparse.SUPPRESS)
    parser.add_argument("--store-zip",action="store_true")
    action.add_argument("--bake", metavar="SALA")
    parser.add_argument("--amostras", type=int, default=192)
    parser.add_argument("--godot",default=GODOT,help="Executavel do Godot que abriu o projeto")
    args = parser.parse_args()
    def status(message):
        if args.device_status:
            args.device_status.write_text(message,encoding="utf-8")

    if args.scene is not None and (args.devices or args.bake or args.sd_check is not None):
        parser.error("--scene requer um build local, ZIP de microSD ou uma placa")
    app = manifest(args.scene)
    package = app["name"]
    board = None
    if args.devices or args.sd_check is not None or args.deploy is not None or args.verify_device is not None:
        from platforms.godot.device import Device, devices, executable
        command = executable(None if PORTABLE else sdk.SDK)
        if args.devices:
            print(json.dumps(devices(command)))
            return
        if args.sd_check is not None:
            status("Testando gravacao e releitura do microSD")
            print("C3D S31 OK:",Device(command,args.sd_check,package,app).check_storage())
            return
        status("Conferindo placa, API e microSD")
        board = Device(command,args.deploy or args.verify_device,package,app)
        board.check()
        status("Compilando cenas, modelos e regras")
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        path = Path(folder) / "jogo.json"
        modes = [] if args.editor else [["--import"]]
        modes.append(["-s", "ferramentas/exportar.gd", "--quit-after", "5", "--", path])
        for mode in modes:
            run = subprocess.run([args.godot, "--headless", "--path", PROJECT, "--log-file", path.with_suffix(".log"),
                                  *mode], text=True, timeout=90,
                                 stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
            if run.returncode or "ERROR:" in run.stdout:
                raise RuntimeError(run.stdout)
        out = Path(folder) / package
        out.mkdir()
        data = json.loads(path.read_text())
        for room in data["rooms"].values():
            for key in ("solids", "lights", "doors", "foes", "spots", "surge"):
                room[key] = rounded(room[key])
            room["modelos"]["lights"] = rounded(room["modelos"]["lights"])
            # Cantos e arestas da navegacao em 0,1 mm: cada caixa de colisao nova
            # acrescenta cantos ao grafo e a matriz de custos cresce ao quadrado.
            for key in ("navigation", "patrol", "props"):
                if room.get(key):
                    room[key] = rounded(room[key])
            for view in room["views"]:
                view["zone"] = rounded(view["zone"])
        if args.bake:
            if args.bake not in data["rooms"] or not re.fullmatch("[a-z][a-z0-9_]*", args.bake) or args.amostras < 1:
                raise ValueError("Sala ou numero de amostras invalido")
            bake(path, data["rooms"][args.bake], args.bake, args.amostras)
            return
        build(out, data, args.godot, args.scene, status)
        if board:
            status("Instalando e verificando no microSD" if args.deploy else "Lendo os arquivos do microSD")
            print("C3D S31 OK:",board.transfer(out, install=bool(args.deploy), allow_oversize=True))
            return
        if args.s31_zip:
            if any(args.s31_zip.resolve().is_relative_to((OUT/name).resolve())
                   for name in [PACKAGE,json.loads((ADAPTERS/"ensaio.json").read_text())["name"]]):
                raise ValueError("Grave o ZIP fora da pasta do app")
            archive(out,args.s31_zip,args.store_zip)
            return
        dest = OUT / package
        if dest.exists():
            if dest.is_symlink() or any(p.is_symlink() or not p.is_file() or
                                        not (out / p.name).is_file() for p in dest.iterdir()):
                raise ValueError(f"Arquivos alheios em {dest}")
            dest.rename(Path(folder) / "anterior")
        try:
            out.rename(dest)
        except OSError:
            previous = Path(folder)/"anterior"
            if previous.exists():
                previous.rename(dest)
            raise
        if args.scene is None:
            os.replace(path, OUT / "jogo.json")
        print("App:", dest)


if __name__ == "__main__":
    try:
        main()
    except ValueError as exc:
        raise SystemExit(str(exc)) from None
