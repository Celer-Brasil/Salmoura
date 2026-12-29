extends SceneTree
## A assinatura inclui so o que muda o fundo. Usa copias em memoria.
const Author = preload("res://addons/c3d_fixed/author.gd")
const Scenery = preload("res://addons/c3d_fixed/scenery.gd")
const Finish = preload("res://addons/c3d_fixed/finish.gd")
const AreaLight = preload("res://addons/c3d_fixed/area_light.gd")


func _initialize() -> void:
	var author := Author.new()
	var root := preload("res://cenarios/bombas.tscn").instantiate()
	var sala := preload("res://salas/bombas.tscn").instantiate()
	var room := author.room(sala)
	room.geometry = Scenery.describe(author,root,["alagada"])
	var dry := Scenery.signature(room)
	var wet := Scenery.signature(room,"alagada")
	assert(dry!=wet)
	room.plates = {"bombas":dry,"alagada":wet}
	Scenery.check_plates(room,author.errors)
	assert(author.errors.is_empty(),str(author.errors))
	room.views[0].zone = []
	room.doors.clear()
	assert(Scenery.signature(room)==dry)
	var water = root.get_node("Salmoura")
	water.mesh = water.mesh.duplicate()
	water.mesh.size.y += 0.04
	room.geometry = Scenery.describe(author,root,["alagada"])
	assert(Scenery.signature(room)==dry and Scenery.signature(room,"alagada")!=wet)
	var group := Node3D.new()
	root.add_child(group)
	group.position = Vector3(1,2,3)
	var piece := MeshInstance3D.new()
	group.add_child(piece)
	piece.position = Vector3(0.5,0,-1)
	var box := BoxMesh.new()
	piece.mesh = box
	var finish := Finish.new()
	finish.acabamento = "tabua"
	box.material = finish
	room.geometry = Scenery.describe(author,root,["alagada"])
	var desc: Dictionary = room.geometry.back()
	assert(desc.matrix[0][3]==1.5 and desc.matrix[2][3]==2 and desc.material.kind=="tabua")
	var before := Scenery.signature(room)
	assert(before!=dry)
	finish.albedo_color = Color.RED
	room.geometry = Scenery.describe(author,root,["alagada"])
	assert(Scenery.signature(room)!=before)
	group.hide()
	room.geometry = Scenery.describe(author,root,["alagada"])
	assert(Scenery.signature(room)==dry)
	group.show()
	piece.mesh = PlaneMesh.new()
	var panel := AreaLight.new()
	group.add_child(panel)
	room.geometry = Scenery.describe(author,root,["alagada"])
	assert(room.geometry[-2].type=="mesh" and room.geometry[-1].type=="panel")
	assert(author.errors.is_empty(),str(author.errors))
	panel.tamanho.x = 0
	water.variante = "ausente"
	piece.material_override = ShaderMaterial.new()
	Scenery.describe(author,root,["alagada"])
	assert(author.errors.size()==3,str(author.errors))
	sala.free()
	root.free()
	print("OK: geometria Godot, materiais, grupos, luz de area, variante, assinaturas e tres recusas")
	quit()
