extends RefCounted
## Contrato das linhas do tempo do Salmoura. O jogo e o exportador usam a mesma validacao.
const Timeline = preload("res://addons/c3d_fixed/timeline.gd")
const PASSOS := ["anda", "corre", "avanca", "cobertura", "ladoD", "ladoE", "recua"]
const INIMIGOS := ["crosta", "arraia"]


static func ler(erros: PackedStringArray) -> Dictionary:
	var linhas := {}
	for id in ["dalva"] + INIMIGOS:
		var ator := (load("res://atores/%s.tscn" % id) as PackedScene).instantiate()
		linhas[id] = Timeline.read(ator, erros)
		ator.free()
	return configurar(linhas, erros)


static func configurar(linhas: Dictionary, erros: PackedStringArray) -> Dictionary:
	var dados := {"passos": {}, "golpes": {}}
	for nome in PASSOS:
		var clipe: Dictionary = linhas.dalva.get(nome, {})
		var onde := "Dalva/" + str(nome)
		if not clipe or not clipe.loop or not clipe.anchors.has("peD") or not clipe.anchors.has("peE"):
			erros.append(onde + ": use repeticao e marque os dois ossos peD e peE")
			continue
		var intervalo := absf(clipe.times.peD - clipe.times.peE)
		if minf(intervalo, clipe.duration - intervalo) < 100:
			erros.append(onde + ": separe os apoios por pelo menos 100 ms")
		dados.passos[nome] = clipe
	for id in INIMIGOS:
		var ataque: Dictionary = linhas[id].get("ataca", {})
		var ordem := ["avanco", "impacto"]
		if id == "arraia":
			ordem.append_array(["recolher", "fim"])
		if not ataque or ataque.loop:
			erros.append(id + "/ataca: use um ataque marcado sem repeticao")
			continue
		var anterior := 0
		for nome in ordem:
			var t := int(ataque.times.get(nome, -1))
			if t <= anterior or t >= ataque.duration:
				erros.append(id + "/ataca: confira a ordem dos marcadores " + ", ".join(ordem))
				break
			anterior = t
		dados.golpes[id] = ataque.times
	return dados
