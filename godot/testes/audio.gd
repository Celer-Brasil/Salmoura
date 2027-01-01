extends SceneTree
const Audio = preload("res://jogo/audio.gd")
const Banco = preload("res://efeitos/sons.tres")


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var erros := PackedStringArray()
	var ruim := Banco.duplicate(true)
	ruim.disparo = Banco.disparo.duplicate(true)
	ruim.disparo.tones.assign([Vector2i(12,10),Vector2i(220,1001)])
	ruim.disparo.protect_ms = 2000
	ruim.cantil = null
	ruim.dados(erros)
	assert(erros.size()==4)
	erros.clear()
	ruim.cantil = Banco.cantil
	ruim.disparo.tones.assign([Vector2i(100,1000),Vector2i(90,1000),Vector2i(60,1000)])
	ruim.dados(erros)
	assert(erros.size()==1 and "juntos" in erros[0])
	erros.clear()
	ruim.disparo.enabled = false
	assert(ruim.dados(erros).acerto.tones==Banco.dados(erros).impacto.tones and erros.is_empty())
	var monitor := Audio.new()
	monitor.monitor_s31 = true
	root.add_child(monitor)
	var sons := []
	monitor.tocou.connect(func(id: String): sons.append(id))
	assert(monitor.canais.size()==1)
	monitor.tocar("acerto")
	monitor.tocar("passo")
	monitor.tocar("despertar")
	monitor.tocar("golpe")
	assert(sons==["acerto","golpe"])
	for id in monitor.banco:
		var wav := monitor.sintetizar(id)
		assert(wav.mix_rate==16000 and wav.data.size()==monitor.banco[id].ms*32)
	monitor.free()
	sons.clear()
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	jogo.efeitos.tocou.connect(func(id: String): sons.append(id))
	assert(jogo.efeitos.canais.size()==5)
	for id in Banco.IDS:
		var wav: AudioStreamWAV = jogo.efeitos.sintetizar(id)
		assert(wav and wav.get_length()>0)
	jogo.dalva.vida = 62
	jogo.mochila.append("cantil")
	assert(jogo.campanha.beber() and not jogo.campanha.beber())
	jogo.mesa.abrir("pedido",jogo.torre)
	var prancha = jogo.mesa.prancha
	prancha.jogar(0)
	prancha.jogar(1)
	prancha.jogar(-2)
	for i in 8:
		prancha.jogar(0)
	assert(sons==["cantil","breve","longo","tecla","breve","breve","breve","breve","breve","breve","breve","recusa"])
	var sos := ["breve","breve","breve","longo","longo","longo","breve","breve","breve"]
	jogo.feitos.luz = true
	prancha.jogar(-3)
	sons.clear()
	for op in [0,0,0,1,1,1,0,0,0]:
		prancha.jogar(op)
	assert(sons==sos and jogo.feitos.has("pedido") and not jogo.mesa.visible)
	jogo.free()
	assert(change_scene_to_file("res://interface/desafios/pedido.tscn")==OK)
	await scene_changed
	var ensaio = current_scene
	ensaio.audio.tocou.connect(func(id: String): sons.append(id))
	sons.clear()
	for op in [0,0,0,1,1,1,0,0,0]:
		ensaio.jogar(op)
	assert(ensaio.venceu and sons==sos)
	print("OK: 19 efeitos, uma voz, cantil, nove sinais do SOS na campanha e no ensaio, desfazer e recusa")
	quit()
