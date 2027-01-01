extends Control

@onready var mapa := $Mapa
@onready var bolsa := $Pertences
@onready var camera: Camera3D = $Previa/Mesa/Camera
var orbita := preload("inspecao.gd").new()
var selecao := 0
var via_bolsa := false
@onready var suporte := $Previa/Mesa/Suporte
var jogo
var grafo := {}
var aba := 0
var pagina := 0
var cursor := ""
var itens: Array[String] = []
var notas: Array = []
var rota: Array = []
var toques := {}
var agua: ShaderMaterial
var mar: Node3D
var idade := 10.0


func _ready() -> void:
	jogo = get_parent()
	var tabela: Dictionary = preload("res://jogo/torre.tres").dados()
	for id in tabela.rooms:
		var sala := (load("res://salas/%s.tscn" % id) as PackedScene).instantiate()
		grafo[id] = []
		mapa.salas[id] = {"title":sala.title,"doors":[]}
		for porta in sala.get_node("Saidas").get_children():
			grafo[id].append(str(porta.destination))
			mapa.salas[id].doors.append({"to":str(porta.destination)})
		sala.free()
	mapa.atualizar()


func caminho(de: String, ate: String) -> Array:
	return jogo.progressao.shortest_path(grafo,de,ate,jogo.progressao.desvios(jogo.feitos))


func navegar() -> void:
	rota = caminho(jogo.sala.name, jogo.destino_rota)
	if rota.is_empty():
		jogo.destino_rota = ""


func abrir(tab: int) -> void:
	if jogo.modo=="treino" and tab!=0:
		return
	if not visible:
		if tab == 0:
			jogo.efeitos.tocar("tecla")
		via_bolsa = false
		selecao = 0
	elif aba==0 and tab==1:
		via_bolsa = true
	aba = tab
	cursor = jogo.destino_rota if jogo.destino_rota else str(jogo.sala.name)
	itens.assign(jogo.progressao.inventario(jogo.campanha.estado()))
	notas = jogo.progressao.pistas(jogo.feitos,jogo.mochila)
	pagina = clampi(selecao,0,maxi(0,itens.size()-1)) if aba==0 else 0
	show()
	atualizar()


func estado() -> Dictionary:
	return {"itens":itens,"mochila":jogo.mochila,"municao":jogo.municao,"indice":pagina,
		"vida":jogo.dalva.vida,"treino":jogo.modo=="treino","bilhete":jogo.progressao.bilhete}


func atualizar() -> void:
	bolsa.visible = aba==0
	mapa.visible = aba==1
	$Pistas.visible = aba==2
	$Leitura.visible = aba==3
	match aba:
		0:
			selecao = pagina
			bolsa.mostrar(estado())
		1:
			mapa.atual = str(jogo.sala.name)
			mapa.cursor = cursor
			mapa.rota = rota
			mapa.visitados = jogo.visitados
			mapa.placas = jogo.progressao.placas(jogo.feitos)
			mapa.objetivo = jogo.campanha.objetivo()
			mapa.queue_redraw()
		2:
			$Pistas.mostrar({"indice":pagina,"nota":notas[pagina],"total":notas.size()})
		3:
			$Leitura.mostrar({"bilhete":jogo.progressao.bilhete})
	mostrar_modelo()


func mostrar_modelo() -> void:
	agua = null
	mar = null
	toques.clear()
	for child in suporte.get_children():
		suporte.remove_child(child)
		child.queue_free()
	$Previa.visible = aba==0 and itens and itens[pagina]!="bilhete"
	if not $Previa.visible:
		return
	var tela: Array = bolsa.arte.miniatura()
	$Previa.position = Vector2(tela[0],tela[1])
	var c: Dictionary = bolsa.arte.c
	var chave: String = c.modelos.get(itens[pagina],itens[pagina])
	var modelo := (load("res://objetos/%s.tscn" % chave) as PackedScene).instantiate()
	suporte.add_child(modelo)
	if itens[pagina]=="sinalizador":
		modelo.position = Vector3(-0.12,0.07,0)
		modelo.rotation_degrees.z = 65
	if itens[pagina]=="farol":
		modelo.get_node("AnimationPlayer").play("facho")
		var reflexo := preload("res://objetos/espelho.tscn").instantiate()
		modelo.add_child(reflexo)
		reflexo.scale = Vector3(1,-0.55,1)
		mar = preload("res://objetos/mar.tscn").instantiate()
		modelo.add_child(mar)
		agua = ShaderMaterial.new()
		agua.shader = preload("res://objetos/agua.gdshader")
		mar.get_node("Esqueleto/Modelo").material_override = agua
		idade = 10
	orbita.configurar(c,agua!=null,tela)
	camera.fov = rad_to_deg(2.0*atan(0.5*tela[3]/(tela[2]*c.focal)))
	projetar()


func mover(d: Vector2) -> void:
	if aba == 1:
		cursor = mapa.dados.vizinhos[cursor][mapa.DIRECOES.find(d)]
	elif aba == 2 or (aba==0 and itens):
		pagina = posmod(pagina+int(d.x+d.y), notas.size() if aba == 2 else itens.size())
	else:
		return
	atualizar()


func voltar() -> void:
	var alvo: String = jogo.fluxo.anterior(["itens","mapa","pistas","bilhete"][aba],via_bolsa)
	if alvo == "mapa":
		abrir(1)
	elif alvo == "itens":
		abrir(0)
	else:
		hide()
		toques.clear()


func usar(x: int, y: int, confirmar: bool) -> void:
	var op: int = bolsa.arte.acao_item(estado(),x,y,confirmar)
	match op:
		-1:
			voltar()
		-2:
			abrir(1)
		-4:
			jogo.efeitos.tocar("tecla")
			abrir(3)
		-5:
			if jogo.campanha.beber():
				abrir(0)
		_:
			if op>=0:
				jogo.efeitos.tocar("tecla")
				pagina = op
				atualizar()


func tecla(k: int) -> void:
	match k:
		KEY_I:
			if aba != 0:
				abrir(0)
			else:
				voltar()
		KEY_ESCAPE:
			voltar()
		KEY_M:
			abrir(2 if aba==1 else 1)
		KEY_X:
			abrir(2)
		KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN:
			mover({KEY_LEFT:Vector2.LEFT, KEY_RIGHT:Vector2.RIGHT, KEY_UP:Vector2.UP, KEY_DOWN:Vector2.DOWN}[k])
		KEY_E, KEY_ENTER, KEY_SPACE:
			if aba == 1:
				jogo.efeitos.tocar("tecla")
				jogo.destino_rota = cursor if jogo.destino_rota != cursor else ""
				navegar()
				atualizar()
			elif aba == 2:
				mover(Vector2.RIGHT)
			elif aba == 3:
				voltar()
			else:
				usar(-1,-1,true)


func zoom(taxa: float) -> void:
	if $Previa.visible:
		orbita.zoom(taxa)
		projetar()


func projetar() -> void:
	var olho := orbita.posicao()
	camera.position = Vector3(olho[0],olho[2],-olho[1])
	camera.look_at(Vector3(0,orbita.alvo,0))


func _process(dt: float) -> void:
	if not visible or not $Previa.visible:
		return
	var pontos := []
	for id in toques:
		pontos.append([id,toques[id].x,toques[id].y])
	var onda := orbita.atualizar(pontos,dt*1000.0)
	projetar()
	if not agua:
		return
	idade += dt
	agua.set_shader_parameter("idade",idade)
	if not onda:
		return
	var p: Vector2 = toques.values()[0] - $Previa.position
	var origem := mar.to_local(camera.project_ray_origin(p))
	var dir := mar.global_basis.inverse() * camera.project_ray_normal(p)
	var pos = Plane(Vector3.UP).intersects_ray(origem,dir)
	if pos != null and Vector2(pos.x*0.75,pos.z).length() < 3.1:
		agua.set_shader_parameter("foco", Vector2(pos.x,pos.z))
		idade = 0.0


func ponteiro(p: Vector2, id: int, pressionou: bool, soltou: bool) -> void:
	if soltou or id in toques:
		if soltou:
			toques.erase(id)
		else:
			toques[id] = p
		_process(0)
		return
	if not pressionou:
		return
	if $Previa.visible and $Previa.get_rect().has_point(p) and toques.size()<2:
		toques[id] = p
		_process(0)
		return
	var x := int(p.x)
	var y := int(p.y)
	if aba==0:
		usar(x,y,false)
	elif aba==1:
		if mapa.arte.dentro(mapa.dados.Voltar,x,y):
			voltar()
		elif mapa.arte.dentro(mapa.dados.Pistas,x,y):
			abrir(2)
		else:
			for nome in mapa.dados.botoes:
				if mapa.area(nome).has_point(p):
					cursor = nome
					tecla(KEY_E)
					break
	elif aba==2:
		var r: Dictionary = $Pistas.arte.r
		if bolsa.arte.dentro(r.Voltar,x,y):
			voltar()
		elif bolsa.arte.dentro(r.Proxima,x,y):
			mover(Vector2.RIGHT)
		elif bolsa.arte.dentro(r.Anterior,x,y):
			mover(Vector2.LEFT)
	elif bolsa.arte.dentro($Leitura.arte.r.Voltar,x,y):
		voltar()
