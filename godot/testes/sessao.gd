extends SceneTree
## Testa o fluxo de F5 com arquivo descartavel e o relogio sob controle do teste.


func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	var titulo = preload("res://interface/abertura.tscn").instantiate()
	var arquivo := "user://sessao-%d.json" % OS.get_process_id()
	titulo.arquivo = arquivo
	root.add_child(titulo)
	titulo.escolher()
	var jogo = titulo.jogo
	var t = jogo.transicao
	jogo.comando(KEY_E)
	assert(t.ativa and jogo.paginas.size() == 1)
	t.avancar(1.0)
	jogo.comando(KEY_E)
	jogo.comando(KEY_E)
	var saida = jogo.sala.get_node("Saidas/corredor")
	jogo.dalva.position = saida.position
	jogo.comando(KEY_E)
	assert(t.ativa and t.estado.tipo == "porta")
	jogo.apontar(Vector2(80,385),2,true,false)
	jogo.comando(KEY_ESCAPE)
	jogo._physics_process(0.3)
	assert(jogo.dedo == 2 and jogo.duracao == 0.0)
	assert(t.color.a == 1.0 and jogo.sala.name == &"galpao")
	assert(titulo.disco.ler(arquivo).sala == "galpao")
	jogo.apontar(Vector2(80,385),2,false,true)
	jogo._physics_process(0.25)
	assert(jogo.dedo == -1 and jogo.toque == Vector2.ZERO)
	assert(t.ativa and jogo.sala.name == &"corredor" and t.color.a == 1.0)
	assert(titulo.disco.ler(arquivo).sala == "corredor")
	assert(t.get_index() > jogo.painel.get_index() and jogo.painel.aviso.ends_with("GALPÃO"))
	jogo._physics_process(0.4)
	assert(not t.ativa and not t.visible and jogo.duracao == 0.0)
	jogo.dalva.vida = 1
	jogo.guardar.emit()
	jogo.atingir(Vector3.ZERO)
	jogo.comando(KEY_E)
	assert(t.ativa and not jogo.dalva.vida)
	t.avancar(4)
	jogo.comando(KEY_E)
	assert(t.ativa and jogo.dalva.vida == jogo.progressao.vigor_retomada)
	t.avancar(1)
	jogo.comando(KEY_ESCAPE)
	await process_frame
	var salvo := FileAccess.get_file_as_bytes(arquivo)
	assert(salvo.size() > 0)
	for modo in ["treino","visita"]:
		titulo.iniciar(modo)
		jogo = titulo.jogo
		jogo.transicao.avancar(1)
		jogo.comando(KEY_E)
		jogo.dalva.vida = 1
		jogo.atingir(Vector3.ZERO)
		jogo.transicao.avancar(4)
		jogo.comando(KEY_E)
		await process_frame
		assert(not titulo.jogo and titulo.menu.visible)
		assert(FileAccess.get_file_as_bytes(arquivo) == salvo)
	for porta in ["galpao","alojamento","maquinas"]:
		titulo.iniciar("treino")
		jogo = titulo.jogo
		jogo.transicao.avancar(1)
		jogo.comando(KEY_E)
		for inimigo in jogo.inimigos:
			jogo.mortos[inimigo.id] = [0,0,0]
		if porta != "galpao":
			jogo.feitos.reles = true
		if porta == "maquinas":
			jogo.feitos.otica = true
		jogo.atualizar_painel()
		assert(jogo.painel.acao == {"galpao":"RELÉS","alojamento":"LENTE","maquinas":""}[porta])
		jogo.dalva.position = jogo.sala.get_node("Saidas/"+porta).position
		jogo.atualizar_painel()
		assert(jogo.painel.acao == "MENU" and jogo.painel.titulo.contains("voltar ao menu"))
		jogo.apontar(jogo.painel.centro("Acao"),4,true,false)
		await process_frame
		assert(not titulo.jogo and titulo.menu.visible and titulo.estado().salvo)
		assert(FileAccess.get_file_as_bytes(arquivo) == salvo)
	var perfil = preload("res://jogo/sessao.tres").duplicate()
	perfil.fechar = 0
	perfil.intervalo = 0
	perfil.abrir = 0
	var s := {}
	perfil.iniciar(s,"porta")
	assert(perfil.avancar(s,0) == "trocar" and s.brilho == 0.0)
	assert(perfil.avancar(s,0) == "concluir" and s.brilho == 1.0)
	assert(perfil.avancar(s,0) == "")
	assert(titulo.disco.apagar(arquivo) and titulo.disco.apagar(arquivo+".bak"))
	print("OK: troca no escuro, toque, retomada, tres portas de treino, derrota sem gravar e corte instantaneo")
	quit()
