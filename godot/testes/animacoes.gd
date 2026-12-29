extends SceneTree
## A ancora exportada precisa coincidir com o osso real no quadro de contato.
const Timeline = preload("res://addons/c3d_fixed/timeline.gd")
const Animacoes = preload("res://jogo/animacoes.gd")


func _initialize() -> void:
	testar.call_deferred()


func testar_mira(anim: AnimationPlayer, rig: Skeleton3D) -> void:
	var direita := rig.find_bone("maoD")
	var esquerda := rig.find_bone("maoE")
	var ombro := rig.find_bone("bracoE")
	var amostras := 0
	var recuo := 0.0
	for nome in ["mira","atira","avanca","cobertura","ladoE","ladoD"]:
		anim.play(nome)
		var duracao := anim.current_animation_length
		for i in ceili(duracao*60)+1:
			anim.seek(minf(i/60.0,duracao),true,true)
			var arma := rig.get_bone_global_pose(direita)
			var livre := rig.get_bone_global_pose(esquerda).origin
			var cano := -arma.basis.y
			assert(livre.y < rig.get_bone_global_pose(ombro).origin.y - 0.36 and livre.z < -0.18,nome)
			assert(arma.origin.x > 0.45 and absf(cano.z) < 0.01,nome)
			if nome == "atira":
				assert(cano.x > 0.78)
				recuo = maxf(recuo,cano.y)
			else:
				assert(cano.x > 0.99,nome)
			amostras += 1
	assert(recuo > 0.25)
	print("OK: ",amostras," amostras de mira, mao livre baixa, alinhamento e recuo")


func testar_arvore() -> void:
	var ator := preload("res://atores/dalva.tscn").instantiate()
	root.add_child(ator)
	var tree = ator.get_node("AnimationTree")
	var erros := PackedStringArray()
	var edges: Dictionary = tree.transitions(erros)
	assert(erros.is_empty() and edges.anda.corre == 120 and edges.parada.anda == 125)
	tree.play("parada")
	tree.advance(0.2)
	tree.play("anda")
	tree.advance(0.05)
	assert(tree.player.get_current_node() == &"anda" and tree.player.get_fading_from_node() == &"parada")
	tree.advance(0.1)
	assert(tree.player.get_fading_from_node() == &"" and is_equal_approx(tree.current_animation_position,0.15))
	tree.play("atira")
	assert(tree.player.get_current_node() == &"atira" and tree.current_animation_position < 0.001)
	tree.tree_root = tree.tree_root.duplicate(true)
	tree.tree_root.get_transition(0).reset = false
	tree.transitions(erros)
	assert(erros.size() == 1)
	ator.free()
	print("OK: arvore da Dalva, mistura, corte direto e rejeicao de transicao sem reset")


func testar() -> void:
	testar_arvore()
	var erros := PackedStringArray()
	var linhas := {}
	var apoios := 0
	for id in ["dalva","crosta","arraia"]:
		var ator = load("res://atores/%s.tscn" % id).instantiate()
		root.add_child(ator)
		linhas[id] = Timeline.read(ator,erros)
		var anim: AnimationPlayer = ator.get_node("AnimationPlayer")
		var rig: Skeleton3D = ator.get_node("Esqueleto")
		for nome in linhas[id]:
			var clipe := anim.get_animation(nome)
			anim.play(nome)
			for pe in linhas[id][nome].anchors:
				anim.seek(clipe.get_marker_time(pe),true)
				var p := rig.get_bone_global_pose(rig.find_bone(pe)).origin
				var v: Array = linhas[id][nome].anchors[pe]
				assert(Vector2(p.x,-p.z).distance_to(Vector2(v[0],v[1])) < 0.001)
				apoios += 1
		if id == "dalva":
			testar_mira(anim,rig)
			var ciclo := anim.get_animation("anda").duplicate() as Animation
			ciclo.length = 1.02
			ciclo.add_marker("fora",1.2)
			assert(anim.get_animation_library("").add_animation("invalido",ciclo)==OK)
			var falhas := PackedStringArray()
			Timeline.read(ator,falhas)
			anim.get_animation_library("").remove_animation("invalido")
			assert(falhas.size()==2)
		ator.free()
	assert(apoios == 14 and erros.is_empty())
	Animacoes.configurar(linhas,erros)
	assert(erros.is_empty())
	linhas.arraia.ataca.times.fim = 100
	linhas.crosta.ataca.loop = true
	linhas.dalva.anda.anchors.erase("peD")
	linhas.dalva.corre.times.peD = linhas.dalva.corre.times.peE
	Animacoes.configurar(linhas,erros)
	assert(erros.size()==4)
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	jogo.entrar("oficina",Vector3(4.5,0,-3.4),0)
	var arraia = jogo.inimigos.front()
	for i in 95:
		await physics_frame
		if arraia.estado == "ataca":
			break
	assert(arraia.estado == "ataca" and jogo.painel.aviso == "Bote da Arraia! Esquive")
	for i in 6:
		await physics_frame
	var tempo: float = arraia.anim.current_animation_position
	assert(tempo > 0 and tempo < 0.55)
	jogo.mensagem = "Leitura"
	for i in 90:
		await physics_frame
	assert(arraia.anim.current_animation_position == tempo and jogo.painel.acao == "CONTINUAR")
	jogo.mensagem = ""
	jogo.comando(KEY_I)
	assert(jogo.caderno.visible)
	for i in 75:
		await physics_frame
	assert(arraia.anim.current_animation_position == tempo)
	jogo.comando(KEY_ESCAPE)
	await physics_frame
	assert(arraia.anim.current_animation_position > tempo and jogo.painel.aviso == "Bote da Arraia! Esquive")
	arraia.ferir(1)
	await physics_frame
	assert(not arraia.f.alerta and jogo.painel.aviso != "Bote da Arraia! Esquive")
	var passada := {"clipe":"corre","fase":599}
	var direita: Array = jogo.acoes.contato(passada,"corre",600,true)
	assert(direita == jogo.acoes.marcas.passos.corre.anchors.peD)
	jogo.dalva.rotation.y = PI/2
	jogo.efeitos.passo(jogo.dalva,jogo.sala,direita,true)
	var delta: Vector3 = jogo.efeitos.ondas.back().position - jogo.dalva.position
	assert(delta.distance_to(Vector3(-direita[1],0.068,-direita[0])) < 0.001)
	assert(jogo.acoes.contato(passada,"corre",600,true).is_empty())
	assert(jogo.acoes.contato(passada,"corre",10,true).is_empty())
	assert(jogo.acoes.contato(passada,"corre",267,false).is_empty())
	assert(jogo.acoes.contato(passada,"corre",280,true).is_empty())
	testar_objetos(jogo)
	print("OK: 14 apoios, 6 rejeicoes, onda no osso, alerta, pausa e interrupcao do ataque")
	quit()


func testar_objetos(jogo) -> void:
	jogo.set_physics_process(false)
	jogo.feitos = {"reles":true}
	jogo.mochila.append("volante")
	for id in ["maquinas","bombas"]:
		var local := Vector3(2.95,0,-6.75) if id=="maquinas" else Vector3(7.2,0,-5.12)
		jogo.entrar(id,local,90)
		var ponto = jogo.sala.get_node("Pontos/console" if id=="maquinas" else "Pontos/tanques")
		var obj = jogo.sala.get_node("Objetos").get_child(0)
		var anim: AnimationPlayer = obj.get_node("AnimationPlayer")
		var rig: Skeleton3D = obj.get_node("Esqueleto")
		var inicio := rig.get_bone_pose_rotation(0)
		assert(not anim.is_playing() and is_zero_approx(anim.current_animation_position))
		assert(jogo.indicios[ponto].scene_file_path == "res://objetos/brilho.tscn")
		assert(is_equal_approx(jogo.indicios[ponto].scale.x,jogo.progressao.escala_pista))
		jogo.campanha.premiar(str(obj.flag))
		assert(anim.is_playing() and ponto not in jogo.indicios)
		anim.advance(0.25)
		jogo.atualizar_pontos()
		assert(is_equal_approx(anim.current_animation_position,0.25))
		var meio := rig.get_bone_pose_rotation(0)
		anim.advance(anim.current_animation_length)
		var fim := rig.get_bone_pose_rotation(0)
		assert(not inicio.is_equal_approx(meio) and not meio.is_equal_approx(fim))
		jogo.entrar(id,local,90)
		var volta = jogo.sala.get_node("Objetos").get_child(0)
		assert(not volta.get_node("AnimationPlayer").is_playing())
		assert(fim.is_equal_approx(volta.get_node("Esqueleto").get_bone_pose_rotation(0)))
		var author := preload("res://addons/c3d_fixed/author.gd").new()
		volta.scale.y *= 1.5
		author.room(jogo.sala)
		assert(author.errors.size()==1 and "uniforme" in author.errors[0])
	print("OK: alavanca e volante, destaque, movimento, retorno e escala invalida")
