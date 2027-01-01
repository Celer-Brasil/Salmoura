extends RefCounted
## Lanterna do capacete sobre o fundo assado. Mesma conta de core/lantern.inc na C3D,
## por pixel em vez da grade de 8x8. Os atores recebem um SpotLight3D equivalente.
const Resposta = preload("resposta.gd")
const Halo = preload("halo.gd")
const MAX_MOVEIS := 32
const MAX_CORPOS := 6
const PASSO := 16
var resposta: Resposta
var dalva: Node3D
var esqueleto: Skeleton3D
var osso := -1
var foco: SpotLight3D
var lente: MeshInstance3D
var fundo: ShaderMaterial
var moveis := PackedVector4Array()
var alturas := PackedFloat32Array()
var camera: Camera3D
var sala: Node3D
var energia := 0.625


func _init(atriz: Node3D, curvas: Resposta) -> void:
	dalva = atriz
	resposta = curvas
	esqueleto = atriz.get_node("Modelo/Esqueleto")
	osso = esqueleto.find_bone("cabeca")
	foco = SpotLight3D.new()
	foco.name = "Lanterna"
	foco.light_color = Color(1.0,0.94,0.81)
	foco.light_energy = 3.2*resposta.forca_lanterna
	foco.spot_range = resposta.alcance_lanterna
	foco.spot_angle = resposta.cone_externo
	foco.shadow_enabled = false
	atriz.add_child(foco)
	lente = Halo.acender(atriz,0x6b5636,8,1.62)
	lente.hide()


func entrar(nova: Node3D, material: ShaderMaterial, penumbra: float) -> void:
	sala = nova
	fundo = material
	camera = null
	moveis.clear()
	for forma in sala.get_node("Obstaculos").get_children():
		if forma.disabled or moveis.size() == MAX_MOVEIS:
			continue
		var p: Vector3 = sala.to_local(forma.global_position)
		var meio: Vector3 = forma.shape.size*0.5
		moveis.append(Vector4(p.x-meio.x,-p.z-meio.z,p.x+meio.x,-p.z+meio.z))
	fundo.set_shader_parameter("penumbra",penumbra)
	var cone := Vector2(tan(deg_to_rad(resposta.cone_interno)),tan(deg_to_rad(resposta.cone_externo)))
	fundo.set_shader_parameter("cone",cone)
	fundo.set_shader_parameter("queda",tan(deg_to_rad(resposta.inclinacao_lanterna)))
	fundo.set_shader_parameter("perda",1.0/(resposta.alcance_lanterna*resposta.alcance_lanterna))
	fundo.set_shader_parameter("forca",resposta.forca_lanterna)
	fundo.set_shader_parameter("proximo",Vector2(resposta.brilho_proximo,resposta.raio_proximo))


## Estima a altura pela profundidade, sem outra medida para o autor da sala preencher.
func medir() -> void:
	var z := camera.zbuffer as Image
	var w := z.get_width()
	var h := z.get_height()
	var faixas: Array[PackedInt32Array] = []
	for i in moveis.size():
		var vazia := PackedInt32Array()
		vazia.resize(16)
		faixas.append(vazia)
	var inversa := camera.global_transform
	var escala := 2.0*tan(deg_to_rad(camera.fov)*0.5)/h
	for y in range(0,h,PASSO/2):
		for x in range(0,w,PASSO/2):
			var d := z.get_pixel(x,y).r
			var p := inversa*Vector3((x+0.5-w*0.5)*escala*d,(h*0.5-y-0.5)*escala*d,-d)
			for i in moveis.size():
				var q := moveis[i]
				if p.x >= q.x-0.03 and p.x <= q.z+0.03 and -p.z >= q.y-0.03 and -p.z <= q.w+0.03:
					faixas[i][clampi(int(p.y*5.0),0,15)] += 1
	alturas.clear()
	for i in moveis.size():
		var total := 0
		for n in faixas[i]:
			total += n
		var soma := 0
		var topo := 15
		while topo > 0:
			soma += faixas[i][topo]
			if soma >= maxi(2,total/8):
				break
			topo -= 1
		alturas.append(0.0 if total < 3 else (topo+1)*0.2-0.05)
	var caixas := moveis.duplicate()
	caixas.resize(MAX_MOVEIS)
	var topos := alturas.duplicate()
	topos.resize(MAX_MOVEIS)
	fundo.set_shader_parameter("moveis",caixas)
	fundo.set_shader_parameter("alturas",topos)
	fundo.set_shader_parameter("total_moveis",moveis.size())


func atualizar(vista: Camera3D, inimigos: Array, sinalizador: Node3D) -> void:
	if not fundo or not vista:
		return
	if vista != camera or not vista.zbuffer:
		camera = vista
		medir()
	var pose := esqueleto.global_transform*esqueleto.get_bone_global_pose(osso)
	var frente := Vector3(pose.basis.x.x,0,pose.basis.x.z).normalized()
	if frente.is_zero_approx():
		frente = dalva.global_basis.x
	var origem := pose.origin+frente*resposta.lente_lanterna.x+Vector3.UP*resposta.lente_lanterna.y
	fundo.set_shader_parameter("origem",origem)
	fundo.set_shader_parameter("frente",frente)
	fundo.set_shader_parameter("energia",energia)
	var clarao := 0.0
	if sinalizador.idade >= 0.0:
		clarao = resposta.estrobo(sinalizador.idade)
	fundo.set_shader_parameter("clarao",clarao)
	var corpos := PackedVector4Array()
	for inimigo in inimigos:
		if inimigo.vida and corpos.size() < MAX_CORPOS:
			corpos.append(Vector4(inimigo.position.x,-inimigo.position.z,0.27,1.72))
	fundo.set_shader_parameter("total_corpos",corpos.size())
	corpos.resize(MAX_CORPOS)
	fundo.set_shader_parameter("corpos",corpos)
	var alvo := frente+Vector3.UP*tan(deg_to_rad(resposta.inclinacao_lanterna))
	foco.look_at_from_position(origem,origem+alvo)
	var raio := resposta.ofuscar(-dalva.global_basis.x.dot(-vista.global_basis.z))
	lente.visible = raio > 0
	if raio:
		lente.global_position = origem
		lente.atualizar(0x6b5636,raio)
