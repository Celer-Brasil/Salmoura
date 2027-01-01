extends SceneTree
## Gera as três peças rígidas da aparição e os gestos no AnimationPlayer.
## Rode com godot --headless -s ferramentas/outra.gd a partir do projeto.
var verts := PackedVector3Array()
var indices := PackedInt32Array()
var colors := PackedColorArray()
var weights := PackedFloat32Array()
var bones := PackedInt32Array()
var bone := 0
const PIVOS := [Vector3.ZERO,Vector3(0,1.44,0),Vector3(0,1.29,0.24),Vector3(0,1.29,-0.24)]
const NOMES := ["manto","elmo","garraD","garraE"]


func _initialize() -> void:
	espectro()
	gravar("outra",true)
	for perigo in [false,true]:
		marca(perigo)
		gravar("cerco" if perigo else "silencio",false)
	quit()


func ponto(pos: Vector3, cor: Color) -> int:
	verts.append(pos)
	colors.append(cor)
	bones.append_array([bone,0,0,0])
	weights.append_array([1.0,0.0,0.0,0.0])
	return verts.size()-1


func faixa(a: int, b: int, n: int) -> void:
	for i in n:
		var j := (i+1)%n
		indices.append_array([a+i,b+i,b+j,a+i,b+j,a+j])


## Perfis elípticos. A última coluna desloca o eixo para a frente.
func perfil(linhas: Array, n: int, lateral := 0.0) -> void:
	var anterior := -1
	for l in linhas:
		var inicio := verts.size()
		for i in n:
			var t := TAU*i/n
			var p := Vector3(l[4]+cos(t)*l[1],l[0],lateral+sin(t)*l[2])
			ponto(p,Color(l[3])*(0.83+0.17*cos(t+0.6)))
		if anterior>=0:
			faixa(anterior,inicio,n)
		anterior = inicio


func fio(p: Vector3, q: Vector3, r: float, fim: float, cor: String, n := 5) -> void:
	var eixo := (q-p).normalized()
	var u := eixo.cross(Vector3.RIGHT if absf(eixo.x)<0.8 else Vector3.UP).normalized()
	var v := eixo.cross(u)
	var a := verts.size()
	for pos in [p,q]:
		for i in n:
			var t := TAU*i/n
			ponto(pos+(u*cos(t)+v*sin(t))*(r if pos==p else fim),Color(cor)*(0.82+0.18*sin(t)))
	faixa(a,a+n,n)


func espectro() -> void:
	# Casaco encharcado, gola de cobre e farrapos de algas.
	perfil([[0.04,0.01,0.01,"071a24",-0.22],[0.42,0.12,0.16,"0d323c",-0.12],
		[0.91,0.14,0.19,"18353e",-0.05],[1.16,0.18,0.25,"102f3c",0],
		[1.29,0.19,0.33,"26535b",0],[1.37,0.15,0.21,"68928a",0],
		[1.4,0.13,0.18,"132d3b",0]],10)
	perfil([[1.33,0.21,0.29,"513b37",0],[1.38,0.24,0.3,"dfa95b",0],
		[1.41,0.23,0.29,"846947",0],[1.44,0.13,0.18,"0e2533",0]],10)
	for i in 13:
		var t := TAU*i/13
		var a := Vector3(0.15*cos(t),0.99,0.21*sin(t))
		var b := Vector3(-0.13+0.22*cos(t),0.45+0.11*sin(4*t),0.27*sin(t))
		var c := Vector3(-0.27+0.34*cos(t),0.02+0.21*(1.0+sin(3*t)),0.36*sin(t))
		fio(a,b,0.089,0.052,"175059" if i%3==0 else "132a36",3)
		fio(b,c,0.052,0.002,"568e86" if i%4==0 else "153641",3)
	for i in 4:
		var h := 1.26-i*0.078
		for lado in [-1,1]:
			fio(Vector3(0.186-i*0.024,h,0.018*lado),Vector3(0.109-i*0.02,h-0.055,0.192*lado),0.019,0.006,"83b2a4",4)
	bone = 1
	perfil([[1.36,0.1,0.12,"09191e",0.045],[1.47,0.207,0.215,"123343",0.04],
		[1.68,0.22,0.228,"35626c",0.035],[1.79,0.15,0.16,"639191",0.03],
		[1.84,0.001,0.001,"a6c4a8",0.05]],12)
	# Escotilha escura em vez de rosto, três fendas luminosas e rebites.
	var centro := Vector3(0.228,1.596,0)
	for aro in [[0.0,0.205,"7f6240"],[0.036,0.205,"ecc27c"],[0.057,0.178,"755546"],
			[0.059,0.161,"010910"],[0.064,0.001,"041320"]]:
		var ini := verts.size()
		for i in 16:
			var t := TAU*i/16
			ponto(centro+Vector3(aro[0],sin(t)*aro[1],cos(t)*aro[1]),Color(aro[2]))
		if aro[0]>0:
			faixa(ini-16,ini,16)
	for l in [-1,1]:
		fio(Vector3(0.297,1.61,0.024*l),Vector3(0.301,1.65,0.126*l),0.018,0.006,"aaffeb")
		fio(Vector3(0.29,1.60,0.076*l),Vector3(0.286,1.475,0.071*l),0.008,0.0,"4fedde",3)
		fio(Vector3(0,1.66,0.20*l),Vector3(-0.16,1.94,0.28*l),0.031,0.001,"bca378")
		fio(Vector3(-0.08,1.78,0.235*l),Vector3(-0.045,1.89,0.335*l),0.019,0.001,"aeceb7",4)
	for k in range(-2,3):
		fio(Vector3(0.298,1.54,0.027*k),Vector3(0.3,1.47+0.015*absf(k),0.023*k),0.008,0.002,"88dbca",3)
	for lado in [-1,1]:
		bone = 2 if lado==1 else 3
		var ombro: Vector3 = PIVOS[bone]
		var cotovelo := Vector3(-0.14,0.90,0.40*lado)
		var pulso := Vector3(0.14,0.48,0.45*lado)
		fio(ombro,cotovelo,0.145,0.088,"1e424b",7)
		fio(ombro.lerp(cotovelo,0.45),ombro.lerp(cotovelo,0.55),0.13,0.126,"d39e56",7)
		fio(cotovelo,pulso,0.09,0.049,"58918c",6)
		fio(pulso,Vector3(0.175,0.384,0.45*lado),0.068,0.07,"8fbab0",5)
		for k in range(-2,3):
			var raiz := Vector3(0.175+k*0.025,0.41,0.45*lado)
			var junta := raiz+Vector3(k*0.031,-0.137+0.015*absf(k),0.018*lado)
			fio(raiz,junta,0.02,0.013,"b3d4be",4)
			fio(junta,junta+Vector3(0.04,-0.093,-0.053*lado),0.014,0.001,"ebefd2",4)


func marca(perigo: bool) -> void:
	var cor := Color("ff6042" if perigo else "4bffdc")
	for i in 32:
		var a := TAU*i/32
		var b := a+TAU*0.028
		var base := verts.size()
		for v in [a,b]:
			for r in [0.93,1.0]:
				ponto(Vector3(cos(v)*r,0,sin(v)*r),cor)
		indices.append_array([base,base+1,base+2,base+1,base+3,base+2])
		if i%4==0:
			var raio := 0.77 if perigo else 0.88
			var j := ponto(Vector3(cos(a-0.11)*raio,0,sin(a-0.11)*raio),Color("ffc694" if perigo else "caffeb"))
			ponto(Vector3(cos(a+0.11)*raio,0,sin(a+0.11)*raio),cor)
			ponto(Vector3(cos(a),0,sin(a))*(1.15 if perigo else 0.58),cor)
			indices.append_array([j,j+1,j+2])


func gesto(rig: Skeleton3D, atacar: bool) -> Animation:
	var clip := Animation.new()
	clip.step = 1.0/20.0
	for b in 4:
		var trilha := clip.add_track(Animation.TYPE_ROTATION_3D)
		clip.track_set_path(trilha,NodePath("Esqueleto:"+rig.get_bone_name(b)))
		for i in 21:
			var t := i/20.0
			var erguer := smoothstep(0.0,0.67,t)
			var bote := smoothstep(0.8,1.0,t)
			var base := Basis(Vector3.BACK,-0.08-0.15*bote)
			if b==1:
				base = Basis(Vector3.RIGHT,(-0.48 if not atacar else 0.31)*erguer*(1-bote))*Basis(Vector3.BACK,0.33*erguer-0.55*bote)
			elif b>1:
				var lado := 1 if b==2 else -1
				var frente := (0.4 if atacar else (2.11 if b==2 else 0.12))*erguer
				var abrir := (1.64 if atacar else 0.08)*erguer
				base = Basis(Vector3.RIGHT,-lado*abrir*(1-bote))*Basis(Vector3.BACK,lerpf(frente,1.72,bote))
			clip.rotation_track_insert_key(trilha,t,base.get_rotation_quaternion())
	return clip


func gravar(id: String, figura: bool) -> void:
	var ator := Node3D.new()
	ator.name = id.capitalize()
	var rig := Skeleton3D.new()
	ator.add_child(rig)
	rig.name = "Esqueleto"
	rig.owner = ator
	for i in (4 if figura else 1):
		rig.add_bone(NOMES[i])
		if i>0:
			rig.set_bone_parent(i,0)
			rig.set_bone_rest(i,Transform3D(Basis.IDENTITY,PIVOS[i]))
	rig.reset_bone_poses()
	var modelo := MeshInstance3D.new()
	rig.add_child(modelo)
	modelo.owner = ator
	modelo.name = "Modelo"
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	var normals := PackedVector3Array()
	normals.resize(verts.size())
	normals.fill(Vector3.UP)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_INDEX] = indices
	arrays[Mesh.ARRAY_WEIGHTS] = weights
	arrays[Mesh.ARRAY_BONES] = bones
	var material := StandardMaterial3D.new()
	material.vertex_color_use_as_albedo = true
	material.vertex_color_is_srgb = true
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.cull_mode = BaseMaterial3D.CULL_DISABLED
	modelo.mesh = ArrayMesh.new()
	modelo.mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
	modelo.material_override = material
	modelo.skin = rig.create_skin_from_rest_transforms()
	modelo.skeleton = ^".."
	var faces := PackedInt32Array(range(indices.size()/3))
	modelo.set_meta("faces_emissivas",faces)
	modelo.set_meta("dupla_face",faces)
	var anim := AnimationPlayer.new()
	ator.add_child(anim)
	anim.owner = ator
	anim.name = "AnimationPlayer"
	var biblioteca := AnimationLibrary.new()
	anim.add_animation_library("",biblioteca)
	if figura:
		biblioteca.add_animation("ouvir",gesto(rig,false))
		biblioteca.add_animation("saltar",gesto(rig,true))
	var cena := PackedScene.new()
	assert(cena.pack(ator)==OK)
	assert(ResourceSaver.save(cena,"res://objetos/"+id+".tscn")==OK)
	print(id," ",verts.size()," vértices, ",faces.size()," faces")
	ator.free()
	verts.clear()
	indices.clear()
	colors.clear()
	bones.clear()
	weights.clear()
	bone = 0
