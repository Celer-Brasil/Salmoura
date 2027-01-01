extends SceneTree

const Titulo = preload("res://interface/abertura.tscn")


func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	var path := "user://teste-%s.json" % OS.get_process_id()
	var titulo = Titulo.instantiate()
	titulo.arquivo = path
	root.add_child(titulo)
	await process_frame
	titulo.escolher()
	var jogo = titulo.jogo
	# A maquete e suas luzes continuam na arvore com o titulo oculto.
	var mundo: World3D = jogo.get_node("Janela/Mundo").find_world_3d()
	var vitrine: World3D = jogo.get_node("Caderno/Previa/Mesa").find_world_3d()
	var ilha: World3D = titulo.get_node("Panorama/Ilheu/Cena").find_world_3d()
	assert(mundo != ilha and vitrine != mundo and vitrine != ilha)
	assert(jogo.dalva.get_world_3d() == mundo)
	assert(titulo.get_node("Panorama/Ilheu/Cena/Farol").get_world_3d() == ilha)
	await jogo.transicao.concluida
	jogo.comando(KEY_E)
	assert(jogo.mensagem)
	jogo.comando(KEY_E)
	jogo.dalva.position = Vector3(3.9,0,-5.7)
	var bancada := jogo.sala.get_node("Pontos/bancada") as Marker3D
	var sinal: Node3D = jogo.indicios[bancada]
	assert(sinal.is_visible_in_tree())
	jogo.comando(KEY_E)
	assert(jogo.tem_arma() and jogo.municao == 8)
	assert(bancada not in jogo.indicios and bancada not in jogo.alvos)
	assert(not sinal.is_visible_in_tree())
	assert(jogo.sala.get_node("Pontos/caixas") in jogo.indicios)
	jogo.comando(KEY_E)
	assert(jogo.mensagem.contains("mirar"))
	jogo.comando(KEY_E)
	jogo.comando(KEY_ESCAPE)
	assert(not titulo.jogo)
	await process_frame
	var salvo := FileAccess.get_file_as_bytes(path)
	assert(not salvo.is_empty())
	assert(titulo.estado().sala=="GALPÃO")
	titulo.indice = 1
	titulo.escolher()
	assert(titulo.confirmar and not titulo.jogo)
	titulo.escolher()
	assert(not titulo.confirmar)
	for modo in ["treino","visita"]:
		titulo.iniciar(modo)
		jogo = titulo.jogo
		await jogo.transicao.concluida
		jogo.comando(KEY_E)
		if modo == "treino":
			assert(jogo.inimigos.size() == 2 and jogo.inimigos[1].arraia)
			jogo.municao = 0
			jogo.comando(KEY_Q)
			assert(jogo.mira and jogo.mais_perto())
			jogo.comando(KEY_E)
			assert(jogo.municao == 0 and not jogo.mensagem and jogo.disparo.ate < 0)
		else:
			assert(jogo.sala.name == &"atrio" and jogo.feitos.otica)
		jogo.comando(KEY_ESCAPE)
		await process_frame
		assert(FileAccess.get_file_as_bytes(path) == salvo)
	titulo.queue_free()
	await process_frame
	titulo = Titulo.instantiate()
	titulo.arquivo = path
	root.add_child(titulo)
	titulo.escolher()
	assert(titulo.jogo.tem_arma() and titulo.jogo.municao == 8 and titulo.jogo.coletados.has(0))
	assert(titulo.jogo.sala.get_node("Pontos/bancada") not in titulo.jogo.indicios)
	assert(titulo.jogo.dalva.position.distance_to(Vector3(3.9,0,-5.7)) < 0.01)
	# Bloqueia o temporario. O arquivo valido sobrevive e o usuario recebe aviso.
	var tmp := ProjectSettings.globalize_path(path+".tmp")
	assert(DirAccess.make_dir_absolute(tmp) == OK)
	titulo.jogo.municao = 7
	titulo.salvar()
	assert(titulo.aviso and FileAccess.get_file_as_bytes(path) == salvo)
	titulo.encerrar()
	await process_frame
	assert(titulo.aviso.contains("memória") and titulo.estado().salvo)
	titulo.escolher()
	assert(titulo.jogo.municao == 7 and FileAccess.get_file_as_bytes(path) == salvo)
	assert(DirAccess.remove_absolute(tmp) == OK)
	titulo.salvar()
	assert(not titulo.aviso and titulo.disco.ler(path).municao == 7)
	assert(titulo.disco.ler(path+".bak").municao == 8)
	titulo.queue_free()
	await process_frame
	# Uma copia legivel nao autoriza reverter um formato mais novo.
	var futuro := FileAccess.open(path,FileAccess.WRITE)
	futuro.store_string('{"versao":2}')
	futuro.close()
	titulo = Titulo.instantiate()
	titulo.arquivo = path
	root.add_child(titulo)
	titulo.escolher()
	assert(titulo.confirmar and not titulo.jogo)
	titulo.escolher()
	assert(FileAccess.get_file_as_string(path) == '{"versao":2}')
	titulo.queue_free()
	await process_frame
	var ruim := FileAccess.open(path, FileAccess.WRITE)
	ruim.store_string("{")
	ruim.close()
	titulo = Titulo.instantiate()
	titulo.arquivo = path
	root.add_child(titulo)
	assert(titulo.aviso and titulo.salvo.municao == 8)
	titulo.escolher()
	assert(titulo.jogo.municao == 8)
	await titulo.jogo.transicao.concluida
	titulo.jogo.feitos.fim = true
	titulo.jogo.mensagem = "Resgate"
	titulo.jogo.comando(KEY_E)
	assert(FileAccess.file_exists(path))
	await titulo.jogo.transicao.concluida
	assert(not FileAccess.file_exists(path+".bak"))
	assert(not FileAccess.file_exists(path) and titulo.desfecho and not titulo.jogo)
	assert(not titulo.campanha_valida({"versao":1,"sala":"galpao"}))
	titulo.escolher()
	assert(not titulo.desfecho and not titulo.estado().salvo and titulo.indice==0)
	await process_frame
	print("OK: salvamento, falha de escrita, recuperacao, confirmacao, treino e visita isolados, retomada e fim")
	quit()
