extends SceneTree
## A criatura desperta do outro lado da bancada. Verifica o desvio sem alterar saves.
const Author = preload("res://addons/c3d_fixed/author.gd")


func _initialize() -> void:
	testar.call_deferred()


func testar() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	jogo.set_physics_process(false)
	await physics_frame
	jogo.coletados[6] = true
	jogo.entrar("galpao",Vector3(3.3,0,-1.9),0)
	var guarda = jogo.inimigos.front()
	var agente: NavigationAgent3D = guarda.get_node("Agente")
	var mapa := agente.get_navigation_map()
	for i in 30:
		await physics_frame
		if NavigationServer3D.map_get_iteration_id(mapa)>0 and not NavigationServer3D.map_get_path(mapa,guarda.position,jogo.dalva.position,true).is_empty():
			break
	assert(not guarda.livre(jogo.dalva.position))
	var origem: Vector3 = guarda.position
	for i in 35:
		guarda.perseguir(jogo,1.0/60)
		await physics_frame
	assert(guarda.position == origem and guarda.estado == "espera")
	guarda.f.wake = true
	var curva := false
	for i in 750:
		guarda.perseguir(jogo,1.0/60)
		var p: Vector3 = guarda.position
		assert(not Rect2(2.03,2.43,4.44,1.94).has_point(Vector2(p.x,-p.z)),str(p))
		if p.x < 2.03 and -p.z > 2.7 and -p.z < 4.1:
			curva = true
		if guarda.estado == "ataca":
			break
		await physics_frame
	assert(curva and guarda.estado == "ataca",str(guarda.position,guarda.estado))
	assert(guarda.livre(jogo.dalva.position))
	var fim: Vector3 = guarda.position
	var malha: NavigationRegion3D = jogo.sala.get_node("Navegacao")
	malha.enabled = false
	var autor := Author.new()
	autor.room(jogo.sala)
	assert(not autor.errors.is_empty())
	print("OK: NavigationAgent3D contornou o bote no Galpao, de ",origem," ate ",fim,", sem atravessar, atacou ao recuperar visada")
	quit()
