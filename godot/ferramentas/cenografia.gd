extends SceneTree
## Monta uma cena de cenario a partir das pecas de cor unica geradas pelo Blender.
## godot --headless -s ferramentas/cenografia.gd -- pecas.json res://cenarios/objetos/nome.tscn


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() < 2:
		push_error("Use: pecas.json destino.tscn")
		quit(1)
		return
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	if not data is Dictionary or not data.get("pieces") is Array:
		push_error("Pecas invalidas: " + args[0])
		quit(1)
		return
	var destino := String(args[1])
	var raiz := Node3D.new()
	raiz.name = destino.get_file().get_basename()
	var acabamento := load("res://addons/c3d_fixed/finish.gd")
	for i in data.pieces.size():
		var peca: Dictionary = data.pieces[i]
		var ferramenta := SurfaceTool.new()
		ferramenta.begin(Mesh.PRIMITIVE_TRIANGLES)
		for v in peca.vertices:
			ferramenta.add_vertex(Vector3(v[0], v[1], v[2]))
		for indice in peca.indices:
			ferramenta.add_index(indice)
		# As normais servem a previa do editor; o bake do Blender recalcula.
		ferramenta.generate_normals()
		var malha := ferramenta.commit()
		var material := StandardMaterial3D.new()
		material.set_script(acabamento)
		var cor: Array = peca.color
		material.albedo_color = Color8(int(cor[0]), int(cor[1]), int(cor[2]))
		material.roughness = float(peca.rough)
		material.metallic = float(peca.metal)
		material.acabamento = String(peca.kind)
		material.escala = float(peca.scale)
		if float(peca.glow) > 0.0:
			var brilho: Array = peca.emission
			material.emission_enabled = true
			material.emission = Color8(int(brilho[0]), int(brilho[1]), int(brilho[2]))
			material.emission_energy_multiplier = float(peca.glow)
		malha.surface_set_material(0, material)
		var no := MeshInstance3D.new()
		no.name = "Peca%d" % i
		no.mesh = malha
		raiz.add_child(no)
		no.owner = raiz
	var pacote := PackedScene.new()
	var erro := pacote.pack(raiz)
	if erro == OK:
		erro = ResourceSaver.save(pacote, destino)
	if erro != OK:
		push_error("Falha ao salvar %s: %s" % [destino, error_string(erro)])
		quit(1)
		return
	print("OK: ", data.pieces.size(), " pecas, ", data.tris, " triangulos em ", destino)
	raiz.free()
	quit()
