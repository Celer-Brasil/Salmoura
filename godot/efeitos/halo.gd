extends MeshInstance3D
## Mesmo raio em pixels do halo RGB565. A névoa respeita o z-buffer da sala.
var luz: ShaderMaterial


static func acender(alvo: Node3D, cor: int, raio: int, altura: float) -> MeshInstance3D:
	var halo := new()
	halo.mesh = QuadMesh.new()
	halo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	halo.extra_cull_margin = 1.5
	halo.luz = ShaderMaterial.new()
	halo.luz.shader = preload("res://efeitos/halo.gdshader")
	halo.material_override = halo.luz
	alvo.add_child(halo)
	halo.position.y = altura
	halo.atualizar(cor,raio)
	return halo


func atualizar(cor: int, raio: int) -> void:
	luz.set_shader_parameter("raio",float(raio))
	luz.set_shader_parameter("tinta",Vector3(cor>>16,(cor>>8)&255,cor&255)/255.0)
