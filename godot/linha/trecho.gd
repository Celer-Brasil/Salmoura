@tool
extends Control
## Edite os corpos, as areas de captura e o facho diretamente no viewport 2D.
@export var titulo := ""
@export var pedido := ""
@export var carta := ""
@export_range(1,12) var pessoas := 1
@export_enum("Crepúsculo","Madrugada","Aurora") var turno := 0
@export_group("Balística")
## Em centenas de pixels por segundo ao quadrado.
@export_range(-3,3) var vento := 0
@export_range(6,12) var gravidade := 8
var modelo = preload("cabo.gd").new()
var anterior := {}
var relogio := 0.0
var avisos := PackedStringArray()


func area(nome: String, erros: PackedStringArray) -> Array:
	var no := get_node_or_null(nome) as Area2D
	var limite := no.get_node_or_null("Limite") as CollisionShape2D if no else null
	if not limite or limite.disabled or not limite.shape is CircleShape2D or not no.monitoring:
		erros.append(titulo+": confira Area2D "+nome+" e seu circulo Limite")
		return []
	var p := no.transform * limite.position
	var raio := roundi(limite.shape.radius)
	if no.scale!=Vector2.ONE or limite.scale!=Vector2.ONE or raio<16 or raio>45 or not Rect2(177,117,767,279).has_point(p):
		erros.append(titulo+": confira escala, raio ou posicao de "+nome)
	return [roundi(p.x),roundi(p.y),raio]


func dados(erros: PackedStringArray) -> Dictionary:
	if not titulo or titulo.length()>27 or not pedido or pedido.length()>72 or not carta or carta.length()>72:
		erros.append("Confira titulo, pedido e carta em "+scene_file_path)
	if vento < -3 or vento > 3 or gravidade<6 or gravidade>12 or turno<0 or turno>2 or pessoas<1 or pessoas>12:
		erros.append(titulo+": confira vento, gravidade, turno e lotacao")
	var cais := get_node_or_null("Cais") as Marker2D
	var luz := get_node_or_null("Facho") as PointLight2D
	if not cais or not Rect2(62,200,96,194).has_point(cais.position) or not luz or not luz.enabled or not luz.texture:
		erros.append(titulo+": confira o marcador Cais e a luz Facho")
		return {}
	var corpos := []
	for corpo in get_children():
		if not corpo is StaticBody2D:
			continue
		var limite := corpo.get_node_or_null("Limite") as CollisionShape2D
		if not limite or limite.disabled or not limite.shape is RectangleShape2D or corpo.get_child_count()!=1:
			erros.append(titulo+": use um retangulo Limite por obstaculo")
			continue
		if corpo.rotation or limite.rotation or corpo.scale!=Vector2.ONE or limite.scale!=Vector2.ONE:
			erros.append(titulo+": ajuste o tamanho da forma sem giro ou escala")
		var rect := Rect2(corpo.position+limite.position-limite.shape.size*0.5,limite.shape.size)
		if not Rect2(170,82,795,368).encloses(rect) or rect.size.x<16 or rect.size.y<24:
			erros.append(titulo+": obstaculo fora da area ou fino demais")
		var material: PhysicsMaterial = corpo.physics_material_override
		var retorno := roundi(material.bounce*100) if material else 0
		corpos.append([roundi(rect.position.x*100),roundi(rect.position.y*100),roundi(rect.end.x*100),roundi(rect.end.y*100),retorno])
	if corpos.size()>8:
		erros.append(titulo+": use ate oito obstaculos")
	var raio := roundi(128*luz.texture_scale)
	if raio<48 or raio>196 or luz.energy<0 or luz.energy>1.8:
		erros.append(titulo+": confira o tamanho e a energia do facho")
	var cor := luz.color
	return {"titulo":titulo,"pedido":pedido,"carta":carta,"pessoas":pessoas,"turno":turno,"vento":vento,
		"gravidade":gravidade,"cais":[roundi(cais.position.x),roundi(cais.position.y)],"barco":area("Barco",erros),
		"selo":area("Carta",erros),"corpos":corpos,"raio":raio,"energia":luz.energy*0.12,
		"cor":(cor.r8>>3)<<11|(cor.g8>>2)<<5|(cor.b8>>3)}


func _get_configuration_warnings() -> PackedStringArray:
	var erros := PackedStringArray()
	dados(erros)
	return erros


func _ready() -> void:
	set_process(Engine.is_editor_hint())
	if Engine.is_editor_hint():
		_previa()
	elif get_parent()==get_tree().root:
		_ensaio.call_deferred()


func _ensaio() -> void:
	var partida = load("res://linha/linha.tscn").instantiate()
	partida.trechos.assign([load(scene_file_path)])
	get_tree().root.add_child(partida)
	get_tree().current_scene = partida
	queue_free()


func _process(dt: float) -> void:
	relogio += dt
	if relogio>0.15:
		relogio = 0
		_previa()


func _previa() -> void:
	var erros := PackedStringArray()
	var etapa := dados(erros)
	if etapa==anterior and avisos==erros:
		return
	anterior = etapa
	avisos = erros
	update_configuration_warnings()
	modelo.rotas = []
	if not erros:
		modelo.rotas = [etapa]
		modelo.pal = preload("res://interface/instrumentos.gd").CORES
		modelo.iniciar(0)
	queue_redraw()


func atualizar() -> void:
	$Facho.position = Vector2(modelo.s.p.px,modelo.s.p.py)*0.01
	$Facho.visible = modelo.s.fase!="erro" and modelo.s.fase!="fim"
	queue_redraw()


func _draw() -> void:
	if modelo.rotas:
		modelo.comandos.clear()
		modelo.desenhar()
		modelo.pintar(self)
