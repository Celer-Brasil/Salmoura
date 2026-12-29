extends "audio.gd"
## Contatos no chao, ondas e respostas ao impacto.
const Resposta = preload("res://efeitos/resposta.gd")
const ONDA = preload("res://objetos/piso.tscn")
var ondas: Array[Node3D] = []
var reserva: Array[Node3D] = []
var resposta: Resposta


func limpar() -> void:
	for onda in ondas:
		onda.get_meta("expansao").kill()
		onda.queue_free()
	for onda in reserva:
		onda.queue_free()
	ondas.clear()
	reserva.clear()


func preparar_agua(sala: Node3D, pos: Vector3) -> void:
	# A primeira onda transparente prepara o shader durante a entrada da sala.
	for i in 2:
		var onda := ONDA.instantiate() as Node3D
		var tinta := resposta.agua.wake()
		var corpo := onda.get_node("Esqueleto/Modelo") as MeshInstance3D
		corpo.material_override = tinta
		onda.position = pos + Vector3.UP * resposta.nivel
		_atualizar(resposta.duracao_onda,onda,tinta)
		onda.visible = i == 0
		sala.add_child(onda)
		reserva.append(onda)
	if not RenderingServer.frame_post_draw.is_connected(_ocultar_reserva):
		RenderingServer.frame_post_draw.connect(_ocultar_reserva, CONNECT_ONE_SHOT)


func _ocultar_reserva() -> void:
	for onda in reserva:
		onda.hide()


func _recolher(onda: Node3D) -> void:
	ondas.erase(onda)
	onda.hide()
	reserva.append(onda)


func passo(dalva: CharacterBody3D, sala: Node3D, ponto: Array, agua: bool) -> void:
	tocar("agua" if agua else "passo")
	if not agua:
		return
	if ondas.is_empty() and reserva.is_empty():
		preparar_agua(sala,dalva.position)
	var onda: Node3D
	if reserva.is_empty():
		onda = ondas.pop_front()
		onda.get_meta("expansao").kill()
	else:
		onda = reserva.pop_back()
	onda.position = dalva.position + dalva.basis * Vector3(ponto[0],resposta.nivel,-ponto[1])
	var tinta := onda.get_node("Esqueleto/Modelo").material_override as ShaderMaterial
	_atualizar(0.0,onda,tinta)
	onda.show()
	var tween := onda.create_tween()
	onda.set_meta("expansao",tween)
	tween.tween_method(_atualizar.bind(onda,tinta),0.0,float(resposta.duracao_onda),resposta.duracao_onda*0.001)
	tween.tween_callback(_recolher.bind(onda))
	ondas.append(onda)


func _atualizar(ms: float, onda: Node3D, tinta: ShaderMaterial) -> void:
	onda.scale = Vector3.ONE*resposta.escala(ms)
	tinta.set_shader_parameter("progress",resposta.progresso(ms))
	tinta.set_shader_parameter("age",ms*0.001)


func impacto(corpo: MeshInstance3D) -> void:
	# Nao colorir outras instancias da mesma criatura.
	var tinta := corpo.material_override as StandardMaterial3D
	if not corpo.has_meta("pulso"):
		tinta = tinta.duplicate()
		tinta.emission_enabled = true
		corpo.material_override = tinta
	else:
		corpo.get_meta("pulso").kill()
	tinta.emission = resposta.impacto
	var pulso := corpo.create_tween()
	corpo.set_meta("pulso",pulso)
	pulso.tween_interval(resposta.duracao_impacto*0.001)
	pulso.tween_property(tinta,"emission",Color.BLACK,0.0)
