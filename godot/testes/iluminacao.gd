extends SceneTree
## A referencia de posicao e direcao e o Transform3D do Godot, independente do ES5.
const Luz = preload("res://addons/c3d_fixed/lighting.gd")


func _initialize() -> void:
	var output := FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.WRITE)
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	var fonte = jogo.get_node("Janela/Mundo/Dalva/Sinalizador")
	var r = fonte.resposta
	var mira := fonte.get_node("Mira") as SpotLight3D
	var disparo := fonte.get_node("Disparo") as OmniLight3D
	var arma = preload("res://objetos/sinalizador.tscn").instantiate()
	var boca := arma.get_node("Clarao") as Node3D
	var count := 0
	for angulo in range(-180,180,5):
		var t := Transform3D(Basis(Vector3.UP,deg_to_rad(angulo)),Vector3(3.7,0,-5.1))
		var cone := t * mira.transform
		var eixos := [Luz.xyz(boca.basis.x),Luz.xyz(boca.basis.y)]
		var tempos := [r.duracao_clarao-1,r.duracao_clarao,r.duracao_clarao+1,r.duracao_onda-1,r.duracao_onda]
		for i in 61:
			tempos.append(roundi(r.duracao_onda*i/60.0))
		for ms in tempos:
			var referencia := [angulo,ms,Luz.xyz(cone.origin),Luz.xyz(-cone.basis.z),
				Luz.xyz(t * disparo.position),disparo.light_energy*r.pulso(ms),
				Luz.xyz(t * Vector3(0.2,0.0,-0.1)),r.escala(ms) if ms < r.duracao_onda else r.escala_repouso,
				Luz.xyz(boca.position),eixos,Luz.xyz(t * fonte.get_node("Retorno").position),
				mira.light_color.to_rgba32() >> 8,mira.spot_angle,r.agua.impulse,r.nivel,fonte.get_node("Retorno").light_energy*r.pulsar(ms,false),
				fonte.get_node("Reflexo").light_energy*r.pulsar(ms,true)]
			output.store_line(JSON.stringify(referencia,"",false,true))
			count += 1
	output.close()
	arma.free()
	jogo.free()
	print("OK: ",count," posicoes, emissores, orientacao do cano e curvas de efeitos")
	quit()
