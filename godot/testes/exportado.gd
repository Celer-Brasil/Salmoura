extends SceneTree
## Executar como script externo, com o pacote Linux montado em res://.

func _initialize() -> void:
	verificar.call_deferred()


func verificar() -> void:
	assert(FileAccess.file_exists("res://project.binary"))
	assert(not FileAccess.file_exists("res://project.godot"))
	assert(not ResourceLoader.exists("res://testes/caminhada.gd"))
	assert(not ResourceLoader.exists("res://addons/c3d_fixed/plugin.gd"))
	assert(not ResourceLoader.exists("res://addons/salmoura/salas.gd"))
	assert(not ResourceLoader.exists("res://ferramentas/exportar.gd"))
	var tabela: Dictionary = preload("res://jogo/torre.tres").dados()
	var inventario := {}
	for id in tabela.rooms:
		var sala = load("res://salas/%s.tscn" % id).instantiate()
		root.add_child(sala)
		for camera in sala.get_node("Cameras").get_children():
			for variante in (["","alagada"] if id == "bombas" else [""]):
				camera.activate(sala._plate,variante)
				var pasta: String = variante if variante else id
				var path := "fundos/" + pasta + "/" + str(camera.depth).get_file()
				var cor: Texture2D = sala._plate.material_override.get_shader_parameter("plate")
				assert(cor and cor.get_size() == Vector2(704,528))
				assert(camera.zbuffer and camera.zbuffer.get_size() == Vector2i(704,528))
				assert(camera.zbuffer.get_format() == Image.FORMAT_RF)
				inventario[path] = FileAccess.get_sha256("res://"+path)
		sala.free()
	var arquivo := FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.WRITE)
	arquivo.store_string(JSON.stringify(inventario))
	arquivo.close()
	print("OK: ",inventario.size()," fundos com cor e profundidade no executavel")
	quit()
