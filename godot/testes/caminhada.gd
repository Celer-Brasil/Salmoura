extends "percurso.gd"
## Usa apenas o direcional, a mira e os botoes para chegar aos mesmos pontos.
const PASSO := 0.1
var grade: AStarGrid2D
var atual: Node3D
var metros := 0.0
var quadros := 0


func piso(v: Vector3) -> Vector2:
	return Vector2(v.x, -v.z)


func construir() -> void:
	atual = jogo.sala
	grade = AStarGrid2D.new()
	grade.region = Rect2i(Vector2i.ZERO, Vector2i(atual.dimensions/PASSO))
	grade.cell_size = Vector2.ONE * PASSO
	grade.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	grade.update()
	for corpo in atual.get_node("Obstaculos").get_children():
		if corpo.disabled:
			continue
		var tam := piso(corpo.shape.size).abs()
		var r := Rect2(piso(corpo.position)-tam*0.5, tam).grow(0.305)
		var de := Vector2i((r.position/PASSO).ceil())
		var ate := Vector2i((r.end/PASSO).floor())
		grade.fill_solid_region(Rect2i(de, ate-de+Vector2i.ONE).intersection(grade.region))


func livre(p: Vector2) -> Vector2i:
	var centro := Vector2i((p/PASSO).round())
	var candidato := centro
	var menor := INF
	for x in range(centro.x-12,centro.x+13):
		for y in range(centro.y-12,centro.y+13):
			var q := Vector2i(x,y)
			if grade.is_in_boundsv(q) and not grade.is_point_solid(q):
				var d := p.distance_squared_to(Vector2(q)*PASSO)
				if d < menor:
					menor = d
					candidato = q
	assert(menor < 1.2)
	return candidato


func perto(p: Node3D) -> void:
	if not is_instance_valid(atual) or jogo.sala != atual:
		construir()
		jogo.toque = Vector2.ZERO
		await physics_frame
	var dalva = jogo.dalva
	var alvo := piso(p.position)
	var caminho := grade.get_point_path(livre(piso(dalva.position)),livre(alvo))
	assert(caminho.size() > 0, str(p.get_path()))
	for i in 900:
		var inicio := piso(dalva.position)
		var alvo_vivo: bool = jogo.tem_arma() and jogo.municao > 0 and jogo.mais_perto() != null
		if jogo.mira != alvo_vivo:
			jogo.comando(KEY_Q)
		if alvo_vivo:
			jogo.toque = Vector2.ZERO
			jogo.comando(KEY_E)
		elif jogo.proximo() == p:
			jogo.toque = Vector2.ZERO
			await physics_frame
			return
		else:
			while caminho.size() > 0 and inicio.distance_to(caminho[0]) < 0.09:
				caminho.remove_at(0)
			var dir := inicio.direction_to(caminho[0] if caminho.size() else alvo)
			var base := piso(jogo.sala.view.basis.x)
			jogo.toque = Vector2.from_angle(dir.angle_to(base))
		var anterior: Camera3D = jogo.sala.view
		await physics_frame
		quadros += 1
		metros += inicio.distance_to(piso(dalva.position))
		assert(dalva.vida > 0)
		if anterior != jogo.sala.view:
			jogo.toque = Vector2.ZERO
			await physics_frame
	assert(false, "%s em %s, alvo %s, caminho %d, munição %d" % [p.get_path(),piso(dalva.position),alvo,caminho.size(),jogo.municao])


func ir(nome: String) -> void:
	await super.ir(nome)
	for marca in jogo.sala.get_node("Pontos").get_children():
		if marca.item == "cartuchos" and not jogo.coletados.has(marca.indice):
			await usar(marca.name)


func usar(nome: String) -> void:
	await super.usar(nome)
	if nome == "bote":
		print("OK: %.1f m, %d passos de fisica, %d criaturas, vigor %d" % [metros,quadros,jogo.mortos.size(),jogo.dalva.vida])
