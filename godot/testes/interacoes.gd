extends SceneTree
## Confere a acao exibida e a executada, incluindo empates e mudancas de papel.


func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	jogo.set_physics_process(false)
	var bancada = jogo.sala.get_node("Pontos/bancada")
	var armario = jogo.sala.get_node("Pontos/armario")
	jogo.dalva.position = Vector3(3.9,0,-5.7)
	armario.position = Vector3(4.5,1.05,-5.7)
	jogo.atualizar_painel()
	assert(jogo.proximo() == bancada and jogo.painel.acao == "PEGAR")
	armario.priority = 2
	jogo.atualizar_painel()
	assert(jogo.proximo() == armario and jogo.painel.acao == "ABRIR")
	jogo.comando(KEY_E)
	assert(jogo.mesa.visible and jogo.mesa.regra.id == "armario")
	jogo.comando(KEY_ESCAPE)
	armario.offset = Vector2(1.0,0)
	jogo.comando(KEY_E)
	assert(jogo.tem_arma() and jogo.paginas.size() == 1)
	jogo.comando(KEY_E)
	jogo.comando(KEY_E)
	# O radio e o bilhete dividem a mesa. So o bilhete tem brilho.
	jogo.entrar("alojamento",Vector3(4.8,0,-3.9),0)
	var mesa := jogo.sala.get_node("Pontos/mesa") as Marker3D
	var radio := jogo.sala.get_node("Pontos/radio") as Marker3D
	assert(mesa in jogo.indicios and radio not in jogo.indicios)
	jogo.comando(KEY_E)
	assert("bilhete" in jogo.mochila and mesa not in jogo.indicios)
	jogo.comando(KEY_E)
	jogo.comando(KEY_E)
	jogo.dalva.position = Vector3(4.1,0,-3.9)
	jogo.comando(KEY_E)
	assert(jogo.mensagem == jogo.progressao.radio)
	jogo.comando(KEY_E)
	jogo.comando(KEY_E)
	jogo.entrar("corredor",Vector3(10.8,0,-7.2),0)
	await physics_frame
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "TRAVA")
	jogo.comando(KEY_E)
	assert(jogo.mensagem and not jogo.transicao.ativa)
	jogo.comando(KEY_E)
	jogo.mochila.append("chave")
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "CHAVE")
	jogo.comando(KEY_E)
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "CONTINUAR")
	jogo.comando(KEY_M)
	assert(not jogo.caderno.visible and jogo.mensagem)
	assert(jogo.controle.sala == "corredor" and jogo.mensagem == jogo.progressao.escotilha)
	assert(not "chave" in jogo.controle.itens and jogo.controle.visitados.maquinas)
	jogo.comando(KEY_E)
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "ABRIR")
	var inimigo = jogo.inimigos[0]
	inimigo.ferir(inimigo.vida)
	inimigo.position = jogo.dalva.position
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "ABRIR")
	jogo.dalva.position = Vector3(3,0,-1.2)
	inimigo.position = jogo.dalva.position
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "BUSCAR")
	var carga: int = jogo.municao
	jogo.comando(KEY_E)
	assert(jogo.municao==carga+1 and jogo.controle.feitos.has(inimigo.id))
	jogo.comando(KEY_E)
	jogo.comando(KEY_E)
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "OLHAR")
	jogo.comando(KEY_E)
	assert(jogo.mensagem == jogo.progressao.corpo and jogo.municao==carga+1)
	jogo.comando(KEY_E)
	jogo.entrar("maquinas",Vector3(1,0,-4.63),180)
	jogo.feitos.reles = true
	jogo.atualizar_pontos()
	jogo.atualizar_painel()
	assert(jogo.painel.acao == "OLHAR")
	jogo.comando(KEY_E)
	assert(jogo.mensagem == jogo.progressao.gerador_ativo and not jogo.mesa.visible)
	jogo.feitos.luz = true
	jogo.entrar("atrio",Vector3(2.3,0,-3.85),0)
	var hp: int = jogo.dalva.vida
	assert(jogo.registro and jogo.sirene and jogo.espuma)
	for i in 23:
		jogo.ressaca(0.1)
	assert(jogo.dalva.vida==hp and jogo.espuma.scale.x>2.0 and jogo.sirene.light_energy>5)
	jogo.ressaca(0.1)
	assert(jogo.dalva.vida==hp-jogo.progressao.dano_jato)
	jogo.campanha.premiar("dreno_atrio")
	assert(not jogo.registro and not jogo.pressao.aviso)
	jogo.entrar("atrio",Vector3(2.3,0,-3.85),0)
	assert(not jogo.registro)
	print("OK: jato, dano, pressao, registro e retorno")
	print("OK: proximidade, prioridade, centro deslocado, escotilha, criatura e gerador")
	quit()
