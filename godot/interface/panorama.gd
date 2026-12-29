@tool
extends Control
## Abertura isolada. A maquete permanece editavel em 3D e o sol pode ser arrastado em 2D.
const Postal = preload("res://addons/c3d_fixed/postcard.gd")
const AMOSTRAS := 64
@export_group("Entardecer")
@export_range(265,335,1,"suffix:px") var horizonte := 309
@export var ceu := Color("112639")
@export var poente := Color("ec865a")
@export var mar := Color("376a76")
@export var fundo := Color("051823")
@export_group("Farol")
@export_range(0.25,3,0.05,"suffix:x") var velocidade := 1.0
@export_group("Ensaio no editor")
@export var animar := true
@export_range(0.0,1.0,0.001) var instante := 0.0
@export_tool_button("Criar onda", "Play") var ensaiar = _onda

var alvo := -1
var vigilia := false
var idade := 99.0
var tempo := 0.0
var costa_ms := 0.0
var foco := Vector2(-1,-1)
var periodo := 0.0
var direcoes := PackedFloat32Array()
var lente := Vector2.ZERO
var _anterior := []


func _onda() -> void:
	tocar(Vector2(640,502))


func tocar(pos: Vector2) -> void:
	if pos.y>horizonte:
		foco = pos/size
		idade = 0


func _input(event: InputEvent) -> void:
	if Engine.is_editor_hint() or get_parent()!=get_tree().root:
		return
	if (event is InputEventScreenTouch or event is InputEventMouseButton) and event.pressed:
		tocar(event.position)


func _ready() -> void:
	var erros := PackedStringArray()
	_preparar(erros)
	if not Engine.is_editor_hint() and not erros:
		$Ilheu/Cena/Farol/AnimationPlayer.play("facho",-1,velocidade)
	_process(0)


func _preparar(erros: PackedStringArray) -> Postal:
	var cartao := Postal.new()
	var olho := get_node_or_null("Ilheu/Cena/Camera") as Camera3D
	if not cartao.setup(get_node_or_null("Ilheu"),get_node_or_null("Ilheu/Cena"),olho,erros):
		return null
	var ator := get_node_or_null("Ilheu/Cena/Farol") as Node3D
	var rig := get_node_or_null("Ilheu/Cena/Farol/Esqueleto") as Skeleton3D
	var player := get_node_or_null("Ilheu/Cena/Farol/AnimationPlayer") as AnimationPlayer
	if not ator or not rig or not player or not player.has_animation("facho") or rig.find_bone("lente")<0:
		erros.append("Panorama: falta Farol, osso lente ou animacao facho")
		return null
	var anim := player.get_animation("facho")
	var trilha := anim.find_track("Esqueleto:lente",Animation.TYPE_ROTATION_3D)
	if trilha<0 or not anim.track_is_enabled(trilha) or anim.track_get_key_count(trilha)<2 or anim.loop_mode!=Animation.LOOP_LINEAR:
		erros.append("Panorama: use uma trilha em repeticao para a rotacao da lente")
		return null
	var modelo := ator.transform*rig.transform
	var origem := modelo*rig.get_bone_global_rest(rig.find_bone("lente")).origin
	var p := cartao.project(origem)
	lente = Vector2(p.x,p.y)
	if not cartao.area.has_point(lente) or not Rect2(Vector2.ZERO,size).has_point(lente) or lente.y>=410 or p.z<=olho.near or p.z>=olho.far:
		erros.append("Panorama: enquadre a lente do farol acima dos barcos (y < 410)")
	periodo = anim.length/velocidade
	direcoes.clear()
	for i in AMOSTRAS:
		var pose := anim.rotation_track_interpolate(trilha,anim.length*i/AMOSTRAS)
		var eixo := (modelo.basis * (pose*Vector3.RIGHT)).normalized()
		direcoes.append(eixo.dot(olho.basis.x.normalized()))
	return cartao


func _get_configuration_warnings() -> PackedStringArray:
	var erros := PackedStringArray()
	if size!=Vector2(1024,600) or position!=Vector2.ZERO or rotation or scale!=Vector2.ONE:
		erros.append("Panorama: preserve a area de 1024 x 600 na origem")
	var sol := get_node_or_null("Sol") as Marker2D
	if not sol or sol.position.x<64 or sol.position.x>960 or sol.position.y<60 or sol.position.y>horizonte:
		erros.append("Panorama: posicione o sol acima do horizonte e dentro do ceu")
	if horizonte<265 or horizonte>335 or velocidade<0.25 or velocidade>3:
		erros.append("Panorama: confira os limites de horizonte e velocidade")
	if not get_node_or_null("Ilheu/Cena/Ambiente") or not get_node_or_null("Horizonte"):
		erros.append("Panorama: falta o ambiente ou o fundo")
	if not erros:
		_preparar(erros)
	return erros


func exportar(erros: PackedStringArray) -> Dictionary:
	var avisos := _get_configuration_warnings()
	if avisos:
		erros.append_array(avisos)
		return {}
	var cartao := _preparar(erros)
	var cena := cartao.capture(get_node_or_null("Ilheu/Cena/Luz"),$Ilheu/Cena/Ambiente.environment,erros)
	var paleta := []
	for c: Color in [ceu,poente,mar,fundo]:
		paleta.append((c.r8>>3)<<11 | (c.g8>>2)<<5 | (c.b8>>3))
	return {"scene":cena,"lens":[roundi(lente.x),roundi(lente.y)],"sun":[roundi($Sol.position.x),roundi($Sol.position.y)],
		"horizon":horizonte,"palette":paleta,"period":maxi(1,roundi(periodo*1000)),"sweep":Array(direcoes)}


func _process(delta: float) -> void:
	if not is_visible_in_tree() or not is_node_ready():
		return
	var editor := Engine.is_editor_hint()
	if editor:
		if not has_node("Ilheu/Cena/Camera") or not has_node("Ilheu/Cena/Farol") or not has_node("Sol"):
			return
		var atual := [$Ilheu.position,$Ilheu.size,$Ilheu/Cena/Camera.transform,$Ilheu/Cena/Camera.fov,
			$Ilheu/Cena/Farol.transform,$Sol.position,horizonte,velocidade]
		if atual!=_anterior:
			_anterior = atual
			update_configuration_warnings()
			_preparar(PackedStringArray())
	if not direcoes or not has_node("Horizonte") or not has_node("Sol"):
		return
	idade += delta
	tempo = fposmod(tempo+delta,periodo)
	costa_ms = fposmod(costa_ms+delta*1000.0,65536.0)
	var ms := instante*periodo*1000.0 if editor and not animar else costa_ms
	if has_node("Costa"):
		$Costa.atualizar(ms,horizonte,not vigilia)
	var fase := (instante if editor and not animar else tempo/periodo)*AMOSTRAS
	var i := floori(fase)%AMOSTRAS
	var giro := lerpf(direcoes[i],direcoes[(i+1)%AMOSTRAS],fposmod(fase,1.0))
	# Atualizar somente o RID evita gravar o instante da previa no .tscn.
	var rid: RID = $Horizonte.material.get_rid()
	RenderingServer.material_set_param(rid,"lente",lente/size)
	RenderingServer.material_set_param(rid,"sol",$Sol.position/size)
	RenderingServer.material_set_param(rid,"horizonte",horizonte/size.y)
	RenderingServer.material_set_param(rid,"giro",giro)
	RenderingServer.material_set_param(rid,"turno",vigilia)
	RenderingServer.material_set_param(rid,"segundos",ms*0.001)
	RenderingServer.material_set_param(rid,"alvo",alvo/size.x)
	RenderingServer.material_set_param(rid,"idade",idade)
	RenderingServer.material_set_param(rid,"toque",foco)
	RenderingServer.material_set_param(rid,"ceu",ceu)
	RenderingServer.material_set_param(rid,"poente",poente)
	RenderingServer.material_set_param(rid,"mar",mar)
	RenderingServer.material_set_param(rid,"fundo",fundo)
