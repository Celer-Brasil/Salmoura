@tool
extends Control
## Carta do ilheu. Os retangulos dos filhos definem desenho, toque e navegacao.
const Author = preload("res://addons/c3d_fixed/author.gd")
const Focus = preload("res://addons/c3d_fixed/focus_graph.gd")
const DIRECOES := Focus.DIRECTIONS
var arte := preload("folhas.gd").new()
var objetivo := "Marque uma sala para traçar a rota"
var placas := ["Bombas  ?", "Cartas  ?", "Rádio  ?"]
var dados := {}
var erros := PackedStringArray()
var salas := {}
var atual := ""
var cursor := ""
var rota: Array = []
var visitados := {}


func _ready() -> void:
	if Engine.is_editor_hint():
		for child in get_children():
			if child is Control:
				child.item_rect_changed.connect(atualizar)
				child.visibility_changed.connect(atualizar)
		var tabela: Dictionary = preload("res://jogo/torre.tres").dados()
		for id in tabela.rooms:
			var sala := (load("res://salas/%s.tscn" % id) as PackedScene).instantiate()
			salas[id] = {"title":sala.title,"doors":[]}
			for porta in sala.get_node("Saidas").get_children():
				salas[id].doors.append({"to":str(porta.destination)})
			sala.free()
		atualizar()


func atualizar() -> void:
	var autor := Author.new()
	dados = exportar(autor,salas)
	erros = autor.errors
	queue_redraw()
	if Engine.is_editor_hint():
		update_configuration_warnings()


func _get_configuration_warnings() -> PackedStringArray:
	var author := Author.new()
	if salas:
		exportar(author,salas)
	return author.errors


func exportar(author: Author, ambientes: Dictionary) -> Dictionary:
	var minimos := {}
	for id in ambientes:
		minimos[id] = Vector2(166,46)
	if size != Vector2(1024,600) or position != Vector2.ZERO or rotation or scale != Vector2.ONE:
		author.errors.append("Mapa: mantenha a origem e as dimensoes de 1024 x 600")
	var areas := author.controls(self,minimos,[Rect2(380,92,256,346),Rect2(10,250,1004,188),Rect2(10,90,402,175),Rect2(610,90,402,176)])
	var botoes := {}
	var vizinhos := Focus.build(areas,author.errors)
	var linhas := []
	for id in areas:
		var r: Rect2 = areas[id]
		var c := r.get_center().floor()
		botoes[id] = [int(c.x),int(c.y),int(r.position.x),int(r.position.y),int(r.size.x),int(r.size.y)]
		for porta in ambientes[id].doors:
			if porta.to in areas and not [porta.to,id] in linhas:
				linhas.append([id,porta.to])
	var rodape := author.controls(self,{"Pistas":Vector2(146,48),"Voltar":Vector2(146,48)},[Rect2(600,500,408,92)])
	var layout := {"botoes":botoes,"vizinhos":vizinhos,"linhas":linhas,"ordem":areas.keys()}
	for id in rodape:
		var rect: Rect2 = rodape[id]
		layout[id] = [int(rect.position.x),int(rect.position.y),int(rect.size.x),int(rect.size.y)]
	return layout


func ponto(id: String) -> Vector2:
	var botao: Array = dados.botoes[id]
	return Vector2(botao[0],botao[1])


func area(id: String) -> Rect2:
	var b: Array = dados.botoes[id]
	return Rect2(b[2],b[3],b[4],b[5])


func _draw() -> void:
	if not dados or erros:
		return
	var nomes := {}
	for id in salas:
		nomes[id] = salas[id].title
	arte.r = dados
	arte.exibir("Mapa",{"sala":atual if atual else "galpao","nomes":nomes,"rota":rota,
		"cursor":cursor,"visitados":visitados,"destino":rota.back() if rota else "",
		"objetivo":objetivo,"placas":placas})
	arte.pintar(self)
