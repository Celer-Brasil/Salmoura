extends SceneTree

const Regra = preload("res://jogo/mecanismo.gd")
const ROTAS = preload("mecanismos.gd").ROTAS


func _initialize() -> void:
	var dados: Dictionary = preload("res://jogo/torre.tres").dados()
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	var erro: String = jogo.progressao.duplicate(true).configurar(dados)
	jogo.free()
	assert(erro.is_empty(),erro)
	var rng := RandomNumberGenerator.new()
	rng.seed = 1963
	var saida := FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.WRITE)
	for id in ROTAS:
		var m := Regra.new(id,dados)
		var roteiro := []
		var passos = preload("mecanismos.gd").solucao(id,dados)
		for k in len(passos):
			if id == "pulso":
				roteiro.append(-100-dados.sal.alvos[k])
			roteiro.append(int(passos[k]))
		roteiro.append(-2)
		for i in 300:
			if id == "pulso" or id in dados.correio.ciclos:
				roteiro.append(-100-rng.randi_range(0,2400))
			roteiro.append(rng.randi_range(-2,m.quantidade))
		for acao in roteiro:
			var venceu := false
			if acao <= -100:
				m.avancar(-100-acao)
			elif acao == -2:
				m.reiniciar()
			elif acao == -1:
				m.desfazer()
			else:
				venceu = m.jogar(acao)
			saida.store_line(JSON.stringify([id,acao,venceu,m.a,m.origem,m.usados,m.erro]))
	saida.close()
	print("OK: amostras de ",ROTAS.size()," desafios")
	quit()
