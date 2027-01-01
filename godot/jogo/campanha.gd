extends RefCounted
## Condicoes e recompensas da estacao, torre e resgate.
const Catalogo = preload("res://interface/catalogo.tres")
var jogo
var dados: Dictionary
const Progressao = preload("progressao.gd")
var regras: Progressao


func _init(partida) -> void:
	jogo = partida
	dados = jogo.torre
	regras = jogo.progressao


func estado() -> Dictionary:
	return {"feitos":jogo.feitos,"visitados":jogo.visitados,"sala":str(jogo.sala.name),
		"mochila":jogo.mochila,"vida":jogo.dalva.vida,"municao":jogo.municao}


func objetivo() -> String:
	return regras.objetivo(estado())


func porta(p: Marker3D) -> void:
	var destino := str(p.destination)
	var local := str(p.key)
	var s := estado()
	var item := regras.chave(s,destino,local)
	if not regras.abrir(s,destino,local):
		jogo.efeitos.tocar("recusa")
		jogo.mensagem = regras.bloqueio(s,destino,local)
		return
	jogo.mensagem = regras.destrancar(destino,item)
	if jogo.mensagem:
		jogo.efeitos.tocar("coleta")
		jogo.guardar.emit()
	else:
		jogo.atravessar(p)


func papel(ponto: Marker3D) -> String:
	if ponto.indice >= 0 and not jogo.coletados.has(ponto.indice):
		return "item"
	return regras.papel(estado(),str(ponto.name))


func beber() -> bool:
	var s := estado()
	if not regras.beber(s):
		return false
	jogo.efeitos.tocar("cantil")
	jogo.dalva.vida = s.vida
	jogo.guardar.emit()
	return true


func usar(id: String, p: Marker3D) -> void:
	var s := estado()
	var f: Dictionary = jogo.feitos
	var paginas := regras.examinar(s,id)
	if paginas:
		if id in dados.notes:
			f[id] = true
			jogo.atualizar_pontos()
		jogo.mostrar_paginas(paginas)
		return
	var falta := regras.requisito(s,id)
	if falta:
		jogo.efeitos.tocar("recusa")
		jogo.mensagem = falta
		return
	if id == "item":
		var item := str(p.item)
		jogo.efeitos.tocar("coleta")
		jogo.coletados[p.indice] = true
		jogo.dalva.tocar("pega", 0.9)
		regras.coletar(s,item,p.quantidade)
		jogo.municao = s.municao
		var dica := "Use %s para mirar e %s para disparar." % [jogo.entrada.rotulo("mira"),jogo.entrada.rotulo("acao")]
		jogo.mostrar_paginas(regras.achado(item,Catalogo.nomes[item],p.quantidade,dica))
	elif id == "quadro":
		f.quadro = true
		jogo.get_node("Quadro").mostrar({"mares":regras.mares})
		jogo.get_node("Quadro").show()
		jogo.mensagem = "Marés   /   " + regras.quadro()
	elif id=="bote":
		jogo.embarcar()
	elif id in ["luz","bau"] or id in dados.drenos:
		premiar(id)
		return
	else:
		jogo.mesa.abrir(id, dados, regras.anotacao(id,f,jogo.mochila))
	jogo.atualizar_pontos()


func premiar(id: String) -> void:
	var s := estado()
	var paginas := regras.premiar(s,id)
	if paginas.is_empty():
		return
	jogo.efeitos.premio(id,jogo.feitos.has(id))
	jogo.municao = s.municao
	jogo.mostrar_paginas(paginas)
	if id == "reles":
		for inimigo in jogo.inimigos:
			inimigo.f.wake = true
	if id == "luz" and jogo.feitos.has(id) and jogo.sala.has_node("Farol"):
		jogo.sala.get_node("Farol").show()
	if id == "tanques" and jogo.feitos.has(id):
		jogo.sala.follow(jogo.dalva.position)
	jogo.atualizar_pontos()
