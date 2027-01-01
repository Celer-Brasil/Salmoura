extends SceneTree

func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	var j = preload("res://jogo/salmoura.tscn").instantiate()
	j.preview_room(&"cartas")
	root.add_child(j)
	j.set_physics_process(false)
	await physics_frame
	var a = j.acoes
	for modo in ["visita","treino"]:
		var livre := {}
		a.assombrar(livre,"cartas",0,0,{},modo)
		assert(not livre.ativa)
	j.entrar("cartas",Vector3(3,0,-2),0)
	j.dalva.position.z = -3.4
	j.dalva.vida = 65
	var s: Dictionary = j.outra.estado
	for i in 40:
		j._physics_process(0.05)
	assert(s.visivel and s.fugir and "FUJA" in j.painel.alerta)
	assert(j.outra.anel.visible and j.outra.corpo.get_node("AnimationPlayer").current_animation=="saltar")
	var antes := s.duplicate(true)
	j.mensagem = "Pausa"
	j._physics_process(3.0)
	j.mensagem = ""
	j.caderno.show()
	j._physics_process(3.0)
	j.caderno.hide()
	assert(s==antes)
	# Não sair do círculo, mas sobreviver. Sair da sala interrompe a sequência.
	for i in 42:
		j._physics_process(0.05)
	assert(j.dalva.vida==57 and s.falhas==1)
	j.entrar("cartas",Vector3(3,0,-2),0)
	s = j.outra.estado
	j.dalva.position.z = -3.4
	for i in 40:
		j._physics_process(0.05)
	j.dalva.position.z = -4.65
	for i in 86:
		j._physics_process(0.05)
	assert(s.visivel and not s.fugir and "PARE" in j.painel.alerta)
	assert(j.outra.corpo.get_node("AnimationPlayer").current_animation=="ouvir")
	for i in 90:
		j._physics_process(0.05)
	assert(j.dalva.vida==67 and j.feitos.outra_cartas and not j.outra.corpo)
	var slot = preload("res://jogo/salvamento.gd").new()
	var convertido: Dictionary = slot.do_c3d(slot.para_c3d(j.estado()),false)
	j.restaurar(convertido)
	assert(not j.outra.estado.ativa and j.dalva.vida==67)
	assert("A Outra" in str(j.progressao.pistas(j.feitos,j.mochila)))
	# Mesmo encurralada, uma esquiva iniciada no clarão conta até o impacto.
	j.feitos.erase("outra_cartas")
	j.entrar("cartas",Vector3(3,0,-2),0)
	j.dalva.position.z = -3.4
	j.dalva.vida = 100
	var carga: int = j.municao
	s = j.outra.estado
	for i in 210:
		if s.etapa==2 and s.lampejo and not s.aparou:
			assert("AGORA" in s.aviso and j.outra.halo.visible)
			j.comando(KEY_C)
		j._physics_process(0.05)
	assert(s.precisa and not s.ativa and j.municao==carga+2 and j.feitos.outra_cartas)
	for local in ["sinos","cripta"]:
		j.entrar(local,Vector3(4.7,0,-0.9),90)
		j.dalva.position.z = -3.3
		j.dalva.vida = 100
		carga = j.municao
		s = j.outra.estado
		var ecos := 0
		for i in 380:
			if s.etapa==2 and s.lampejo and not s.aparou:
				j.comando(KEY_C)
			j._physics_process(0.05)
			if s.som=="batidas" and s.etapa==3:
				ecos += 1
		assert(ecos==1 and not s.ativa and j.dalva.vida==100 and j.municao==carga+2)
		assert(j.feitos.has("outra_"+local))
		j.restaurar(slot.do_c3d(slot.para_c3d(j.estado()),false))
		assert(not j.outra.estado.ativa)
	j.queue_free()
	await process_frame
	print("OK: A Outra, gestos, pausa, falha, nova tentativa, prêmio único e retorno pelo save C3D")
	quit()
