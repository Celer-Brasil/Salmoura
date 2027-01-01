extends SceneTree
## Conversão offline. Os tempos e os contatos são os do jogo.
const Transfer = preload("res://addons/c3d_fixed/retarget.gd")
const PERFIL := "res://ferramentas/dalva_ual2.json"
# Origem, frequência, intervalos, ciclo, contatos em segundos (direita e esquerda).
const CLIPES := {
	"anda":["Walk_Fwd_Loop",15,15,true,0.9,0.4],
	"corre":["Sprint_Shield_Loop",60,40,true,0.6,4.0/15],
	"esquiva":["Shield_Dash",60,18,false],
	"mira":["Bow_Aim_Neutral",15,36,true],
	"atira":["Bow_Shoot",30,15,false],
	"avanca":["Walk_Fwd_Loop",15,14,true,13.0/15,0.4],
	"cobertura":["Walk_Bwd_Loop",15,14,true,0.8,5.0/15],
	"ladoD":["Walk_R_Loop",15,13,true,0.4,5.0/6],
	"ladoE":["Walk_L_Loop",15,13,true,5.0/6,0.4],
	"recua":["Walk_Bwd_Loop",15,16,true,0.8,4.0/15],
}
const ESPELHO := Basis(Vector3.RIGHT,Vector3.UP,Vector3.FORWARD)
const APOIO := {"peE":0.4, "peD":0.9}
const INCLINACAO := {"ventre":5.0, "peito":10.0, "cabeca":12.0}


func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size()!=2 or not gerar(args[0],args[1]):
		push_error("Informe o ZIP/GLB da UAL2 e a pasta de destino ou o arquivo .tres da caminhada")
		quit(1)
		return
	quit()


func gerar(origem: String, destino: String) -> bool:
	var cena := Transfer.read_scene(origem)
	if not cena:
		return false
	root.add_child(cena)
	var fonte := Transfer.skeleton(cena)
	var players := cena.find_children("*","AnimationPlayer")
	if not fonte or players.size()!=1:
		return false
	var player: AnimationPlayer = players[0]
	var dalva := preload("res://atores/dalva.tscn").instantiate()
	root.add_child(dalva)
	var alvo := dalva.get_node("Esqueleto") as Skeleton3D
	var perfil := Transfer.profile(PERFIL)
	if perfil.is_empty():
		return false
	var mapa := Transfer.prepare(fonte,alvo,perfil)
	var solas := botas(alvo)
	if mapa.is_empty() or solas.values().has([]):
		return false
	var unica := destino.ends_with(".tres")
	var indices := {}
	for b in alvo.get_bone_count():
		indices[alvo.get_bone_name(b)] = b
	var neutra := {}
	if not unica:
		if not player.has_animation("Bow_Aim_Neutral"):
			return false
		player.play("Bow_Aim_Neutral")
		player.seek(0,true,true)
		neutra = Transfer.sample(fonte,mapa)
	for nome in CLIPES:
		if unica and nome!="anda":
			continue
		var spec: Array = CLIPES[nome]
		if not player.has_animation(spec[0]):
			push_error("Clipe ausente: "+str(spec[0]))
			return false
		var ciclo := Transfer.new_clip(alvo,spec[1],spec[2],spec[3])
		player.stop()
		fonte.reset_bone_poses()
		player.play(spec[0])
		for k in spec[2]+int(not spec[3]):
			var t: float = float(k)/spec[2]
			var fase := t
			if spec.size()>4:
				fase = fposmod(t-spec[4]/ciclo.length+0.5,1.0)
			elif nome=="esquiva":
				fase = 0.10+0.83*t
			elif nome=="atira":
				fase = t*0.63
			player.seek(fase*player.current_animation_length,true,true)
			var pose := Transfer.sample(fonte,mapa)
			if nome=="corre":
				equilibrar(pose,indices,player,fonte,mapa,fase)
			adaptar(pose,indices,nome,t,neutra)
			apoiar(alvo,pose,solas,nome=="corre",fase)
			Transfer.key(ciclo,alvo,pose,float(k)/spec[1])
		if spec.size()>4:
			ciclo.add_marker(&"peE",spec[5])
			ciclo.add_marker(&"peD",spec[4])
			ciclo.set_marker_color(&"peE",Color(1,0.67,0.27))
			ciclo.set_marker_color(&"peD",Color(0.2,0.84,0.8))
		var arquivo := destino if unica else destino.path_join("caminhada.tres" if nome=="anda" else "movimentos/"+nome+".tres")
		if DirAccess.make_dir_recursive_absolute(arquivo.get_base_dir())!=OK or ResourceSaver.save(ciclo,arquivo)!=OK:
			return false
		print("OK: ",spec[0]," → ",arquivo)
	return true


## Vértices das botas no referencial de cada tornozelo da malha rígida.
static func botas(rig: Skeleton3D) -> Dictionary:
	var vertices := {rig.find_bone("peD"):[],rig.find_bone("peE"):[]}
	var malha: Mesh = rig.get_node("Modelo").mesh
	var dados := malha.surface_get_arrays(0)
	for i in dados[Mesh.ARRAY_VERTEX].size():
		var b: int = dados[Mesh.ARRAY_BONES][4*i]
		if b in vertices:
			vertices[b].append(rig.get_bone_global_rest(b).affine_inverse()*dados[Mesh.ARRAY_VERTEX][i])
	return vertices


## A bota rígida não tem a articulação dos dedos do manequim. Apoiar a sola
## no meio do passo, sem remover o giro da ponta na saída e do calcanhar na chegada.
static func postura(nome: StringName, base: Basis, t: float) -> Basis:
	if nome in APOIO:
		var fase := fposmod(t-APOIO[nome],1.0)
		var peso := smoothstep(0.0,0.11,fase)*(1.0-smoothstep(0.30,0.49,fase))
		var plana := Basis(Vector3.UP,atan2(-base.x.z,base.x.x))
		return base.slerp(plana,peso)
	# O sinalizador usa -Y da mão como cano. Conter a oscilação quando ele está baixo.
	if nome=="maoD":
		return base.slerp(Basis.IDENTITY,0.32)
	if nome in INCLINACAO:
		return Basis(Vector3.BACK,deg_to_rad(INCLINACAO[nome]))*base
	return base


## Amortecer a assimetria da passada com escudo usando a perna oposta
## meio ciclo depois. As orientações ainda estão no espaço do esqueleto.
static func equilibrar(pose: Dictionary, b: Dictionary, player: AnimationPlayer,
		fonte: Skeleton3D, mapa: Dictionary, fase: float) -> void:
	var r: Array[Basis] = pose.rotation
	player.seek(fposmod(fase+0.5,1.0)*player.current_animation_length,true,true)
	var oposta := Transfer.sample(fonte,mapa)
	for par in [[b.coxaD,b.coxaE],[b.canelaD,b.canelaE],[b.peD,b.peE]]:
		for lado in 2:
			var i: int = par[lado]
			r[i] = r[i].slerp(ESPELHO*oposta.rotation[par[1-lado]]*ESPELHO,0.46)


static func apoiar(alvo: Skeleton3D, pose: Dictionary, solas: Dictionary, corrida: bool, fase: float) -> void:
	var globais: Array[Transform3D] = []
	var piso := INF
	for b in alvo.get_bone_count():
		var pai := alvo.get_bone_parent(b)
		var ponto := alvo.get_bone_rest(b).origin
		if pai>=0:
			ponto = globais[pai]*ponto
		else:
			ponto += pose.delta
		globais.append(Transform3D(pose.rotation[b],ponto))
		if b in solas:
			for vertice: Vector3 in solas[b]:
				piso = minf(piso,(globais[b]*vertice).y)
	# A corrida tem fase aérea.
	var voo := 0.0
	if corrida:
		var passo := fposmod(fase,0.5)
		voo = 0.095*smoothstep(0.20,0.34,passo)*(1.0-smoothstep(0.35,0.50,passo))
	if corrida:
		pose.delta.y += maxf(-0.028,0.006+voo-piso)
	else:
		pose.delta.y += 0.001-piso


static func braco(lado: float, angulo: float) -> Basis:
	return Basis(Vector3.RIGHT,-lado)*Basis(Vector3.BACK,angulo)


static func adaptar(pose: Dictionary, b: Dictionary, nome: String, t: float, neutra: Dictionary) -> void:
	var r: Array[Basis] = pose.rotation
	if nome=="anda":
		for osso in b:
			r[b[osso]] = postura(osso,r[b[osso]],t)
		return
	# A locomoção e a distância da esquiva vêm da simulação.
	pose.delta.x *= 0.16
	pose.delta.z *= 0.45
	if nome in ["corre","esquiva"]:
		var corrida := nome=="corre"
		var impulso := smoothstep(0.0,0.24,t)*(1.0-smoothstep(0.46,1.0,t))
		if corrida:
			for pe in [b.peD,b.peE]:
				var passo := fposmod(t-0.9 if pe==b.peD else t-0.4,1.0)
				var apoio := smoothstep(0.0,0.08,passo)*(1.0-smoothstep(0.13,0.27,passo))
				r[pe] = r[pe].slerp(Basis.IDENTITY,0.82*apoio)
		else:
			for osso in b:
				r[b[osso]] = Basis.IDENTITY.slerp(r[b[osso]],0.28+0.60*impulso)
		for osso in [b.ventre,b.peito,b.cabeca]:
			r[osso] = Basis.IDENTITY.slerp(r[osso],0.32 if osso==b.cabeca else 0.57)
		# Sem escudo. Contrabalançar as pernas e manter a arma fora do corpo.
		var giro := 0.55*(r[b.coxaD].y.x-r[b.coxaE].y.x) if corrida else -0.87*impulso
		for sinal in [1.0,-1.0]:
			var superior: int = b.bracoD if sinal>0 else b.bracoE
			var ante: int = b.anteD if sinal>0 else b.anteE
			var mao: int = b.maoD if sinal>0 else b.maoE
			var a: float = sinal*giro-0.21
			r[superior] = braco(sinal*0.22,a)
			r[ante] = braco(sinal*0.18,a+(1.27 if corrida else 0.8+0.34*impulso))
			r[mao] = braco(sinal*0.16,a+(0.93 if corrida else 0.95))
		return
	if nome=="recua":
		for osso in INCLINACAO:
			r[b[osso]] = postura(osso,r[b[osso]],t)
		r[b.maoD] = postura("maoD",r[b.maoD],t)
		return
	var fixa := nome in ["mira","atira"]
	var recuo := 0.0
	if nome=="atira":
		var volta := smoothstep(0.27,1.0,t)
		for i in r.size():
			r[i] = r[i].slerp(neutra.rotation[i],volta)
		pose.delta = pose.delta.lerp(neutra.delta*Vector3(0.16,1,0.45),volta)
		recuo = smoothstep(0.0,0.13,t)*exp(-6.5*maxf(0,t-0.13))*(1.0-volta)
	if fixa:
		# O braço que sustenta o arco é o esquerdo. Espelhar a base e o tronco.
		pose.delta.z *= -1
		for par in [[b.coxaD,b.coxaE],[b.canelaD,b.canelaE],[b.peD,b.peE]]:
			var atual := r[par[0]]
			r[par[0]] = ESPELHO*r[par[1]]*ESPELHO
			r[par[1]] = ESPELHO*atual*ESPELHO
		r[b.quadril] = ESPELHO*r[b.quadril]*ESPELHO
	for osso in [b.ventre,b.peito,b.cabeca]:
		var arco: Basis = r[osso] if fixa else neutra.rotation[osso]
		var tronco := Basis.IDENTITY.slerp(ESPELHO*arco*ESPELHO,0.32 if osso==b.ventre else 0.54)
		r[osso] = Basis(Vector3.BACK,0.055*recuo)*tronco
	# A mão livre abaixa. O cano do sinalizador acompanha -Y da mão direita.
	var suporte: Basis = r[b.bracoE] if fixa else neutra.rotation[b.bracoE]
	var elevacao := clampf(atan2(-suporte.y.x,suporte.y.y)-PI/2,-0.15,0.15)
	r[b.bracoE] = braco(-0.29,-0.32-0.06*recuo)
	r[b.anteE] = braco(-0.19,0.35)
	r[b.maoE] = braco(-0.19,0.22)
	r[b.bracoD] = braco(-0.16,1.37+0.12*recuo+0.6*elevacao)
	r[b.anteD] = braco(0,1.63+0.34*recuo)
	r[b.maoD] = braco(0,PI/2+0.37*recuo)
