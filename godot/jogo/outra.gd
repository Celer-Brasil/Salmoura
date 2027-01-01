extends RefCounted
## O relógio da partida controla também os gestos, inclusive durante a pausa.
var estado := {"aviso":""}
var corpo: Node3D
var anel: Node3D
var halo: MeshInstance3D


func entrar(jogo) -> void:
	corpo = null
	anel = null
	estado = {}
	var p: Vector3 = jogo.dalva.position
	jogo.acoes.assombrar(estado,str(jogo.sala.name),p.x,-p.z,jogo.feitos,jogo.modo)
	if jogo.sala.name=="galpao" and jogo.coletados.has(6):
		estado.ativa = false


func avancar(jogo, dt: float) -> void:
	var s := estado
	if not s.ativa:
		return
	var p: Vector3 = jogo.dalva.position
	jogo.acoes.reflexo(s,dt*1000.0,p.x,-p.z,jogo.acoes.protegido(jogo.dalva.salto),jogo.dalva.vida,jogo.municao)
	jogo.dalva.vida += s.cura-s.dano
	jogo.municao += s.bonus
	if s.concluiu:
		jogo.feitos[s.marco] = true
	if s.som:
		jogo.efeitos.tocar(s.som)
	if not s.visivel:
		if corpo:
			corpo.queue_free()
			anel.queue_free()
			corpo = null
			anel = null
		return
	if not corpo:
		corpo = preload("res://objetos/outra.tscn").instantiate()
		anel = (preload("res://objetos/cerco.tscn") if s.fugir else preload("res://objetos/silencio.tscn")).instantiate()
		jogo.sala.add_child(corpo)
		jogo.sala.add_child(anel)
		halo = preload("res://efeitos/halo.gd").acender(corpo,s.halo,s.raio,1.47)
		var anim: AnimationPlayer = corpo.get_node("AnimationPlayer")
		anim.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
		anim.play("saltar" if s.fugir else "ouvir")
	corpo.position = Vector3(s.gx,s.altura,-s.gy)
	corpo.rotation.y = s.giro
	corpo.get_node("AnimationPlayer").seek(s.pose,true,true)
	halo.atualizar(s.halo,s.raio)
	anel.visible = s.etapa==2
	anel.position = Vector3(s.tx,0.045,-s.ty)
	anel.scale = Vector3.ONE*s.anel
	anel.rotation.y = s.angulo
