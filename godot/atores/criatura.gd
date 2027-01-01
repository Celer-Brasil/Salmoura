extends CharacterBody3D
## A cena mede visibilidade e aplica o deslocamento escolhido pelo recurso de acoes.

const Acoes = preload("res://jogo/acoes.gd")
const Movimento = preload("res://addons/c3d_fixed/motion.gd")
const MODELOS := {"crosta": preload("crosta.tscn"), "arraia": preload("arraia.tscn")}
var id: String
var anim: Movimento
var regras: Acoes
var ronda: AnimationPlayer
var guia: PathFollow3D
@onready var agente: NavigationAgent3D = $Agente
var destino := Vector3.INF
var f := {}
var arraia: bool:
	get:
		return f.ray
var vida: int:
	get:
		return f.life
var estado: String:
	get:
		return f.does


func iniciar(chave: String, especie: String, ordem: int, perfil: Acoes, raio: float) -> void:
	id = chave
	regras = perfil
	regras.nascer(f,especie == "arraia",ordem,raio)
	var visual := (MODELOS[especie] as PackedScene).instantiate()
	add_child(visual)
	anim = visual.get_node("AnimationTree")
	anim.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	anim.play("parada")


func patrulhar(rota: Path3D) -> void:
	ronda = rota.get_node("AnimationPlayer")
	guia = rota.get_node("Guia")
	ronda.play(ronda.autoplay)
	ronda.advance(0.0)


func seguir_ronda(dt: float) -> void:
	ronda.advance(dt)
	var passo := get_parent_node_3d().to_local(guia.global_position) - position
	if passo.length_squared() < 0.00000001:
		return
	rotation.y = regras.girar(rotation.y,atan2(-passo.z,passo.x),regras.giro_criatura,dt)
	if anim.current_animation != "anda":
		anim.play("anda")
	move_and_collide(passo.limit_length(3.0*dt))


func livre(ate: Vector3) -> bool:
	var h := Vector3.UP * 0.75
	var raio := PhysicsRayQueryParameters3D.create(global_position+h, ate+h, 1)
	return get_world_3d().direct_space_state.intersect_ray(raio).is_empty()


func sondar(_estado: Dictionary, dx: float, dy: float) -> bool:
	return livre(position + Vector3(dx,0,-dy))


func ferir(dano: int) -> void:
	regras.ferir(f,dano)
	$Alerta.hide()
	anim.play("dor" if vida else "cai")
	if not vida:
		collision_layer = 0
		collision_mask = 0


func perseguir(jogo, dt: float) -> void:
	# A linha do tempo acompanha apenas os quadros em que o combate avanca.
	anim.advance(dt)
	if vida == 0:
		return
	var dalva = jogo.dalva
	var d: Vector3 = dalva.position - position
	if jogo.modo != "treino" and not regras.perceber(f,d.length_squared(),jogo.corrida_audivel,jogo.mira,jogo.tensao):
		if ronda:
			seguir_ronda(dt)
		return
	var alvo := atan2(-d.z,d.x)
	var visivel := livre(dalva.position)
	if ronda and estado == "espera":
		if not f.wake and (d.length_squared() >= f.raio*f.raio or not visivel):
			seguir_ronda(dt)
			return
		if anim.current_animation == "anda":
			anim.play("parada")
	var anterior := estado
	var ms := 0.0
	if estado == "ataca":
		ms = roundi((anim.current_animation_position if anim.is_playing() else anim.get_animation("ataca").length)*1000.0)
	f.ofusca = jogo.ofuscada == self
	regras.perseguir(f,dt,d.length(),angle_difference(rotation.y,alvo),visivel,ms,not anim.is_playing())
	if anterior == "espera" and anterior != estado:
		jogo.efeitos.tocar("despertar")
	$Alerta.visible = f.alerta
	if estado == "ataca" and anterior != estado:
		anim.play("ataca")
	var passo_nav := Vector3.ZERO
	if f.andar:
		if jogo.modo != "treino" and agente.is_inside_tree() and NavigationServer3D.map_get_iteration_id(agente.get_navigation_map()) > 0:
			if destino.distance_squared_to(dalva.global_position) > 0.09:
				destino = dalva.global_position
				agente.target_position = destino
			var proximo := agente.get_next_path_position() - global_position
			proximo.y = 0
			if not agente.is_navigation_finished() and proximo.length_squared() > 0.000001:
				alvo = atan2(-proximo.z,proximo.x)
				passo_nav = proximo.limit_length(f.passo)
			elif not visivel:
				f.passo = 0.0
		elif not visivel:
			alvo = regras.contornar(f,alvo,sondar)
		rotation.y = regras.girar(rotation.y,alvo,regras.giro_criatura,dt)
		if anim.current_animation != "anda":
			anim.play("anda")
	if f.passo != 0:
		velocity = passo_nav/dt if not passo_nav.is_zero_approx() else transform.basis.x * (f.passo/dt)
		move_and_slide()
	if f.acertou:
		jogo.atingir(d.normalized())
