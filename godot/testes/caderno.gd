extends SceneTree

func _initialize() -> void:
	testar.call_deferred()


func testar() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	var livro = jogo.caderno
	var rotas := 0
	for a in livro.grafo:
		for b in livro.grafo:
			var sala: String = a
			for passo in livro.caminho(a,b):
				assert(passo in livro.grafo[sala])
				sala = passo
			assert(sala == b)
			rotas += 1
	assert(rotas == 529)
	assert(livro.caminho("cupula","estufa")==["aquario","doca","fundicao","estufa"])
	jogo.feitos.sextante = true
	jogo.feitos.enxerto = true
	assert(livro.caminho("cupula","estufa")==["telegrafo","estufa"])
	jogo.feitos.erase("sextante")
	jogo.feitos.erase("enxerto")
	jogo.apontar(Vector2(80,385),2,true,false)
	jogo.comando(KEY_M)
	jogo.apontar(Vector2(80,385),2,false,true)
	assert(jogo.dedo == -1 and jogo.toque.is_zero_approx())
	var carta = livro.mapa
	assert(carta.dados.linhas.size() == 23)
	for id in carta.dados.botoes:
		assert(carta.get_node(id).get_rect() == carta.area(id))
		for i in 4:
			livro.cursor = id
			livro.mover(carta.DIRECOES[i])
			assert(livro.cursor == carta.dados.vizinhos[id][i])
	var botao = carta.get_node("lanterna")
	var inicio: Vector2 = botao.position
	botao.position = carta.get_node("vigia").position
	assert(not carta._get_configuration_warnings().is_empty())
	botao.position = inicio
	assert(carta._get_configuration_warnings().is_empty())
	livro.ponteiro(livro.mapa.ponto("lanterna"),1,true,false)
	assert(livro.rota.front() == "corredor" and livro.rota.back() == "lanterna")
	jogo.comando(KEY_ESCAPE)
	jogo.mochila.assign(["cantil","bilhete"])
	jogo.dalva.vida = 32
	jogo.comando(KEY_I)
	jogo.comando(KEY_E)
	assert(jogo.dalva.vida == 100 and not "cantil" in jogo.mochila)
	jogo.comando(KEY_E)
	assert(livro.aba == 3 and livro.get_node("Leitura").visible)
	jogo.comando(KEY_ESCAPE)
	assert(livro.aba == 0 and livro.itens[livro.pagina]=="bilhete")
	jogo.comando(KEY_M)
	jogo.comando(KEY_X)
	assert(livro.aba == 2 and livro.notas.size()==1)
	jogo.comando(KEY_ESCAPE)
	assert(livro.aba==1)
	jogo.comando(KEY_ESCAPE)
	assert(livro.aba==0)
	jogo.comando(KEY_ESCAPE)
	jogo.feitos.luz = true
	jogo.comando(KEY_I)
	assert(livro.itens.front() == "farol")
	var pos: Vector2 = livro.get_node("Previa/Mesa/Camera").unproject_position(livro.mar.to_global(Vector3(1.7,0,1))) + livro.get_node("Previa").position
	livro.ponteiro(pos,1,true,false)
	livro._process(0.4)
	assert(livro.idade == 0 and livro.agua.get_shader_parameter("foco").distance_to(Vector2(1.7,1)) < 0.01)
	livro.ponteiro(pos,1,false,true)
	var angulo: float = livro.orbita.azimute
	livro.ponteiro(Vector2(560,210),1,true,false)
	livro.ponteiro(Vector2(580,210),1,false,false)
	assert(livro.orbita.azimute < angulo)
	livro.ponteiro(Vector2(700,210),2,true,false)
	livro.ponteiro(Vector2(800,210),2,false,false)
	assert(livro.orbita.distancia < 6)
	jogo.comando(KEY_ESCAPE)
	jogo.dalva.vida = 10
	jogo.atingir(Vector3.RIGHT)
	await jogo.transicao.concluida
	assert(jogo.dalva.vida == 0 and jogo.get_node("Resultado").visible)
	jogo.comando(KEY_E)
	await jogo.transicao.concluida
	assert(jogo.dalva.vida == 100 and not jogo.feitos.has("luz") and not "cantil" in jogo.mochila)
	assert(jogo.destino_rota == "lanterna")
	jogo.entrar("bombas",Vector3(3.6,0,-3.5),0)
	for id in jogo.efeitos.banco:
		var som: AudioStreamWAV = jogo.efeitos.sintetizar(id)
		assert(som.get_length() > 0 and som.data.count(0) < som.data.size())
	for i in 2:
		jogo.efeitos.passo(jogo.dalva,jogo.sala,[0.2,0.115 if i else -0.115],true)
	assert(jogo.efeitos.ondas.size() == 2)
	jogo.resolver("tanques")
	assert(jogo.efeitos.ondas.is_empty())
	await process_frame
	print("OK: 529 rotas, toque, cantil, pistas, maquete, retorno, efeitos e drenagem")
	quit()
