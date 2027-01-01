"""Confere uma edicao do recurso e do GDScript em copia isolada do projeto."""
from pathlib import Path
import argparse
import json
import shutil
import subprocess
import tempfile

import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"ferramentas"))
import compilar as compiler


def godot(path, *args):
    run = subprocess.run(["godot","--headless","--path",path,*args], stdout=subprocess.PIPE,
                         stderr=subprocess.STDOUT, timeout=90, text=True)
    if run.returncode or "ERROR:" in run.stdout or "WARNING:" in run.stdout:
        raise RuntimeError(run.stdout)
    return run.stdout


def check_gallery(project):
    # Observador temporario no editor de uma copia. Nao modifica o addon real.
    plugin = project / "addons/prova_galeria"
    plugin.mkdir()
    (plugin/"plugin.cfg").write_text("""[plugin]
name="Prova da galeria"
description="Verifica as miniaturas do projeto"
author="Celer"
version="1.0"
script="teste.gd"
""")
    # Simula apenas a CLI do compilador. Nenhuma descoberta ou escrita na placa.
    (plugin/"placa.py").write_text("""import sys
from pathlib import Path
args = sys.argv[1:]
assert args[:2] == ["--editor", "--godot"]
if args[3:] == ["--devices"]:
    print('["simulada"]')
else:
    assert args[3] in ("--verify-device", "--deploy", "--sd-check")
    assert args[4:6] == ["simulada", "--device-status"]
    Path(args[6]).write_text("Recebendo")
    assert len(args)==7 or args[7:]==["--scene","res://salas/bombas.tscn"]
    print("C3D S31 OK:", args[3] if len(args)==7 else args[8])
""")
    (plugin/"teste.gd").write_text("""@tool
extends EditorPlugin
const Addon = preload("res://addons/c3d_fixed/plugin.gd")
const Ensaio = preload("res://addons/c3d_fixed/rehearsal.gd")
const Galeria = preload("res://addons/c3d_fixed/gallery.gd")
const LuzC3D = preload("res://addons/c3d_fixed/area_gizmo.gd")
const AreaC3D = preload("res://addons/c3d_fixed/target_gizmo.gd")
const Encounter = preload("res://addons/c3d_fixed/encounter_gizmo.gd")


func _enter_tree() -> void:
	verificar.call_deferred()


func verificar() -> void:
	for i in 35:
		await get_tree().process_frame
	var addon: Addon
	for node in get_tree().root.find_children("*","EditorPlugin",true,false):
		if node is Addon:
			addon = node
	assert(addon and addon.device and addon.platform)
	var presets = addon.platform.get_current_presets()
	assert(presets.size()==1 and presets[0].is_runnable())
	assert(presets[0].get("architectures/riscv32"))
	var compiler = ProjectSettings.get_setting("c3d_fixed/compiler")
	ProjectSettings.set_setting("c3d_fixed/compiler","res://addons/prova_galeria/placa.py")
	assert(addon.platform._run(presets[0],0,0)==OK)
	var device = addon.device
	while device.worker:
		await get_tree().process_frame
	assert(device.visible and device.port.text=="simulada" and not device.check.disabled)
	for action in ["--sd-check","--verify-device","--deploy"]:
		var button = {"--sd-check":device.storage,"--verify-device":device.check,"--deploy":device.install}[action]
		button.pressed.emit()
		assert(addon._busy() and device.install.disabled and device.check.disabled and device.storage.disabled)
		var path = device.progress_path
		while device.worker:
			await get_tree().process_frame
		assert(not addon._busy() and not FileAccess.file_exists(path))
		assert(device.status.text==action)
	device.hide()
	EditorInterface.open_scene_from_path("res://salas/bombas.tscn")
	for i in 20:
		await get_tree().process_frame
	assert(addon.platform._get_options_count()==2)
	assert(addon.platform._run(presets[0],1,0)==OK)
	while device.worker:
		await get_tree().process_frame
	assert(device.visible and device.scene.visible and "SalmouraEnsaio" in device.destination.text)
	device.storage.pressed.emit()
	while device.worker:
		await get_tree().process_frame
	assert(device.status.text=="--sd-check")
	for button in [device.check,device.install]:
		button.pressed.emit()
		while device.worker:
			await get_tree().process_frame
		assert(device.status.text=="res://salas/bombas.tscn")
	device.hide()
	assert(addon.platform._run(presets[0],0,0)==OK)
	while device.worker:
		await get_tree().process_frame
	assert(not device.scene.visible and "/sd/apps/Salmoura" in device.destination.text and not "SalmouraEnsaio" in device.destination.text)
	device.hide()
	ProjectSettings.set_setting("c3d_fixed/compiler",compiler)
	print("OK: preset executavel, descoberta, conferencia e instalacao simulada")
	var galeria: Galeria
	var ensaio: Ensaio
	for filho in EditorInterface.get_base_control().get_children():
		if filho is Ensaio:
			ensaio = filho
		if filho is Galeria:
			galeria = filho
	assert(ensaio and galeria)
	ensaio.show_actors(ProjectSettings.get_setting("c3d_fixed/actors"))
	assert(ensaio.actors.item_count == 5)
	var total := 0
	for i in ensaio.actors.item_count:
		ensaio.select_actor(i)
		for j in ensaio.clips.item_count:
			ensaio.select_clip(j)
			if i == 0:
				assert(ensaio.prop.bone_name == "maoD")
				assert(ensaio.prop.get_child(0).scene_file_path == "res://objetos/sinalizador.tscn")
				assert(ensaio.prop.visible == (ensaio.clips.get_item_text(j) in ["mira","atira","avanca","cobertura","ladoE","ladoD"]))
			else:
				assert(not ensaio.prop)
			total += 1
			ensaio._step(1)
			assert(not ensaio.running and ensaio.elapsed > 0)
			for m in ensaio.markers.get_children():
				m.pressed.emit()
				assert(is_equal_approx(ensaio.elapsed,ensaio.anim.get_marker_time(ensaio.anim.get_marker_names()[m.get_index()])))
	assert(total == 26)
	ensaio.select_actor(0)
	ensaio.seek(0.0)
	ensaio.speed.select(0)
	ensaio._toggle()
	ensaio._process(0.4)
	assert(is_equal_approx(ensaio.elapsed,0.1))
	ensaio.hide()
	assert(not ensaio.actor and not ensaio.running)
	var pasta: String = ProjectSettings.get_setting("c3d_fixed/gallery")
	galeria.mostrar(pasta)
	for i in 4:
		await get_tree().process_frame
	assert(galeria.grid.get_child_count() == 36)
	for botao in galeria.grid.get_children():
		var cena = botao.get_child(0).get_child(0)
		assert(botao.visible and cena.painel.tela and not cena.avisos)
	galeria.busca.text = "canal"
	galeria.busca.text_changed.emit("canal")
	assert(galeria.aviso.text.strip_edges() == "1 de 36")
	galeria.busca.text_submitted.emit("canal")
	for i in 20:
		await get_tree().process_frame
	var aberta = EditorInterface.get_edited_scene_root()
	assert(aberta.scene_file_path == "res://interface/desafios/canal.tscn")
	var inicial: int = aberta.painel.tela.pecas[0][0]
	aberta.get_node("Disco1").position.x -= 36
	await get_tree().process_frame
	assert(aberta.painel.tela.pecas[0][0] == inicial-36)
	galeria.mostrar(pasta)
	assert(galeria.grid.get_child_count()==36)
	galeria.hide()
	EditorInterface.open_scene_from_path("res://salas/corredor.tscn")
	for i in 25:
		await get_tree().process_frame
	var sala = EditorInterface.get_edited_scene_root()
	var quadro = sala.get_node("Pontos/quadro")
	var teto = sala.get_node("PreviaC3D/Gasto_caixa_002")
	var piso = sala.get_node("PreviaC3D/Azulejo_caixa")
	assert(not teto.visible and piso.visible)
	sala.hide_above = 0.0
	assert(teto.visible and piso.visible)
	sala.hide_above = 2.45
	assert(not teto.visible and piso.visible)
	EditorInterface.get_selection().clear()
	EditorInterface.get_selection().add_node(quadro)
	for i in 6:
		await get_tree().process_frame
	var areas = quadro.get_gizmos().filter(func(g): return g.get_plugin() is AreaC3D)
	assert(areas.size() == 1 and areas[0].is_selected())
	var plugin = areas[0].get_plugin()
	quadro.reach = 1.35
	await get_tree().process_frame
	var anel = plugin.ring(Vector3.ZERO,quadro.reach,Transform3D.IDENTITY)
	assert(anel.size()==128 and is_equal_approx(anel[0].length(),1.35))
	var guard = sala.get_node("Encontros/Guarda1")
	EditorInterface.get_selection().clear()
	EditorInterface.get_selection().add_node(guard)
	for i in 6:
		await get_tree().process_frame
	var list = guard.get_gizmos().filter(func(g): return g.get_plugin() is Encounter)
	assert(list.size()==1 and list[0].is_selected())
	var gizmo = list[0]
	var editor = gizmo.get_plugin()
	var config = guard.c3d_encounter()
	assert(config.radius==load("res://jogo/acoes.tres").percepcao)
	assert(config.start.is_equal_approx(Vector2(0.98,35)) and config.hit.is_equal_approx(Vector2(1.25,60)))
	guard.especie = "arraia"
	assert(guard.c3d_encounter().start.is_equal_approx(Vector2(2.1,35)))
	guard.especie = "crosta"
	var viewport := SubViewport.new()
	viewport.size = Vector2i(400,400)
	var camera := Camera3D.new()
	viewport.add_child(camera)
	add_child(viewport)
	camera.position = guard.global_position + Vector3.UP*10
	camera.rotation.x = -PI/2
	var cursor = camera.unproject_position(guard.global_position + Vector3(2.5,editor.HEIGHT,0))
	var before = editor._get_handle_value(gizmo,0,false)
	assert(before==0.0)
	editor._set_handle(gizmo,0,false,camera,cursor)
	assert(is_equal_approx(guard.perception,2.5))
	editor._commit_handle(gizmo,0,false,before,true)
	assert(guard.perception==0)
	editor._set_handle(gizmo,0,false,camera,cursor)
	editor._commit_handle(gizmo,0,false,before,false)
	var undo = get_undo_redo()
	var history = undo.get_history_undo_redo(undo.get_object_history_id(guard))
	assert(history.undo() and guard.perception==0)
	assert(history.redo() and is_equal_approx(guard.c3d_encounter().radius,2.5))
	assert(history.undo() and guard.perception==0)
	viewport.queue_free()
	print("OK: contorno, arraste, cancelar, desfazer e refazer no encontro")
	EditorInterface.open_scene_from_path("res://efeitos/sinalizador.tscn")
	for i in 20:
		await get_tree().process_frame
	var fx = EditorInterface.get_edited_scene_root()
	fx.reproduzir.call()
	fx.set_process(false)
	fx._process(0.11)
	assert(fx.clarao.visible and fx.teste.visible and fx.previa.current_animation == "atira")
	assert(fx.teste.light_energy < fx.energia and not fx.get_node("Disparo").visible)
	fx._process(3.0)
	assert(not fx.clarao.visible and fx.previa.current_animation == "mira")
	var fita = load("res://jogo/fita_ciclo.tres")
	EditorInterface.edit_resource(fita)
	for i in 12:
		await get_tree().process_frame
	var regua = EditorInterface.get_inspector().find_child("C3DCyclePreview",true,false)
	assert(regua and regua.track.duration==3000)
	regua.play.button_pressed = true
	regua._process(0.55)
	assert(regua.sampler.cycle_index(regua.track,int(regua.elapsed))==1)
	fita.step_ms = 600
	assert(regua.track.duration==3600 and not regua.is_processing())
	fita.step_ms = 500
	EditorInterface.edit_resource(load("res://efeitos/sons/disparo.tres"))
	for i in 10:
		await get_tree().process_frame
	var players = EditorInterface.get_inspector().find_children("*","AudioStreamPlayer",true,false)
	assert(players.size()==1)
	var player = players[0]
	var buttons = player.get_parent().find_children("*","Button",true,false)
	assert(buttons.size()==3)
	buttons[0].pressed.emit()
	assert(player.stream and player.stream.mix_rate==22050)
	buttons[1].pressed.emit()
	assert(player.stream and player.stream.mix_rate==16000 and player.stream.data.size()==361*32)
	buttons[2].pressed.emit()
	assert(not player.playing)
	var editor_som = EditorInterface.get_inspector().find_children("*","EditorProperty",true,false).filter(func(p): return p.get_edited_property()==&"tones").front()
	var fonte_som = editor_som.get_edited_object()
	assert(editor_som.fields.size()==5)
	var antes: Array = fonte_som.tones.duplicate()
	editor_som.fields[0][0].value = 1420
	await get_tree().process_frame
	assert(fonte_som.tones[0].x==1420)
	var historico = get_undo_redo().get_history_undo_redo(get_undo_redo().get_object_history_id(fonte_som))
	assert(historico.undo())
	await get_tree().process_frame
	assert(fonte_som.tones==antes and editor_som.fields[0][0].value==antes[0].x)
	editor_som.fields[0][2].pressed.emit()
	await get_tree().process_frame
	assert(fonte_som.tones.size()==6 and fonte_som.tones[1]==antes[0])
	editor_som.fields[1][3].pressed.emit()
	await get_tree().process_frame
	assert(fonte_som.tones==antes and editor_som.fields.size()==5)
	print("OK: frequencia, desfazer, duplicar e remover")
	EditorInterface.open_scene_from_path("res://salas/bombas.tscn")
	for i in 20:
		await get_tree().process_frame
	var bombas = EditorInterface.get_edited_scene_root()
	var volante = bombas.get_node("Objetos/Volante")
	assert(volante.flag == &"tanques" and volante._get_configuration_warnings().is_empty())
	volante.clip = &"falta"
	assert(not volante._get_configuration_warnings().is_empty())
	volante.clip = &"ativar"
	var agua = bombas.get_node("PreviaC3D/Salmoura")
	assert(not agua.visible)
	bombas.preview_variant = "alagada"
	assert(agua.visible and agua.material_override.acabamento == "agua")
	bombas.preview_variant = ""
	assert(not agua.visible)
	EditorInterface.open_scene_from_path("res://cenarios/bombas.tscn")
	for i in 20:
		await get_tree().process_frame
	var luz = EditorInterface.get_edited_scene_root().get_node("Reflexo")
	EditorInterface.get_selection().clear()
	EditorInterface.get_selection().add_node(luz)
	luz.tamanho = Vector2(1.8,0.5)
	for i in 6:
		await get_tree().process_frame
	var contorno = luz.get_gizmos().filter(func(g): return g.get_plugin() is LuzC3D)
	assert(contorno.size()==1 and contorno[0].is_selected())
	print("OK: galeria, busca, abertura, previa, areas de interacao, disparo, audio, alagamento e luz")
""")
    settings = project / "project.godot"
    path = '"res://addons/c3d_fixed/plugin.cfg"'
    settings.write_text(settings.read_text().replace(path, path+', "res://addons/prova_galeria/plugin.cfg"'))
    log = godot(project, "--editor", "res://interface/desafios/tubos.tscn", "--quit-after", "480")
    if "OK: contorno" not in log or "OK: galeria" not in log or "OK: preset executavel" not in log:
        raise RuntimeError(log)
    print("OK: painel S31, percepcao, arcos, arraste, cancelar, desfazer e refazer no editor")
    print("OK: 26 clipes, arma na mao direita, disparo, sons do PC e da S31 no Inspetor, marcadores, velocidade, 36 miniaturas no editor, busca, alteracao de disco e gizmos do quadro e da luz, previa das bombas com e sem agua")


def check_layout(tmp, data):
    # Repetir o treino com os botoes trocados, sem mudar o perfil de combate.
    app = compiler.OUT / compiler.PACKAGE
    copy = tmp / "painel"
    shutil.copytree(app,copy)
    reference = json.loads((compiler.OUT/"jogo.json").read_text())
    reference["controls"] = data["controls"]
    reference["hud"] = data["hud"]
    reference["buttons"] = data["buttons"]
    reference["input"] = data["input"]
    assert data["buttons"]["esquiva"] == 2048 and data["input"]["toque_curto"] == 180
    assert reference["controls"]["Acao"]["y"] == 350
    assert reference["controls"]["Mira"]["y"] == 500
    compiler.campaign(copy,reference)
    harness = (compiler.PROJECT/"testes/host/campanha.js").read_text()
    harness = harness.replace("tap(944, 500)", "tap(944, 350)").replace("tap(944,350)", "tap(944,500)")
    assert harness.count("press(16,0,1,") == 1
    harness = harness.replace("press(16,0,1,", "press(2048,0,1,")
    inicio = "if (practice) plan = ["
    assert harness.count(inicio) == 1
    portas = ["go(0.5,1.2)", "go(5.0,1.7)", "go(9,1.2),go(10.8,1.6),go(10.8,7.2)"]
    travessia = """
    pause(4), tap(410,510), pause(40), tap(500,300),
    fight, pause(40),
    () => { assert.ok(texts.lastIndexOf("RELÉS") > texts.lastIndexOf("MENU")); return true; },
    ROTA, pause(4),
    () => {
        assert.ok(texts.lastIndexOf("MENU") > texts.lastIndexOf("RELÉS"));
        assert.ok(texts.includes("Sair do treino e voltar ao menu"));
        return true;
    },
    act, pause(5),
    () => {
        assert.equal(handle,2);
        assert.equal(store.jogo,previous);
        return true;
    },
"""
    testes = "".join(travessia.replace("ROTA",rota) for rota in portas)
    harness = harness.replace(inicio, "let ataque, instante;\n" + inicio + testes + """
    tap(410,510), pause(40), tap(500,300),
    () => {
        ataque = Object.values(objs).find(o => ["crosta","arraia"].some(m =>
            o.mesh === id(m) && o.clip === index.meshes[m].clips.ataca.id));
        return ataque && ataque.time > 20 && ataque.time < 300;
    },
    tap(944,72), pause(4),
    () => { assert.equal(ataque.rate,0); instante=ataque.time; return true; },
    pause(60),
    () => { assert.equal(ataque.time,instante); return true; },
    tap(400,540), pause(3),
    () => { assert.equal(ataque.rate,1); assert.ok(ataque.time>instante && ataque.time<550); return true; },
    () => texts.includes("O SAL VENCEU"),
    () => {
        assert.ok(texts.includes("A partida salva está intacta."));
        assert.equal(store.jogo,previous);
        return true;
    },
    tap(500,300), pause(5),
    () => {
        assert.ok(texts.lastIndexOf("CONTINUAR") > texts.lastIndexOf("O SAL VENCEU"));
        assert.equal(handle,2);
        return true;
    },
""")
    # A luta tambem usa os dois botoes remapeados da prancha.
    harness = harness.replace("id: 2, x: 944, y: 350","id: 2, x: 944, y: 500").replace(
        "id: 3, x: 944, y: 500","id: 3, x: 944, y: 350")
    (tmp/"treino.js").write_text(harness)
    arena = subprocess.check_output([compiler.OUT/"replay"],text=True).strip()
    subprocess.run(["node",tmp/"treino.js",copy,tmp/"toques.log",arena,"treino"], check=True)
    print("OK: tres portas com reles pendentes, pausa do ataque na mochila, derrota no treino, volta ao titulo com save intacto, Esquiva no analogico esquerdo e Acao e Mira trocadas no PackedScene")


def check_saves(tmp):
    # Observa a escrita do simulador em uma copia, sem alterar o teste legado.
    app = compiler.OUT / compiler.PACKAGE
    arena = subprocess.check_output([compiler.OUT/"replay"],text=True).strip()
    harness = (compiler.PROJECT/"testes/host/campanha.js").read_text()
    hook = "let failure = "
    assert harness.count(hook) == 1
    # Simula a pasta privada e uma NVS que recusa gravacoes. O roteiro volta
    # ao menu quatro vezes e valida a remocao da campanha depois do resgate.
    harness = harness.replace(hook,r"""
const folder="/local/data/local.c3d.salmouragodot/", save=folder+"campanha.json";
const data=new Map();
ctx.Storage.set=()=>false;
ctx.Storage.get=(_key,other)=>other;
ctx.Storage.remove=()=>{};
ctx.FS={
    appData:()=>folder,
    exists:p=>data.has(p),
    readTextFile:p=>data.get(p) || null,
    writeTextFile(p,raw) {
        assert.ok(p===save || p===save+".bak");
        data.set(p,raw);
        if (p===save) {
            store.jogo=raw;
            fs.appendFileSync(process.argv[6],raw+"\n");
        }
        return true;
    },
    deleteFile(p) {
        if (p===save) delete store.jogo;
        return data.delete(p);
    }
};
""" + hook)
    harness += "\nassert.equal(data.size,0);\n"
    (tmp/"campanha.js").write_text(harness)
    trace = tmp/"partidas.jsonl"
    subprocess.run(["node",tmp/"campanha.js",app,tmp/"jogo.log",arena,"partida",trace], check=True)
    log = godot(compiler.PROJECT,"-s","testes/retomada.gd","--quit-after","500","--",trace)
    if "OK: retomada" not in log:
        raise RuntimeError(log)
    print(log.strip().splitlines()[-1])
    subprocess.run(["node","-e", """
const fs=require("fs"),assert=require("node:assert/strict"),c=require(process.argv[1]+"/torre").checkpoint;
const read=path=>fs.readFileSync(path,"utf8").trim().split("\\n").map(JSON.parse);
const input=read(process.argv[2]), output=read(process.argv[2]+".godot");
assert.equal(input.length,output.length);
output.forEach((d,i)=>{
    const old=c.para_c3d(c,input[i]), back=c.para_c3d(c,d);
    assert.ok(back.room && Math.abs(old.x-back.x)<0.0001 && Math.abs(old.y-back.y)<0.0001);
    assert.ok(Math.abs(Math.sin((old.yaw-back.yaw)*Math.PI/360))<0.0001);
    // O angulo dos corpos passa por graus e radianos. Aceite apenas arredondamento de double.
    assert.deepEqual(Object.keys(back.dead).sort(),Object.keys(old.dead).sort());
    for(const id of Object.keys(old.dead)) {
        const a=old.dead[id], b=back.dead[id];
        assert.deepEqual(b.slice(0,2),a.slice(0,2),id+" na partida "+i);
        assert.ok(Math.abs(a[2]-b[2])<=8*Number.EPSILON*Math.max(1,Math.abs(a[2])),id+" na partida "+i);
    }
    for(const k of ["room","life","ammo","bag","took","tower","route","time"])
        assert.deepEqual(back[k],old[k],k+" na partida "+i);
});
""",app,trace],check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--painel",action="store_true",help="Requer pacote de referencia e replay de testes/rodar.sh")
    args = parser.parse_args()
    original = compiler.PROJECT
    with tempfile.TemporaryDirectory(dir=compiler.OUT) as scratch:
        tmp = Path(scratch)
        project = tmp / "godot"
        shutil.copytree(original, project, ignore=shutil.ignore_patterns(".godot","*.import"))
        script = project / "jogo/acoes.gd"
        code = script.read_text()
        changed = code.replace("return v * fator_ferida if vida <= vigor_baixo else v",
                               "return 0.5 * v if vida <= vigor_baixo else v")
        if code == changed:
            raise ValueError("Atualize a prova da regra de vigor")
        script.write_text(changed)
        (project/"editar.gd").write_text('''extends SceneTree

func _initialize() -> void:
	var jogo = load("res://jogo/salmoura.tscn").instantiate()
	var torre = load("res://jogo/torre.tres")
	torre.ecos.assign([1,2,3,4,5,0,1,2,3,4,5,0])
	torre.alvos.assign([410,805,700])
	torre.tolerancia = 115
	torre.boia = 5
	torre.fases.assign([1,5,3])
	torre.fita.step_ms = 500
	torre.fita.channels.assign([3,1,0,2])
	torre.fita.weights.assign([1,2,1,2])
	assert(ResourceSaver.save(torre.fita)==OK)
	torre.malho.channels.assign([7,8,1])
	assert(ResourceSaver.save(torre.malho)==OK)
	assert(ResourceSaver.save(torre)==OK)
	var tabuleiro = load("res://interface/desafios/ecos.tscn").instantiate()
	tabuleiro.get_node("Grade").inset = 5
	var nova_grade := PackedScene.new()
	assert(nova_grade.pack(tabuleiro)==OK and ResourceSaver.save(nova_grade,"res://interface/desafios/ecos.tscn")==OK)
	tabuleiro.free()
	var mapa_input := ConfigFile.new()
	assert(mapa_input.load("res://project.godot")==OK)
	var esquiva = mapa_input.get_value("input","esquiva")
	for evento in esquiva.events:
		if evento is InputEventJoypadButton:
			evento.button_index = JOY_BUTTON_LEFT_STICK
	mapa_input.set_value("input","esquiva",esquiva)
	assert(mapa_input.save("res://project.godot")==OK)
	var controles = jogo.entrada.Perfil
	controles.toque_curto = 180
	assert(ResourceSaver.save(controles)==OK)
	jogo.fluxo.introducao = "Noite.\\nMar."
	jogo.fluxo.fechar = 180
	jogo.fluxo.suavizar = false
	assert(ResourceSaver.save(jogo.fluxo)==OK)
	var perfil = jogo.acoes
	perfil.corrida = 3.25
	perfil.distancia_esquiva = 1.56
	perfil.recarga = 2400
	perfil.dano_golpe = 17
	perfil.vida_crosta = 5
	perfil.alcance_mira = 8.0
	perfil.arco_sonda = 120
	perfil.sondas_por_lado = 4
	perfil.distancia_sonda = 0.95
	for id in ["crosta","dalva"]:
		var caminho := "res://atores/%s.tscn" % id
		var ator = load(caminho).instantiate()
		var anim = ator.get_node("AnimationPlayer")
		var clipe: Animation = anim.get_animation("ataca" if id == "crosta" else "corre")
		var tempos := {"avanco":0.64,"impacto":0.651} if id == "crosta" else {"peD":0.55}
		for nome in tempos:
			clipe.remove_marker(nome)
			clipe.add_marker(nome,tempos[nome])
		var nova := PackedScene.new()
		assert(nova.pack(ator)==OK and ResourceSaver.save(nova,caminho)==OK)
		ator.free()
	if ResourceSaver.save(perfil) != OK:
		push_error("Falha ao salvar perfil")
	var campanha = jogo.progressao
	campanha.carga_inicial = 13
	campanha.chegada_visita.assign([4.75,0.87])
	campanha.itens_visita.append("cantil")
	campanha.aviso_visita = "Visita de teste."
	campanha.cura_cantil = 37
	campanha.mares[4] = "3,7"
	campanha.ordem_resgate.assign(["recife","pedido","lastro","guincho","bau","portao"])
	if ResourceSaver.save(campanha) != OK:
		push_error("Falha ao salvar campanha")
	jogo.interacao.half_angle = 75
	assert(ResourceSaver.save(jogo.interacao)==OK)
	jogo.free()
	var painel = load("res://interface/painel.tscn").instantiate()
	painel.metal = Color.RED
	painel.situacao = 2
	painel.camera_previa = 2
	var mira = painel.get_node("Mira")
	var acao = painel.get_node("Acao")
	var topo = mira.offset_top
	var fim = mira.offset_bottom
	mira.offset_top = acao.offset_top
	mira.offset_bottom = acao.offset_bottom
	acao.offset_top = topo
	acao.offset_bottom = fim
	var cena := PackedScene.new()
	if cena.pack(painel) != OK or ResourceSaver.save(cena,"res://interface/painel.tscn") != OK:
		push_error("Falha ao salvar botoes")
	painel.free()
	var mapa = load("res://interface/mapa.tscn").instantiate()
	var destino = mapa.get_node("cartas")
	destino.offset_left += 4
	destino.offset_right += 4
	cena = PackedScene.new()
	if cena.pack(mapa) != OK or ResourceSaver.save(cena,"res://interface/mapa.tscn") != OK:
		push_error("Falha ao salvar mapa")
	mapa.free()
	var sala = load("res://salas/corredor.tscn").instantiate()
	var quadro = sala.get_node("Pontos/quadro")
	sala.get_node("Encontros/Guarda2").perception = 2.75
	sala.get_node("Encontros/Retorno").perception = 5.1
	quadro.reach = 1.25
	quadro.free_radius = 0.45
	quadro.offset = Vector2(-0.25,0.4)
	quadro.priority = 4
	cena = PackedScene.new()
	assert(cena.pack(sala)==OK and ResourceSaver.save(cena,"res://salas/corredor.tscn")==OK)
	sala.free()
	var prancha = load("res://interface/desafios/reles.tscn").instantiate()
	var primeiro = prancha.get_node("Rele1")
	var segundo = prancha.get_node("Rele2")
	var x = primeiro.position.x
	primeiro.position.x = segundo.position.x
	segundo.position.x = x
	prancha.destaque = Color.RED
	cena = PackedScene.new()
	if cena.pack(prancha) != OK or ResourceSaver.save(cena,"res://interface/desafios/reles.tscn") != OK:
		push_error("Falha ao salvar reles")
	prancha.free()
	var trecho = load("res://linha/trechos/06_sino.tscn").instantiate()
	trecho.get_node("Bronze1").physics_material_override.bounce = 0.90
	trecho.get_node("Carta").position.x += 2
	trecho.get_node("Facho").color = Color.CYAN
	cena = PackedScene.new()
	assert(cena.pack(trecho)==OK and ResourceSaver.save(cena,"res://linha/trechos/06_sino.tscn")==OK)
	trecho.free()
	var chamada = load("res://vigilia/neblina.tres")
	chamada.sequencia.assign([2,3,2])
	chamada.pulso = 620
	assert(ResourceSaver.save(chamada)==OK)
	var panorama = load("res://interface/panorama.tscn").instantiate()
	panorama.get_node("Sol").position = Vector2(618,224)
	panorama.get_node("Ilheu/Cena/Camera").position.x += 0.28
	panorama.horizonte = 292
	panorama.velocidade = 2.0
	panorama.ceu = Color.RED
	cena = PackedScene.new()
	assert(cena.pack(panorama)==OK and ResourceSaver.save(cena,"res://interface/panorama.tscn")==OK)
	panorama.free()
	var livro = load("res://interface/catalogo.tres")
	livro.sensibilidade = 1.4
	livro.espera_onda = 520
	livro.nomes["cantil"] = "Água do farol"
	assert(ResourceSaver.save(livro)==OK)
	for par in [["Menu","Jogar"],["Pertences","Vitrine"],["Pistas","Voltar"]]:
		var path = "res://interface/telas/%s.tscn" % par[0]
		var tela = load(path).instantiate()
		tela.get_node(par[1]).position.x += 10
		# Sem save, Jogar e Novo alinhados formam um unico alvo.
		if par[0]=="Menu":
			tela.get_node("Novo").position.x += 10
		cena = PackedScene.new()
		assert(cena.pack(tela)==OK and ResourceSaver.save(cena,path)==OK)
		tela.free()
	var luz = load("res://efeitos/sinalizador.tscn").instantiate()
	var cone = luz.get_node("Mira")
	cone.position = Vector3(0.3,1.4,0.18)
	cone.spot_angle = 32
	cone.light_color = Color("fdc481")
	luz.resposta.duracao_clarao = 195
	luz.resposta.agua.foam = 1.25
	assert(ResourceSaver.save(luz.resposta.agua)==OK and ResourceSaver.save(luz.resposta)==OK)
	cena = PackedScene.new()
	assert(cena.pack(luz)==OK and ResourceSaver.save(cena,"res://efeitos/sinalizador.tscn")==OK)
	luz.free()
	var som = load("res://efeitos/sons/disparo.tres")
	som.tones[0] = Vector2i(1710,31)
	som.priority = 8
	assert(ResourceSaver.save(som)==OK)
	var agua = load("res://efeitos/sons/agua.tres")
	agua.enabled = false
	assert(ResourceSaver.save(agua)==OK)
	quit()
''')
        godot(project, "--import")
        godot(project, "-s", "editar.gd")
        godot(project, "-s", "ferramentas/exportar.gd","--",tmp/"dados.json")
        godot(project, "-s", "testes/acoes.gd","--",tmp/"combate.jsonl")
        godot(project, "-s", "testes/progressao.gd","--",tmp/"campanha.jsonl")
        godot(project, "-s", "testes/paridade.gd","--",tmp/"mecanismos.jsonl")
        godot(project, "-s", "testes/pranchas.gd","--quit-after","5","--",tmp/"pranchas.jsonl")
        godot(project, "-s", "testes/telas.gd","--quit-after","5","--",tmp/"telas.jsonl")
        godot(project, "-s", "testes/iluminacao.gd","--",tmp/"luz.jsonl")
        data = json.loads((tmp/"dados.json").read_text())
        godot(project, "-s", "testes/sons.gd","--",tmp/"sons.jsonl")
        godot(project, "-s", "testes/mostrador.gd","--",tmp/"mostrador.jsonl")
        godot(project,"-s","testes/vigilia.gd","--quit-after","20","--",tmp/"vigilia.jsonl")
        assert data["tower"]["sal"]["alvos"]==[410,805,700] and data["tower"]["sal"]["janela"]==115
        assert data["tower"]["sal"]["pares"]==[1,2,3,4,5,0]*2
        correio = data["tower"]["correio"]
        assert correio["boia"]==5 and correio["fases"]==[1,5,3]
        assert correio["ciclos"]["fita"]==dict(duration=3000,ends=[500,1500,2000,3000],channels=[3,1,0,2])
        assert correio["ciclos"]["malho"]["channels"]==[7,8,1]
        assert data["boards"]["ecos"]["pecas"][0]==[284,186,142,90]
        assert data["rooms"]["corredor"]["perception"] == {"1":2.75,"surge":5.1}
        assert data["calls"][0]["sequencia"] == [2,3,2] and data["calls"][0]["pulso"]==620
        prova = data["routes"][5]
        assert prova["corpos"][0][4]==90 and prova["cor"]==0x07ff and prova["selo"][0]==397
        godot(project,"-s","testes/linha.gd","--quit-after","20","--",tmp/"linha.jsonl")
        pano = data["panorama"]
        assert pano["sun"]==[618,224] and pano["horizon"]==292 and pano["palette"][0]==0xf800
        assert pano["period"]==2000 and pano["lens"][0]<715
        assert data["hud"]["metal"] == 0xf800
        assert data["sounds"]["acerto"]["tones"][0]==[1710,31]
        assert data["sounds"]["acerto"]["priority"]==8 and not data["sounds"]["agua"]["enabled"]
        fx = data["fx"]
        assert fx["Mira"]["outer"] == 32 and fx["Mira"]["color"] == 0xfdc481
        assert fx["duracao_clarao"] == 195 and fx["agua"]["foam"] == 1.25
        assert data["pages"]["Menu"]["Jogar"][0]==data["pages"]["Menu"]["Novo"][0]==56 and data["pages"]["Pistas"]["Voltar"][0]==154
        assert data["pages"]["Pertences"]["Vitrine"][0]==560 and data["catalog"]["nomes"]["cantil"]=="Água do farol"
        relays = data["boards"]["reles"]
        assert relays["ouro"] == 0xf800 and [r[0] for r in relays["pecas"][:2]] == [308,172]
        assert data["map"]["botoes"]["cartas"][0] == 120
        package = tmp / "perfil"
        package.mkdir()
        for change, message in [({"sondas_por_lado":0},"Confira quantidade"),
                                ({"fim_corrida":1.0,"inicio_corrida":0.5},"Fim de corrida"),
                                ({"duracao_esquiva":200,"protecao":300},"Confira protecao"),
                                ({"duracao_esquiva":400,"recarga":350},"Confira protecao")]:
            try:
                compiler.actions(package,dict(data["actions"],**change),data["input"],data["buttons"])
            except ValueError as exc:
                assert str(exc).startswith(message), str(exc)
            else:
                raise AssertionError(change)
        compiler.PROJECT = project
        try:
            compiler.campaign(package,data)
        finally:
            compiler.PROJECT = original
        models = {name:{"doors":room["doors"]} for name,room in data["rooms"].items()}
        (package/"models.js").write_text("module.exports="+compiler.compact({"rooms":models})+";\n")
        import struct
        frame = (package/"panorama.bin").read_bytes()
        assert struct.unpack("<4sI6H",frame[:20])==(b"C3P1",len(frame)-26,*pano["lens"],618,224,292,0xf800)
        assert frame[26:]!=(compiler.OUT/"Salmoura/panorama.bin").read_bytes()[26:]
        subprocess.run(["node",project/"testes/linha.js",package,tmp/"linha.jsonl"], check=True)
        subprocess.run(["node",project/"testes/vigilia.js",package,tmp/"vigilia.jsonl"], check=True)
        subprocess.run(["node",project/"testes/mostrador.js",package,tmp/"mostrador.jsonl"], check=True)
        subprocess.run(["node",project/"testes/sons.js",package,tmp/"sons.jsonl"], check=True)
        subprocess.run(["node",project/"testes/iluminacao.js",package,tmp/"luz.jsonl"], check=True)
        subprocess.run(["node",project/"testes/telas.js",package,tmp/"telas.jsonl"], check=True)
        subprocess.run(["node",project/"testes/progressao.js",package,tmp/"campanha.jsonl"], check=True)
        subprocess.run(["node",project/"testes/pranchas.js",package,tmp/"pranchas.jsonl"], check=True)
        subprocess.run(["node",project/"testes/paridade.js",package,tmp/"mecanismos.jsonl"], check=True)
        subprocess.run(["node",project/"testes/acoes.js",package,tmp/"combate.jsonl"], check=True)
        subprocess.run(["node","-e", """
const assert = require("node:assert/strict");
const a = require(process.argv[1] + "/movimento"), p=a.perfil, f={};
const T = require(process.argv[1]+"/torre"), C=T.progress, rules=C.perfil;
assert.deepEqual([p.alcance_mira,p.arco_sonda,p.sondas_por_lado,p.distancia_sonda],[8,120,4,0.95]);
const marker = T.targets.corredor.find(t=>t[0]==="quadro"), focus={};
assert.deepEqual(marker.slice(1,6),[6.5,2.5,1.25,0.45,4]);
T.targeting.begin(focus,Math.PI/2);
T.targeting.offer(focus,0,1,0,marker[3],marker[4],marker[5],false);
assert.equal(focus.selected,-1);
const session=require(process.argv[1]+"/telas").session, curtain={};
assert.deepEqual(session.paginas(),["Noite.","Mar."]);
session.iniciar(curtain,"porta");
session.avancar(curtain,45);
assert.equal(curtain.brilho,0.75);
const visita=C.preparar_modo(rules,"visita");
assert.deepEqual(visita.posicao,[4.75,0.87]);
assert.equal(visita.itens.length,4);
assert.equal(visita.aviso,"Visita de teste.");
assert.ok(T.checkDial("",[3,7,6]) && !T.checkDial("",[3,2,5]));
const s={feitos:{luz:true},sala:"cartas",mochila:["cantil"],municao:0,vida:20};
assert.equal(C.papel(rules,s,"rumo"),"recife");
s.sala="radio";
assert.notEqual(C.papel(rules,s,"canal"),"pedido");
C.premiar(rules,s,"recife");
assert.equal(C.papel(rules,s,"canal"),"pedido");
C.coletar(rules,s,"sinalizador",1);
assert.equal(s.municao,13);
assert.ok(C.beber(rules,s) && s.vida===57);
assert.equal(a.velocidade(p,1,true,false,100),3.25);
assert.equal(a.velocidade(p,1,true,false,10),1.625);
assert.equal(a.ferimento(p,100,false,false),83);
a.nascer(p,f,false,0,0);
assert.equal(f.raio,p.percepcao);
assert.equal(f.life,5);
assert.equal(p.marcas.golpes.crosta.avanco,640);
assert.equal(p.marcas.golpes.arraia.avanco,550);
assert.equal(p.marcas.passos.corre.times.peD,550);
const ondas=[];
const g={now:0,data:{lights:[]},light(slot,luz){
    assert.equal(slot,4);
    this.reflexo=luz;
},spawn(){return {
    shader(){return this;},move(x,y){this.x=x;this.y=y;return this;},
    ripple(x,y){assert.equal(this.x,x);assert.equal(this.y,y);ondas.push([x,y]);},
    remove(){},scale(){return this;}
};}};
const agua=require(process.argv[1]+"/mare")(g), dalva={x:3.7,y:1.9};
for (const [clipe,ciclo] of Object.entries(p.marcas.passos)) {
    for (const graus of [0,90,180,-90,32]) {
        dalva.yaw=graus;
        agua.room(true,dalva);
        assert.equal(g.reflexo.power,1.75);
        assert.ok(Math.abs(g.reflexo.at[2]-0.30)<1e-6);
        for (const pe of ["peD","peE"]) {
            const t=ciclo.times[pe], apoio={clipe,fase:t-1};
            const ponto=a.contato(p,apoio,clipe,t,true);
            assert.deepEqual(ponto,ciclo.anchors[pe]);
            agua.step(dalva,ponto);
            const [x,y]=ondas.pop(), angulo=graus*Math.PI/180;
            const c=Math.cos(angulo), s=Math.sin(angulo);
            assert.ok(Math.abs((x-dalva.x)*c+(y-dalva.y)*s-ponto[0])<1e-8);
            assert.ok(Math.abs((y-dalva.y)*c-(x-dalva.x)*s-ponto[1])<1e-8);
            g.now+=325;
        }
        agua.drain();
        assert.equal(g.reflexo,undefined);
        agua.step(dalva,[0,0]);
        assert.equal(ondas.length,0);
    }
}
console.log("OK: 14 apoios em cinco orientacoes, sala alagada e drenada");
f.does = "ataca";
a.perseguir(p,f,0.022,0.72,0,true,605,false);
assert.ok(f.alerta && !f.acertou);
a.perseguir(p,f,0.022,0.72,0,true,665,false);
assert.ok(!f.alerta && f.acertou);
const d=a.createDodge();
assert.ok(d.start(0,0));
let x=0;
while(d.move(22,dx=>x+=dx)){}
assert.ok(Math.abs(x-1.56)<1e-6 && !d.start(2399,0) && d.start(2400,0));
""",package], check=True)
        if args.painel:
            check_layout(tmp,data)
            check_saves(tmp)
        check_gallery(project)
        print("OK: reles trocados, cor alterada, mapa deslocado, mare e segredo, resgate reordenado, municao e cura")
        print("OK: alteracao dos marcadores, parametros e formula de vigor em copia isolada")


if __name__ == "__main__":
    main()
