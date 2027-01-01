@tool
extends Control

const Room = preload("res://addons/c3d_fixed/room.gd")

@export_group("Cores")
@export var metal := Color("eebb72"):
	set(value):
		metal = value
		queue_redraw()
@export var espuma := Color("84d4c5"):
	set(value):
		espuma = value
		queue_redraw()
@export var papel := Color("eee8d8"):
	set(value):
		papel = value
		queue_redraw()
@export var noite := Color("09171d"):
	set(value):
		noite = value
		queue_redraw()
@export var linha := Color("385055"):
	set(value):
		linha = value
		queue_redraw()
@export var perigo := Color("ff705c"):
	set(value):
		perigo = value
		queue_redraw()
@export var base := Color("10262c"):
	set(value):
		base = value
		queue_redraw()
@export var apagado := Color("739697"):
	set(value):
		apagado = value
		queue_redraw()
@export_group("Prévia no editor e F6")
@export_file("*.tscn") var sala_previa := "res://salas/corredor.tscn":
	set(value):
		sala_previa = value
		dados = {}
		_atualizar()
@export_range(1,8,1) var camera_previa := 1:
	set(value):
		camera_previa = value
		_atualizar()
@export_enum("Exploração","Rota","Ataque","Sem alvo","Treino","Leitura") var situacao := 1:
	set(value):
		situacao = value
		_atualizar()
@export var mostrar_teclas := false:
	set(value):
		mostrar_teclas = value
		queue_redraw()

const Author = preload("res://addons/c3d_fixed/author.gd")
const MINIMOS := {
	"Sair":Vector2(118,96), "Vigor":Vector2(134,58), "Mapa":Vector2(140,176),
	"Direcional":Vector2(144,190), "Itens":Vector2(118,96), "Municao":Vector2(142,58),
	"Esquiva":Vector2(126,84), "Mira":Vector2(112,112), "Acao":Vector2(112,112)
}
const TECLAS := {"Sair":KEY_ESCAPE, "Mapa":KEY_M, "Itens":KEY_I, "Esquiva":KEY_C,
	"Mira":KEY_Q, "Acao":KEY_E}
const ALCANCE := 59.0
var jogo
var arte := preload("mostrador.gd").new()
var alerta := ""
var porta := ""
var chegada := 0.0
var desvio := 0.0
var dados := {}
var vista_id := 0
var rota_id := ""
var b := []
var planta := []
var portas := []
var titulo := ""
var acao := ""
var aviso := ""
var eixo := Vector2.ZERO


func _ready() -> void:
	if Engine.is_editor_hint() or get_parent()==get_tree().root:
		for child in get_children():
			if child is Control:
				child.item_rect_changed.connect(_atualizar)
				child.visibility_changed.connect(_atualizar)


func _atualizar() -> void:
	vista_id = 0
	queue_redraw()
	if is_inside_tree():
		update_configuration_warnings()


func exportar(author: Author) -> Dictionary:
	if size != Vector2(1024,600) or position != Vector2.ZERO or rotation or scale != Vector2.ONE:
		author.errors.append("Painel: mantenha a moldura de 1024 x 600 na origem")
	var areas := author.controls(self, MINIMOS, [Rect2(0,0,158,600), Rect2(866,0,158,600)])
	var dados := {}
	for id in areas:
		var r: Rect2 = areas[id]
		var c := referencia(id,r)
		dados[id] = {"x":int(c.x),"y":int(c.y),"box":[int(r.position.x),int(r.position.y),int(r.end.x),int(r.end.y)]}
		if id in ["Mira","Acao"]:
			dados[id].r = int(raio_botao(r.size))
		if id == "Direcional":
			dados[id].alcance = ALCANCE
	return dados


func _get_configuration_warnings() -> PackedStringArray:
	var author := Author.new()
	exportar(author)
	return author.errors


func alvo(p: Vector2) -> String:
	for id in MINIMOS:
		var node := get_node_or_null(NodePath(id)) as Control
		if node and node.visible and node.get_rect().has_point(p):
			return id
	return ""


func referencia(id: String, rect: Rect2) -> Vector2:
	var ponto := rect.get_center().floor()
	if id == "Mapa":
		ponto.y -= 19
	elif id == "Direcional":
		ponto.y -= 24
	return ponto


func centro(id: String) -> Vector2:
	var node := get_node_or_null(NodePath(id)) as Control
	if not node or not node.visible:
		return Vector2(-500,-500)
	return referencia(id,node.get_rect())


func origem() -> Vector2:
	return centro("Direcional")


func raio_botao(medida: Vector2) -> float:
	return maxf(6.0, floorf(minf(medida.x * 0.5 - 9, medida.y * 0.5 - 10)))


func raio(id: String) -> float:
	var node := get_node_or_null(NodePath(id)) as Control
	if not node:
		return 0
	return raio_botao(node.size)


func cor_porta(porta: Marker3D) -> Color:
	var rota: Array = jogo.caderno.rota
	return espuma if rota and rota[0] == str(porta.destination) else metal


func sinalizar() -> void:
	var vista = jogo.sala.view
	for porta in jogo.sala.get_node("Saidas").get_children():
		var topo: Vector3 = porta.global_position + Vector3.UP * 2.12
		if not vista.unobstructed(topo) or not vista.unobstructed(porta.global_position+Vector3.UP*1.1):
			continue
		var p: Vector2 = vista.unproject_position(topo) + Vector2(160,36)
		var seta := PackedVector2Array([p+Vector2(-10,-6), p+Vector2(0,3), p+Vector2(10,-6)])
		draw_polyline(seta,noite,7,true)
		draw_polyline(seta,cor_porta(porta),4,true)
	if jogo.mira:
		var alvo = jogo.mais_perto()
		if alvo and vista.unobstructed(alvo.global_position+Vector3.UP):
			var centro: Vector2 = vista.unproject_position(alvo.global_position+Vector3.UP)+Vector2(160,36)
			draw_arc(centro,16,0,TAU,64,metal,2,true)
			draw_circle(centro,2,metal)


func paleta() -> Dictionary:
	var cores := {}
	for id in ["metal","espuma","papel","noite","linha","perigo","base","apagado"]:
		var cor: Color = get(id)
		cores[id] = (cor.r8>>3)<<11 | (cor.g8>>2)<<5 | (cor.b8>>3)
	return cores


func preparar_mapa(sala: Dictionary, indice: int, proxima: String) -> void:
	var r: Array = sala.views[indice].right
	b = arte.base(sala.size[0],sala.size[1],r[0],r[1])
	planta = arte.piso(b,sala.solids)
	portas.clear()
	for d in sala.doors:
		portas.append(arte.marca(b,d.at[0],d.at[1],int(d.to==proxima)))
	rota_id = proxima


func _previa() -> Dictionary:
	if not dados:
		if not sala_previa.begins_with("res://salas/") or not ResourceLoader.exists(sala_previa,"PackedScene"):
			return {}
		var sala = load(sala_previa).instantiate()
		if sala is Room:
			dados = Author.new().room(sala)
		sala.free()
	if not dados or not dados.views:
		return {}
	var idx := mini(camera_previa,dados.views.size())-1
	var rota: String = dados.doors[0].to if situacao==1 and dados.doors else ""
	preparar_mapa(dados,idx,rota)
	var z: Array = dados.views[idx].zone[0]
	var jogador := arte.jogador(b,(z[0]+z[2])*0.5,(z[1]+z[3])*0.5,0)
	var pontos := []
	var ameacas := []
	for p in dados.spots.values():
		pontos.append(arte.projetar(b,p[0],p[1]))
	for f in dados.foes:
		ameacas.append(arte.marca(b,f[0],f[1],int(situacao==2)))
	arte.radar(b,planta,portas,pontos,ameacas,jogador)
	var alvo := situacao==2
	var tecla := mostrar_teclas
	var destinos: Dictionary = preload("res://jogo/torre.tres").dados().rooms
	return {"sala":dados.title,"camera":idx+1,"treino":situacao==4,"ensaio":false,"visita":false,"resgate":false,
		"tiro":8 if alvo else 12,"pendente":alvo,
		"vida":20 if alvo else 84,"municao":3 if alvo else 8,"carga":4 if alvo else 12,
		"mensagem":"O farol apagou há três noites. A maré ainda está subindo." if situacao==5 else "",
		"sair":"Esc" if tecla else "","itens":"I" if tecla else "","atalho":"M" if tecla else "",
		"esquiva":"C" if tecla else "","apontar":"Q" if tecla else "","continuar":"E" if tecla else "",
		"mover":"WASD" if tecla else "ARRASTE","mira":alvo or situacao==3,"alvo":alvo,
		"acao":"MENU" if situacao==4 else "ABRIR","toque":false,"ativo":alvo,"correndo":false,
		"vetor":[24,12,-7,7] if alvo else [0,0,0,0],"desviou":false,"chegou":false,
		"rota":destinos.get(rota,""),"destino":"","outra":false,"porta":"","falha":"",
		"alerta":"Golpe do Crosta! Esquive" if alvo else "",
		"objetivo":"Sair do treino e voltar ao menu" if situacao==4 else "Encontre o sinalizador"}


func _partida() -> Dictionary:
	var camera: Camera3D = jogo.sala.view
	var rota: Array = jogo.caderno.rota
	var proxima: String = rota[0] if rota else ""
	if camera.get_instance_id()!=vista_id or proxima!=rota_id:
		vista_id = camera.get_instance_id()
		preparar_mapa(Author.new().room(jogo.sala),camera.get_index(),proxima)
	var p: Vector3 = jogo.dalva.position
	var heroina := arte.jogador(b,p.x,-p.z,rad_to_deg(jogo.dalva.rotation.y))
	var pontos := []
	var ameacas := []
	for item in jogo.indicios:
		pontos.append(arte.projetar(b,item.position.x,-item.position.z))
	for f in jogo.inimigos:
		if f.vida>0 and f.estado!="espera":
			ameacas.append(arte.marca(b,f.position.x,-f.position.z,int(f.estado=="ataca")))
	arte.radar(b,planta,portas,pontos,ameacas,heroina)
	var g: Dictionary = jogo.dalva.gesto
	var vetor := arte.manche(eixo.x,eixo.y,g.wx,g.wy,b[2],b[3],g.guiado and not jogo.mensagem)
	var t: Dictionary = jogo.entrada.rotulos
	var mover: String = "PAD" if jogo.entrada.controle else t.cima+t.esquerda+t.baixo+t.direita
	var salas: Dictionary = jogo.torre.rooms
	return {"sala":jogo.sala.title,"camera":camera.get_index()+1,"treino":jogo.modo=="treino",
		"ensaio":jogo.modo=="ensaio","visita":jogo.modo=="visita","resgate":jogo.feitos.has("luz"),"vida":jogo.dalva.vida,
		"tiro":jogo.acoes.carga_tiro(jogo.disparo,jogo.dalva.relogio),"pendente":jogo.disparo.ate>=jogo.disparo.pronto,
		"municao":jogo.municao if jogo.tem_arma() else -1,"carga":jogo.acoes.carga(jogo.dalva.salto,jogo.dalva.relogio),
		"mensagem":jogo.mensagem if not jogo.transicao.ativa else "","sair":jogo.entrada.rotulo("sair"),
		"itens":jogo.entrada.rotulo("itens"),"atalho":jogo.entrada.rotulo("mapa"),"esquiva":jogo.entrada.rotulo("esquiva"),
		"apontar":jogo.entrada.rotulo("mira"),"continuar":jogo.entrada.rotulo("acao"),
		"mover":mover if mover.length()<=6 else "SETAS","mira":jogo.mira,"alvo":acao=="ATIRAR",
		"acao":acao,"toque":Input.is_action_pressed("acao"),"ativo":not eixo.is_zero_approx(),
		"correndo":g.correndo,"vetor":vetor,"desviou":jogo.duracao<desvio,"chegou":jogo.duracao<chegada,
		"rota":salas.get(proxima,""),"destino":salas.get(jogo.destino_rota,"") if rota.size()>1 else "",
		"outra":proxima!="" and proxima!=porta,"porta":aviso if porta else "","falha":"","alerta":alerta,"objetivo":titulo}


func _draw() -> void:
	var previa := Engine.is_editor_hint() or get_parent()==get_tree().root
	if not previa and (not jogo or not jogo.sala or not jogo.sala.view):
		return
	if previa or not arte.layout:
		arte.layout = exportar(Author.new())
	if arte.layout.size()!=MINIMOS.size():
		return
	arte.pal = paleta()
	arte.comandos.clear()
	# O painel e pintado antes do radar em ambos os destinos.
	var estado := _previa() if previa else _partida()
	if not estado:
		return
	var mapa := arte.comandos
	arte.comandos = []
	arte.painel(estado,{},true)
	arte.comandos.append_array(mapa)
	if estado.mensagem:
		arte.leitura(estado.mensagem)
	arte.pintar(self)
	if not previa and not estado.mensagem:
		sinalizar()
