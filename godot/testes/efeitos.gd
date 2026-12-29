extends SceneTree

const Luz = preload("res://addons/c3d_fixed/lighting.gd")


func _initialize() -> void:
	testar.call_deferred()


func testar_quique() -> void:
	var corpo := preload("res://efeitos/estojo.tscn").instantiate()
	var erros := PackedStringArray()
	var poses: Array = corpo.samples(erros)
	var raio: float = corpo.get_node("Contato").shape.radius
	var piso := -1
	assert(poses.size() == 85 and erros.is_empty())
	for i in poses.size():
		assert(poses[i].origin.y >= raio-0.00001)
		if piso < 0 and i > 1 and poses[i-1].origin.y < raio+0.03 and poses[i].origin.y > poses[i-1].origin.y:
			piso = i
	assert(piso > 20 and poses[piso+6].origin.y > raio+0.06)
	corpo.mass *= 2
	assert(corpo.samples(erros)[5].origin.y < poses[5].origin.y)
	corpo.get_node("Contato").position.x += 0.2
	assert(corpo.samples(erros).is_empty() and erros.size() == 1)
	corpo.free()
	print("OK: impulso, massa, contato, rebote e rejeicao de esfera deslocada")


func testar() -> void:
	testar_quique()
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	var sons := []
	jogo.efeitos.tocou.connect(func(id: String): sons.append(id))
	var s = jogo.sinalizador
	var mira := s.get_node("Mira") as SpotLight3D
	var flash := s.get_node("Disparo") as OmniLight3D
	var erros := PackedStringArray()
	assert(not mira.visible and not flash.visible and not s.mao.visible)
	var resposta = s.resposta.duplicate(true)
	resposta.agua.frequency = 0.01
	resposta.escala_final = 0.01
	resposta.duracao_clarao = 0
	resposta.dados(erros)
	var invalida := OmniLight3D.new()
	invalida.light_negative = true
	Luz.describe(invalida,Transform3D.IDENTITY,erros)
	Luz.attachment(invalida,erros)
	invalida.scale = Vector3(1,1,2)
	Luz.attachment(invalida,erros)
	invalida.free()
	assert(erros.size()==5)
	jogo.entrar("corredor",Vector3(5.05,0,-1.3),0)
	jogo.mochila.append("sinalizador")
	jogo.municao = 8
	await physics_frame
	jogo.comando(KEY_Q)
	for i in 10:
		await physics_frame
	assert(mira.visible and s.mao.visible)
	var alvo = jogo.mais_perto()
	var direcao: Vector3 = (alvo.position-jogo.dalva.position).normalized()
	assert((-mira.global_basis.z).dot(direcao)>0.9)
	var modelo = alvo.anim.get_node("../Esqueleto/Modelo")
	var original = modelo.material_override
	jogo.sombras()
	var base: Vector3 = jogo.dalva.get_node("Sombra").global_position
	jogo.comando(KEY_E)
	jogo.sombras()
	assert(base.distance_to(jogo.dalva.get_node("Sombra").global_position) > 0.01)
	assert(alvo.get_node("Sombra").visible and s.estojos.size() == 1)
	assert(sons.slice(-2)==["disparo","impacto"])
	assert(s.clarao.is_visible_in_tree() and flash.visible)
	assert(modelo.material_override != original and modelo.material_override.emission == s.resposta.impacto)
	var origem: Vector3 = s.clarao.position
	var pico := flash.light_energy
	var mudou := false
	for i in 3:
		await physics_frame
		assert(s.clarao.global_position.distance_to(s.mao.to_global(origem)) < 0.001)
		mudou = mudou or (flash.light_energy>0 and flash.light_energy<pico)
	assert(mudou)
	for i in 12:
		await physics_frame
	assert(not s.clarao.visible and not flash.visible and mira.visible)
	assert(modelo.material_override.emission == Color.BLACK)
	s.disparar()
	jogo.entrar("bombas",Vector3(3.6,0,-3.5),0)
	assert(not flash.visible and not mira.visible and not s.clarao.visible and s.estojos.is_empty())
	var reflexo := s.get_node("Reflexo") as OmniLight3D
	assert(reflexo.visible)
	var pico_agua := reflexo.light_energy
	s.atualizar_luz(s.resposta.periodo_agua*0.5)
	assert(reflexo.light_energy<pico_agua)
	var preparadas: Array = jogo.efeitos.reserva.duplicate()
	assert(preparadas.size() == 2 and jogo.efeitos.ondas.is_empty())
	for i in 3:
		jogo.efeitos.passo(jogo.dalva,jogo.sala,[0.1,0.2],true)
	assert(sons.back()=="agua")
	assert(jogo.efeitos.ondas.size()==2)
	var onda: Node3D = jogo.efeitos.ondas.back()
	assert(onda == preparadas.back() and jogo.efeitos.reserva.is_empty())
	var mat = onda.get_node("Esqueleto/Modelo").material_override
	assert(is_equal_approx(onda.scale.x,s.resposta.escala_inicial))
	assert(mat.get_shader_parameter("impulse") == s.resposta.agua.impulse)
	for i in 9:
		await physics_frame
	assert(onda.scale.x > s.resposta.escala_inicial and mat.get_shader_parameter("progress") > 0)
	for i in 90:
		await physics_frame
	assert(jogo.efeitos.reserva.size() == 2 and jogo.efeitos.ondas.is_empty())
	assert(not onda.visible)
	jogo.efeitos.passo(jogo.dalva,jogo.sala,[0.1,0.2],true)
	assert(jogo.efeitos.ondas.back() in preparadas)
	jogo.resolver("tanques")
	await process_frame
	assert(not reflexo.visible)
	assert(jogo.efeitos.ondas.is_empty() and jogo.efeitos.reserva.is_empty() and not is_instance_valid(onda))
	jogo.feitos.luz = true
	jogo.entrar("lanterna",Vector3(4.7,0,-4.15),0)
	assert(jogo.sala.get_node("Farol").visible and not s.get_node("Retorno").visible)
	jogo.entrar("vigia",Vector3(3,0,-2),180)
	var retorno := s.get_node("Retorno") as OmniLight3D
	var local := retorno.global_position
	jogo.dalva.position.x += 1
	assert(retorno.visible and retorno.global_position==local)
	var maximo := retorno.light_energy
	s.atualizar_luz(s.resposta.periodo_farol*0.5)
	assert(is_equal_approx(retorno.light_energy,maximo*s.resposta.piso_farol))
	print("OK: mira, recuo, impacto isolado, limpeza, agua, farol, retorno e 5 rejeicoes")
	quit()
