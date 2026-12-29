extends SceneTree
## Soltar e retomar no corte deve manter o rumo ate a porta oposta.
var jogo
var gravacoes := 0


func _initialize() -> void:
	atravessar.call_deferred()


func atravessar() -> void:
	jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	jogo.entrar("atrio", Vector3(8.55,0,-3.3),180)
	jogo.guardar.connect(func(): gravacoes += 1)
	await physics_frame
	for lado in [Vector2.LEFT,Vector2.RIGHT]:
		var porta := "arquivo" if lado == Vector2.LEFT else "oficina"
		var cortes := 0
		for i in 205:
			var vista: Camera3D = jogo.sala.view
			var pos: Vector3 = jogo.dalva.position
			jogo.toque = lado
			await physics_frame
			assert((jogo.dalva.position.x-pos.x)*lado.x >= 0)
			assert(absf(jogo.dalva.position.z+3.3)<0.01)
			if vista != jogo.sala.view:
				cortes += 1
				jogo.toque = Vector2.ZERO
				await physics_frame
			if jogo.proximo() == jogo.sala.get_node("Saidas/"+porta):
				break
		assert(cortes == 1 and jogo.proximo() == jogo.sala.get_node("Saidas/"+porta),porta)
		jogo.toque = Vector2.ZERO
		await physics_frame
	assert(gravacoes == 0)
	jogo.comando(KEY_E)
	await jogo.transicao.concluida
	assert(gravacoes == 1 and jogo.sala.name == &"oficina")
	print("OK: Atrio nos dois sentidos, um corte por travessia, salva somente na passagem pela porta")
	quit()
