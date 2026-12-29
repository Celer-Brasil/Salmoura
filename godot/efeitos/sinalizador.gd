@tool
extends Node3D
## Ajuste os emissores ao lado da pose de mira. F6 abre a casa de bombas sem gravar.
const Luz = preload("res://addons/c3d_fixed/lighting.gd")
const Resposta = preload("resposta.gd")
const ESTOJO = preload("estojo.tscn")
const Voo = preload("res://addons/c3d_fixed/flight.gd")
var trajetoria: Array[Transform3D] = []
var estojos: Array[Dictionary] = []
const ARMA = preload("res://objetos/sinalizador.tscn")
@export var resposta: Resposta
@export_tool_button("Ensaiar disparo a 0,25×", "Play") var reproduzir := ensaiar_disparo
var previa: AnimationPlayer
var teste: OmniLight3D
var idade := -1.0
var energia := 0.0
var mao: BoneAttachment3D
var clarao: Node3D
var lampada: Transform3D
var chegada: Transform3D
var base_retorno := 0.0
var base_reflexo := 0.0
var fase := 0.0


func dados(erros: PackedStringArray) -> Dictionary:
	if not resposta:
		erros.append("Sinalizador: falta o recurso Resposta")
		return {}
	if not transform.is_equal_approx(Transform3D.IDENTITY):
		erros.append("Sinalizador: mova os filhos, mantenha a raiz na origem")
	var r := resposta.dados(erros)
	var arma := ARMA.instantiate()
	var ponta := arma.get_node_or_null("Clarao") as Node3D
	if not ponta or ponta.scene_file_path != "res://objetos/clarao.tscn" or ponta.visible:
		erros.append("Sinalizador: restaure o filho Clarao oculto na arma")
	else:
		r.boca = Luz.attachment(ponta,erros)
	arma.free()
	for nome in ["Mira","Disparo","Retorno","Reflexo"]:
		var n := get_node_or_null(nome)
		if (nome == "Mira" and n is SpotLight3D) or (nome != "Mira" and n is OmniLight3D):
			r[nome] = Luz.describe(n,n.transform,erros)
		else:
			erros.append("Sinalizador: falta a luz " + nome)
	return r


func _get_configuration_warnings() -> PackedStringArray:
	var erros := PackedStringArray()
	dados(erros)
	return erros


func _ready() -> void:
	if Engine.is_editor_hint():
		set_process(false)
		if self == get_tree().edited_scene_root or not get_parent_node_3d():
			_previa.call_deferred()
		return
	if get_parent() == get_tree().root:
		_ensaio.call_deferred()
		return
	var corpo := ESTOJO.instantiate() as Voo
	var erros := PackedStringArray()
	trajetoria = corpo.samples(erros)
	corpo.free()
	assert(erros.is_empty(), str(erros))
	energia = $Disparo.light_energy
	_equipar(get_parent().get_node("Modelo/Esqueleto"))
	mao.hide()
	lampada = $Disparo.transform
	chegada = $Retorno.transform
	base_retorno = $Retorno.light_energy
	base_reflexo = $Reflexo.light_energy
	for n in [$Disparo,$Retorno]:
		n.top_level = true
		n.hide()
	$Mira.hide()
	set_process(false)


func _equipar(rig: Skeleton3D) -> void:
	mao = BoneAttachment3D.new()
	mao.name = "Empunhadura"
	rig.add_child(mao)
	mao.bone_name = "maoD"
	var arma := ARMA.instantiate()
	mao.add_child(arma)
	clarao = arma.get_node("Clarao")
	var modelo := clarao.get_node("Esqueleto/Modelo") as MeshInstance3D
	modelo.material_override = modelo.material_override.duplicate()
	modelo.material_override.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED


func _previa() -> void:
	if not is_inside_tree() or self != get_tree().edited_scene_root:
		return
	var atriz := preload("res://atores/dalva.tscn").instantiate()
	add_child(atriz,false,Node.INTERNAL_MODE_BACK)
	_equipar(atriz.get_node("Esqueleto"))
	previa = atriz.get_node("AnimationPlayer")
	previa.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	previa.play("mira")
	previa.seek(0,true,true)


func ensaiar_disparo() -> void:
	if not Engine.is_editor_hint() or not previa or not resposta:
		return
	if is_instance_valid(teste):
		teste.free()
	teste = $Disparo.duplicate()
	add_child(teste,false,Node.INTERNAL_MODE_BACK)
	teste.show()
	energia = teste.light_energy
	previa.play("atira")
	idade = 0.0
	clarao.show()
	previa.seek(0,true,true)
	set_process(true)


func _animar_previa(dt: float) -> void:
	idade += dt * 250.0
	var forca := resposta.pulso(idade)
	teste.light_energy = energia*forca
	clarao.visible = forca > 0
	var fim := previa.current_animation_length
	previa.seek(minf(fim,idade*0.001),true,true)
	if idade >= maxf(fim*1000.0,resposta.duracao_clarao):
		teste.queue_free()
		previa.play("mira")
		previa.seek(0,true,true)
		idade = -1.0
		set_process(false)


func _ensaio() -> void:
	var jogo = load("res://jogo/salmoura.tscn").instantiate()
	jogo.preview_room("bombas")
	get_tree().root.add_child(jogo)
	get_tree().current_scene = jogo
	queue_free()


func entrar(retorno: bool, alagada := false) -> void:
	for item in estojos:
		item.corpo.queue_free()
	estojos.clear()
	$Mira.hide()
	clarao.hide()
	$Disparo.hide()
	idade = -1.0
	set_process(false)
	$Retorno.global_transform = global_transform * chegada
	$Retorno.visible = retorno
	$Reflexo.visible = alagada and not retorno
	fase = 0.0
	atualizar_luz(0.0)


func drenar() -> void:
	$Reflexo.hide()


func atualizar_luz(ms: float) -> void:
	fase += ms
	if $Retorno.visible:
		$Retorno.light_energy = base_retorno*resposta.pulsar(fase,false)
	elif $Reflexo.visible:
		$Reflexo.light_energy = base_reflexo*resposta.pulsar(fase,true)


func mirar(ativa: bool) -> void:
	$Mira.visible = ativa


func ejetar() -> void:
	if trajetoria.is_empty():
		return
	if estojos.size() == 3:
		estojos.pop_front().corpo.queue_free()
	var corpo := ESTOJO.instantiate() as Voo
	corpo.freeze = true
	corpo.top_level = true
	corpo.transform = global_transform * trajetoria[0]
	add_child(corpo)
	estojos.append({"corpo":corpo,"origem":global_transform,"fase":0.0})


func avancar_estojos(dt: float) -> void:
	for i in range(estojos.size()-1,-1,-1):
		var item := estojos[i]
		item.fase += dt * Voo.FPS
		var k := floori(item.fase)
		if k+1 >= trajetoria.size():
			item.corpo.queue_free()
			estojos.remove_at(i)
		else:
			item.corpo.global_transform = item.origem * trajetoria[k].interpolate_with(trajetoria[k+1],item.fase-k)


func disparar() -> void:
	ejetar()
	idade = 0.0
	$Disparo.global_transform = global_transform * lampada
	$Disparo.light_energy = energia
	clarao.show()
	$Disparo.show()
	set_process(true)


func _process(dt: float) -> void:
	if idade < 0.0:
		return
	if Engine.is_editor_hint():
		if previa and is_instance_valid(teste) and resposta:
			_animar_previa(dt)
		return
	idade += dt*1000.0
	var forca := resposta.pulso(idade)
	$Disparo.light_energy = energia*forca
	if forca <= 0:
		$Disparo.hide()
		clarao.hide()
		idade = -1.0
		set_process(false)
