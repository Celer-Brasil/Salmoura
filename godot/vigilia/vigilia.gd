@tool
extends Control
## Missao independente da campanha e do gravador.
signal voltar
const Chamada = preload("chamada.gd")
@export var chamadas: Array[Chamada]:
	set(lista):
		chamadas = lista
		_atualizar()
@export_group("Ensaio no editor")
@export_range(1,16,1) var previa := 1:
	set(v):
		previa = v
		_atualizar()
@export_range(0,3,1) var luz := 1:
	set(v):
		luz = v
		_atualizar()
var radio = preload("sinais.gd").new()
var entrada := preload("res://jogo/entrada.gd").new()
var fracao := 0.0


func exportar(erros: PackedStringArray) -> Array:
	var lista := []
	if chamadas.is_empty() or chamadas.size()>16:
		erros.append("Vigilia: use de 1 a 16 chamadas")
	for recurso in chamadas:
		if not recurso:
			erros.append("Vigilia: falta preencher uma chamada")
		else:
			lista.append(recurso.dados(erros))
	return lista


func _get_configuration_warnings() -> PackedStringArray:
	var erros := PackedStringArray()
	exportar(erros)
	return erros


func _ready() -> void:
	$Panorama.vigilia = true
	radio.pal = preload("res://interface/instrumentos.gd").CORES
	_atualizar()
	if not Engine.is_editor_hint():
		get_window().focus_exited.connect(entrada.limpar)


func _atualizar() -> void:
	if not is_node_ready():
		return
	var erros := PackedStringArray()
	radio.turnos = exportar(erros)
	if Engine.is_editor_hint():
		for ch in chamadas:
			if ch and not ch.changed.is_connected(_atualizar):
				ch.changed.connect(_atualizar)
		update_configuration_warnings()
	if erros:
		radio.turnos = []
		return
	radio.iniciar(mini(previa-1,chamadas.size()-1) if Engine.is_editor_hint() else 0)
	if Engine.is_editor_hint():
		radio.s.luz = luz
	$Panorama.alvo = radio.feixe()
	queue_redraw()


func _draw() -> void:
	if not radio.turnos:
		return
	if radio.s.luz and $Panorama.lente.y<410:
		var a: Vector2 = $Panorama.lente
		var b := Vector2(radio.feixe(),414)
		for i in range(6,0,-1):
			var d := Vector2(6*i,0)
			draw_colored_polygon(PackedVector2Array([a,b-d,b+d]),Color(1.0,0.86,0.52,0.15))
	radio.comandos.clear()
	radio.desenhar()
	radio.pintar(self)


func _process(dt: float) -> void:
	if Engine.is_editor_hint() or not radio.turnos:
		return
	fracao += minf(dt,0.1)*1000
	var ms := int(fracao)
	fracao -= ms
	comando(ms,-1,0,false)


func comando(ms: int, op: int, dx: int, agir: bool) -> void:
	if op==-2 or not radio.turnos:
		if get_parent()==get_tree().root:
			get_tree().quit()
		else:
			voltar.emit()
		return
	if radio.passo(ms,op,dx,agir):
		$Panorama.alvo = radio.feixe()
		if radio.s.som:
			$Efeitos.tocar(radio.s.som)
		queue_redraw()


func _input(event: InputEvent) -> void:
	if Engine.is_editor_hint():
		return
	var tecla := entrada.comando(event,"titulo")
	var op := -1
	if (event is InputEventScreenTouch or event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and event.device!=-1) and event.pressed:
		op = radio.alvo(int(event.position.x),int(event.position.y))
		if op==-1:
			$Panorama.tocar(event.position)
	elif tecla in [KEY_ESCAPE,KEY_BACKSPACE]:
		op = -2
	elif tecla in [KEY_I,KEY_M,KEY_R]:
		op = -3
	elif tecla>=KEY_1 and tecla<=KEY_3:
		op = tecla-KEY_1
	var dx := int(tecla in [KEY_RIGHT,KEY_DOWN])-int(tecla in [KEY_LEFT,KEY_UP])
	if op!=-1 or dx or tecla==KEY_E:
		get_viewport().set_input_as_handled()
		comando(0,op,dx,tecla==KEY_E)
