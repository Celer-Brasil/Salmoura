extends SceneTree

var jogo


func _initialize() -> void:
	andar.call_deferred()


func andar() -> void:
	jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	var dalva = jogo.dalva
	# Rumo constante no mundo mesmo quando a direcao na tela muda no corte.
	var vista: Camera3D = jogo.sala.view
	var base := Vector2(vista.basis.x.x, vista.basis.x.z)
	jogo.toque = Vector2.RIGHT.rotated(-base.angle())
	for i in 70:
		await physics_frame
	assert(dalva.position.x > 6.0 and absf(dalva.position.z+1.9) < 0.05)
	assert(jogo.sala.view.name == &"prateleira")
	jogo.toque = Vector2.ZERO
	await physics_frame
	# Atravessar a borda da colisao da embarcacao nao deve ser possivel.
	dalva.position = Vector3(3.3,0,-1.9)
	await physics_frame
	jogo.toque = Vector2.UP.rotated(-base.angle())
	for i in 34:
		await physics_frame
	assert(absf(dalva.position.z+2.43) < 0.02)
	jogo.toque = Vector2.ZERO
	await physics_frame
	jogo.entrar("corredor",Vector3(5.05,0,-1.3),0)
	jogo.mochila.append("sinalizador")
	jogo.municao = 8
	await physics_frame
	await physics_frame
	jogo.comando(KEY_Q)
	var alvo = jogo.mais_perto()
	assert(alvo != null and not alvo.arraia)
	jogo.comando(KEY_E)
	assert(alvo.vida == 2 and jogo.municao == 7)
	for i in 2:
		for quadro in 30:
			await physics_frame
		jogo.comando(KEY_E)
	assert(alvo.vida == 0 and jogo.municao == 5)
	jogo.entrar("oficina",Vector3(4.5,0,-3.4),0)
	await physics_frame
	var arraia = jogo.inimigos.front()
	assert(arraia.arraia)
	for i in 95:
		await physics_frame
		if arraia.estado == "ataca":
			break
	assert(arraia.estado == "ataca")
	var pos: Vector3 = dalva.position
	jogo.comando(KEY_C)
	jogo.atingir(Vector3.RIGHT)
	assert(dalva.vida == 100)
	for i in 20:
		await physics_frame
	assert(absf(pos.distance_to(dalva.position)-1.32) < 0.025)
	assert(dalva.espera > 1.4)
	jogo.atingir(Vector3.RIGHT)
	assert(dalva.vida == 78)
	jogo.feitos.luz = true
	jogo.entrar("corredor",Vector3(5.05,0,-1.3),0)
	assert(jogo.inimigos.size()==3)
	assert(jogo.inimigos.front().f.raio==jogo.acoes.percepcao)
	var retorno = jogo.inimigos.back()
	assert(retorno.id=="corredor/Retorno" and is_equal_approx(retorno.f.raio,4.85))
	print("OK: movimento em corte, colisao, disparos, Arraia, esquiva, dano e percepcao da mare alta")
	quit()
