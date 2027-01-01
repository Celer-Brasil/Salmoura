extends SceneTree
## Referência para a animação quantizada em models.bin, inclusive entre poses.
func _initialize() -> void:
	amostrar.call_deferred()


func amostrar() -> void:
	var arquivo := FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.WRITE)
	var dalva := preload("res://atores/dalva.tscn").instantiate()
	root.add_child(dalva)
	var rig := dalva.get_node("Esqueleto") as Skeleton3D
	var anim := dalva.get_node("AnimationPlayer") as AnimationPlayer
	for nome in ["anda","corre","esquiva","avanca","ladoD","ladoE","cobertura","recua","mira","atira"]:
		anim.play(nome)
		var passos := roundi(anim.current_animation_length*120)
		arquivo.store_line("%s %d" % [nome,passos])
		for i in passos+1:
			var ms := roundi(i*1000.0/120.0)
			anim.seek(minf(ms*0.001,anim.current_animation_length),true,true)
			for b in rig.get_bone_count():
				var pose := rig.get_bone_global_pose(b)
				# A origem e a ponta de uma haste de 20 cm testam posição e orientação.
				for ponto: Vector3 in [pose.origin,pose*(Vector3.DOWN*0.2)]:
					arquivo.store_line("%d %d %.7f %.7f %.7f" % [ms,b,ponto.x,-ponto.z,ponto.y])
	arquivo.close()
	dalva.free()
	quit()
