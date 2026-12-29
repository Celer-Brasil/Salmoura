extends SceneTree
## Compara o PathFollow3D nativo com a tabela de movimento usada no microSD.
const Author = preload("res://addons/c3d_fixed/author.gd")


func _initialize() -> void:
	testar.call_deferred()


func testar() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	jogo.set_physics_process(false)
	await physics_frame
	var erro := 0.0
	for sala in ["arquivo","oficina"]:
		var entrada := Vector3(8.55 if sala == "arquivo" else 0.85,0,-3.3)
		jogo.entrar(sala,entrada,0)
		await physics_frame
		var autor := Author.new()
		var dados := autor.room(jogo.sala)
		assert(autor.errors.is_empty(),str(autor.errors))
		var rota: Dictionary = dados.patrol["0"]
		var bicho = jogo.inimigos[0]
		var inicio: Vector3 = bicho.position
		var cursor := {"fase":0.0}
		bicho.f.raio = 0.5
		for i in 480:
			bicho.perseguir(jogo,1.0/60)
			jogo.acoes.ronda(cursor,rota,1.0/60)
			var alvo := Vector3(cursor.rx,0,-cursor.ry)
			erro = maxf(erro,bicho.position.distance_to(alvo))
			if i == 239:
				assert(inicio.distance_to(bicho.position)>2.5)
		assert(erro < 0.005 and inicio.distance_to(bicho.position)<0.001,str(erro))
		var fase: float = bicho.ronda.current_animation_position
		jogo.caderno.visible = true
		jogo._physics_process(0.1)
		jogo.caderno.visible = false
		assert(bicho.ronda.current_animation_position == fase)
		if sala == "arquivo":
			bicho.f.raio = 10.0
		else:
			bicho.f.wake = true
		for i in 28:
			bicho.perseguir(jogo,1.0/60)
		assert(bicho.estado == "anda" and bicho.ronda.current_animation_position == fase)
		var id: String = bicho.id
		bicho.ferir(bicho.vida)
		var fim: Vector3 = bicho.position
		bicho.perseguir(jogo,0.1)
		assert(bicho.position == fim)
		jogo.mortos[id] = [fim.x,fim.z,bicho.rotation.y]
		jogo.entrar(sala,entrada,0)
		assert(jogo.inimigos[0].vida == 0 and not jogo.inimigos[0].ronda)
		var caminho: Path3D = jogo.sala.get_node("Encontros/Guarda1/Ronda")
		autor.patrol(jogo.sala,caminho,[[2.3,1.5,5.9,4.9]],inicio)
		assert(autor.errors.size()==1 and "obstruido" in autor.errors[0])
	print("OK: duas rondas, 960 poses, erro maximo ",erro*1000," mm, pausa, visao, tiro e morte persistente")
	quit()
