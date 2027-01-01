extends SceneTree
## Abre as gravacoes do percurso no CelerOS e gera a viagem de volta para o simulador.


func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	var caminho := OS.get_cmdline_user_args()[0]
	var registros := FileAccess.open(caminho,FileAccess.READ)
	var saida := FileAccess.open(caminho+".godot",FileAccess.WRITE)
	var regras := preload("res://jogo/salvamento.gd").new()
	var salas := {}
	var total := 0
	while registros.get_position() < registros.get_length():
		var dados := regras.ler(JSON.parse_string(registros.get_line()))
		assert(dados and dados.versao == 1)
		var jogo = preload("res://jogo/salmoura.tscn").instantiate()
		jogo.retomada = dados
		root.add_child(jogo)
		assert(not jogo.erro_configuracao)
		assert(jogo.sala.name == dados.sala and jogo.dalva.vida == dados.vida)
		for criatura in jogo.inimigos:
			assert((criatura.vida == 0) == dados.mortos.has(criatura.id))
		salas[dados.sala] = true
		total += 1
		saida.store_line(JSON.stringify(jogo.estado(),"",false,true))
		jogo.queue_free()
		await process_frame
	saida.close()
	assert(salas.size() == 23)
	print("OK: retomada de ",total," gravacoes reais do simulador nas 23 salas do Godot")
	quit()
