extends CharacterBody3D

const Acoes = preload("acoes.gd")
const Movimento = preload("res://addons/c3d_fixed/motion.gd")
@onready var anim: Movimento = $Modelo/AnimationTree
var regras: Acoes
var gesto := {}
var salto := {}
var relogio := 0.0
var raio := 0.0
var ocupado := 0.0
var vida := 100
var espera: float:
	get:
		return maxf(0.0,salto.pronta-relogio)/1000.0


func _ready() -> void:
	anim.play("parada")


func tocar(clip: String, duracao := 0.0) -> void:
	if anim.current_animation != clip or duracao > 0:
		anim.play(clip)
	ocupado = duracao


func chegar(pos: Vector3, angulo: float, eixo: Vector2) -> void:
	position = pos
	rotation.y = angulo
	ocupado = 0.0
	anim.play("parada")
	regras.chegar(gesto,eixo.x,eixo.y,angulo)
	if salto.is_empty():
		regras.preparar_esquiva(salto)


func orientar(eixo: Vector2, camera: Camera3D, dt: float) -> void:
	raio = regras.intensidade(eixo.x,eixo.y,0.0)
	var base := camera.global_basis.x
	var dir := eixo.normalized()
	regras.orientar(gesto,dir.x,dir.y,raio,base.x,-base.z,dt*1000.0)


func esquivar(ameaca: Node3D) -> bool:
	if ocupado > 0:
		return false
	var recuo := position - ameaca.position if ameaca else Vector3.ZERO
	var angulo := regras.rumo_esquiva(gesto.wx,gesto.wy,rotation.y,recuo.x,-recuo.z)
	if regras.esquivar(salto,relogio,angulo):
		rotation.y = angulo
		tocar("esquiva", regras.duracao_esquiva / 1000.0)
		return true
	return false


func mover(dt: float, mira: bool, alvo: Node3D) -> void:
	anim.advance(dt)
	relogio += dt * 1000.0
	ocupado = maxf(0, ocupado - dt)
	var d := regras.deslizar(salto,dt*1000.0)
	if d > 0:
		velocity = Vector3(salto.dx,0,-salto.dy) * d / dt
		move_and_slide()
		return
	if ocupado > 0 and anim.current_animation != "atira":
		return
	var vel := regras.velocidade(raio,gesto.correndo,mira,vida)
	var angulo := atan2(gesto.wy,gesto.wx)
	if vel > 0:
		rotation.y = regras.girar(rotation.y,angulo,regras.giro,dt)
		velocity = Vector3(gesto.wx,0,-gesto.wy)*vel
		move_and_slide()
	if mira and alvo:
		var dif := alvo.position - position
		rotation.y = atan2(-dif.z, dif.x)
	if ocupado <= 0:
		tocar(regras.postura(mira,vel > 0,gesto.correndo,angle_difference(rotation.y,angulo)))
