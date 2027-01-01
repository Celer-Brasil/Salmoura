extends SceneTree
## Mede o jogo renderizado em tempo real. Nao usar --headless ou --fixed-fps.
const AMOSTRAS := 240
const META := 45
const CENAS := {
	"galpao": Vector3(3.3, 0, -1.9),
	"corredor": Vector3(5.05, 0, -1.3),
	"alojamento": Vector3(3, 0, -0.7),
	"maquinas": Vector3(4, 0, -0.75),
	"atrio": Vector3(8.55, 0, -3.3),
	"arquivo": Vector3(8.55, 0, -3.3),
	"cartas": Vector3(8.55, 0, -3.3),
	"oficina": Vector3(0.85, 0, -3.3),
	"bombas": Vector3(3.6, 0, -3.5),
	"radio": Vector3(4.7, 0, -0.9),
	"vigia": Vector3(4.7, 0, -0.9),
	"salina": Vector3(0.85, 0, -3.3),
	"doca": Vector3(0.85, 0, -3.3),
	"fundicao": Vector3(0.85, 0, -3.3),
	"estufa": Vector3(0.85, 0, -3.3),
	"aquario": Vector3(0.85, 0, -3.3),
	"cupula": Vector3(0.85, 0, -3.3),
	"telegrafo": Vector3(0.85, 0, -3.3),
	"sinos": Vector3(4.7, 0, -0.9),
	"velorio": Vector3(8.55, 0, -3.3),
	"cripta": Vector3(4.7, 0, -0.9),
	"sonar": Vector3(0.85, 0, -3.3),
	"lanterna": Vector3(4.7, 0, -4.15),
}


func _initialize() -> void:
	if DisplayServer.get_name() == "headless" or "--fixed-fps" in OS.get_cmdline_args():
		printerr("Use uma tela com relogio real para medir FPS")
		quit(2)
		return
	medir.call_deferred()


func medir() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	await physics_frame
	print(RenderingServer.get_video_adapter_name(), " ", root.size)
	var passou := true
	for id in CENAS:
		jogo.dalva.vida = 100
		jogo.entrar(id, CENAS[id], 180)
		# Aguardar a primeira carga e a compilacao dos shaders.
		for i in 30:
			await RenderingServer.frame_post_draw
		var tempos := PackedInt64Array()
		var inicio := Time.get_ticks_usec()
		var anterior := inicio
		for i in AMOSTRAS:
			jogo.toque = Vector2.LEFT if i % 120 < 60 else Vector2.RIGHT
			await RenderingServer.frame_post_draw
			var agora := Time.get_ticks_usec()
			tempos.append(agora - anterior)
			anterior = agora
		jogo.toque = Vector2.ZERO
		tempos.sort()
		var fps := 1000000.0 * AMOSTRAS / (anterior - inicio)
		var p95 := tempos[ceili(AMOSTRAS * 0.95) - 1] / 1000.0
		print("%s %d quadros %.1f fps p95 %.2f ms max %.2f ms" % [
			id, AMOSTRAS, fps, p95, tempos[-1] / 1000.0])
		if fps < META or p95 > 1000.0 / META or jogo.dalva.vida <= 0 or jogo.sala.name != id:
			passou = false
	quit(0 if passou else 1)
