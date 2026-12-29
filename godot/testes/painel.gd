extends SceneTree

const Author = preload("res://addons/c3d_fixed/author.gd")


func _initialize() -> void:
	testar.call_deferred()


func testar() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	var painel = jogo.get_node("Painel")
	var author := Author.new()
	var dados: Dictionary = painel.exportar(author)
	assert(author.errors.is_empty() and dados.size() == 9)
	root.add_child(jogo)
	await physics_frame
	for id in dados:
		var r: Rect2 = painel.get_node(id).get_rect()
		assert(dados[id].box == [int(r.position.x),int(r.position.y),int(r.end.x),int(r.end.y)])
		assert(painel.centro(id) == Vector2(dados[id].x,dados[id].y))
		assert(painel.alvo(r.position) == id and painel.alvo(r.end) != id)
	assert(painel.alvo(Vector2(512,300)).is_empty())
	var a = painel.get_node("Acao")
	var m = painel.get_node("Mira")
	var original: Rect2 = a.get_rect()
	a.position = m.position
	assert(not painel._get_configuration_warnings().is_empty())
	a.position = Vector2(500,350)
	assert(not painel._get_configuration_warnings().is_empty())
	a.position = original.position
	a.scale = Vector2(2,1)
	assert(not painel._get_configuration_warnings().is_empty())
	a.scale = Vector2.ONE
	a.size = Vector2(20,20)
	assert(not painel._get_configuration_warnings().is_empty())
	a.size = m.size
	m.position = original.position
	m.size = original.size
	a.position = Vector2(870,283)
	assert(painel._get_configuration_warnings().is_empty())
	jogo.mochila.append("sinalizador")
	jogo.mensagem = ""
	jogo.apontar(painel.origem() + Vector2.UP * painel.ALCANCE, 2, true, false)
	assert(jogo.toque == Vector2.UP)
	jogo.apontar(original.get_center(), 3, true, false)
	assert(jogo.mira and jogo.dedo == 2)
	jogo.apontar(Vector2(860,500), 2, false, true)
	assert(jogo.dedo == -1 and jogo.toque.is_zero_approx())
	jogo.apontar(painel.centro("Itens"), 4, true, false)
	assert(jogo.caderno.visible)
	print("OK: 9 controles, ancoras, limites de toque, sobreposicao, troca de botoes e dois dedos")
	quit()
