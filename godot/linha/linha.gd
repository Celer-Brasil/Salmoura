@tool
extends Control
signal voltar
const Trecho = preload("trecho.gd")
@export var trechos: Array[PackedScene]
@export_range(1,24) var previa := 1:
	set(valor):
		previa = valor
		if Engine.is_editor_hint() and is_node_ready():
			_montar()
var modelo = preload("cabo.gd").new()
var entrada := preload("res://jogo/entrada.gd").new()
var tela: Trecho
var fracao := 0.0


func exportar(erros: PackedStringArray) -> Array:
	var rotas := []
	if trechos.is_empty() or trechos.size()>24:
		erros.append("Linha de Vida: escolha entre 1 e 24 trechos")
	for recurso in trechos:
		var trecho := recurso.instantiate() if recurso else null
		if trecho is Trecho:
			rotas.append(trecho.dados(erros))
		else:
			erros.append("Linha de Vida: falta uma cena de travessia")
		if trecho:
			trecho.free()
	return rotas


func _ready() -> void:
	if not Engine.is_editor_hint():
		get_window().focus_exited.connect(entrada.limpar)
	_montar()


func _montar() -> void:
	var erros := PackedStringArray()
	modelo.rotas = exportar(erros)
	if erros:
		modelo.rotas = []
		push_error("; ".join(erros))
		return
	modelo.pal = preload("res://interface/instrumentos.gd").CORES
	modelo.iniciar(mini(previa-1,trechos.size()-1) if Engine.is_editor_hint() else 0)
	_trocar()


func _trocar() -> void:
	if tela:
		tela.hide()
		tela.queue_free()
	tela = trechos[modelo.s.i].instantiate()
	add_child(tela,false,Node.INTERNAL_MODE_BACK)
	tela.set_process(false)
	tela.modelo = modelo
	tela.atualizar()


func _physics_process(delta: float) -> void:
	if Engine.is_editor_hint() or not modelo.rotas or modelo.s.fase!="voo":
		return
	fracao += delta*1000
	var ms := int(fracao)
	fracao -= ms
	comando(ms,0)


func comando(ms: int, op: int) -> void:
	if op==-2 or (modelo.resgate and op==5 and modelo.s.fase=="salvo"):
		if get_parent()==get_tree().root:
			get_tree().quit()
		else:
			voltar.emit()
		return
	if not modelo.rotas:
		return
	var i: int = modelo.s.i
	if modelo.passo(ms,op):
		if modelo.s.som:
			$Efeitos.tocar(modelo.s.som)
		if i!=modelo.s.i:
			_trocar()
		else:
			tela.atualizar()


func _input(event: InputEvent) -> void:
	if Engine.is_editor_hint():
		return
	var tecla := entrada.comando(event,"titulo")
	var op := 0
	if (event is InputEventScreenTouch or event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT and event.device!=-1) and event.pressed:
		op = modelo.alvo(int(event.position.x),int(event.position.y))
	elif tecla in [KEY_ESCAPE,KEY_BACKSPACE]:
		op = -2
	elif tecla==KEY_E:
		op = 5
	elif tecla in [KEY_LEFT,KEY_RIGHT,KEY_DOWN,KEY_UP]:
		op = 1+[KEY_LEFT,KEY_RIGHT,KEY_DOWN,KEY_UP].find(tecla)
	if op:
		get_viewport().set_input_as_handled()
		comando(0,op)
