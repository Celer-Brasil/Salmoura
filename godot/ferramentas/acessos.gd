extends RefCounted
## Confere dependencias das salas. Assume que cada desafio acessivel pode ser resolvido.
## A caminhada de regressao verifica jogabilidade, colisao e solucoes separadamente.


static func livre(sala: Dictionary, p: Array, raio: float) -> bool:
	var ponto := Vector2(p[0],p[1])
	var limites := Rect2(0,0,sala.size[0],sala.size[1]).grow(-raio)
	if not limites.has_point(ponto):
		return false
	for b in sala.solids:
		if ponto.distance_to(ponto.clamp(Vector2(b[0],b[1]),Vector2(b[2],b[3])))<raio:
			return false
	return true


## Rejeita discos inteiramente cobertos por um obstaculo ou fora da area
## onde cabe a personagem. A caminhada continua testando o caminho ate eles.
static func coberto(sala: Dictionary, alvo: Array, raio: float) -> bool:
	var centro := Vector2(alvo[1],alvo[2])
	var alcance: float = alvo[3]
	var tamanho := Vector2(sala.size[0],sala.size[1])
	var borda := Vector2.ONE*raio
	if centro.distance_to(centro.clamp(borda,tamanho-borda)) > alcance:
		return true
	for b in sala.solids:
		var de := Vector2(b[0],b[1])
		var ate := Vector2(b[2],b[3])
		var fora := centro.distance_to(centro.clamp(de,ate))
		var margem := (centro-de).min(ate-centro)
		var dentro := maxf(0.0,minf(margem.x,margem.y))
		if raio + dentro - fora > alcance + 0.00001:
			return true
	return false


static func verificar(regras: Resource, salas: Dictionary) -> PackedStringArray:
	var erros := PackedStringArray()
	var indices := {}
	for modo in ["treino","visita"]:
		var inicial: Dictionary = regras.preparar_modo(modo)
		if not livre(salas[inicial.sala],inicial.posicao,0.27):
			erros.append("Posicao inicial fora da sala ou bloqueada: "+modo)
	if not livre(salas.corredor,regras.arraia_treino,0.27):
		erros.append("Posicao da arraia de treino fora da sala ou bloqueada")
	if Vector2(regras.arraia_treino[0],regras.arraia_treino[1]).distance_to(Vector2(regras.chegada_treino[0],regras.chegada_treino[1]))<0.6:
		erros.append("Arraia de treino sobreposta a personagem")
	for nome in salas:
		for alvo in salas[nome].targets:
			if coberto(salas[nome],alvo,0.27):
				var grupo := "Saidas" if alvo[6] >= 0 else "Pontos"
				erros.append("%s/%s/%s: area de interacao bloqueada" % [nome,grupo,alvo[0]])
		for item in salas[nome].items:
			if item[0] < 0 or item[0] in indices:
				erros.append("%s/Pontos/%s: indice de item repetido ou invalido" % [nome,item[1]])
			indices[item[0]] = nome
		for porta in salas[nome].doors:
			if porta.to not in salas or not salas[porta.to].doors.any(func(volta): return volta.to == nome):
				erros.append("%s/Saidas/%s: falta passagem de volta" % [nome,porta.to])
	for i in indices.size():
		if i not in indices:
			erros.append("Falta o item de indice %d" % i)
	for sala in regras.dados.rescue:
		var ponto = regras.dados.rescue[sala][1]
		if ponto not in salas[sala].spots:
			erros.append("Falta ponto de resgate: %s/%s" % [sala,ponto])
	if erros:
		return erros

	var s := {"sala":"galpao","feitos":{},"visitados":{"galpao":true},"mochila":[],"vida":100,"municao":0}
	var coletados := {}
	var mudanca := true
	var bloqueios := {}
	while mudanca:
		mudanca = false
		bloqueios.clear()
		for nome in s.visitados.keys():
			s.sala = nome
			for item in salas[nome].items:
				if item[0] in coletados:
					continue
				regras.coletar(s,item[2],item[3])
				coletados[item[0]] = true
				mudanca = true
			for ponto in salas[nome].spots:
				var id: String = regras.papel(s,ponto)
				if not id or id in ["quadro","radio"] or id in regras.dados.notes:
					continue
				if id == "bote":
					id = "fim"
				if id in s.feitos:
					continue
				var falta: String = regras.requisito(s,id)
				if falta:
					bloqueios[nome+"/Pontos/"+ponto] = falta
					continue
				regras.premiar(s,id)
				if id in s.feitos:
					mudanca = true
			for porta in salas[nome].doors:
				if porta.to in s.visitados:
					continue
				var chave: String = porta.get("lock","")
				if regras.abrir(s,porta.to,chave):
					mudanca = true
				else:
					bloqueios[nome+"/Saidas/"+porta.to] = regras.bloqueio(s,porta.to,chave)
	for caminho in bloqueios:
		erros.append(caminho + ": " + bloqueios[caminho])
	for nome in salas:
		if nome not in s.visitados:
			erros.append("Sala inacessivel: " + nome)
	for id in regras.dados.games.keys() + regras.dados.locks.keys() + ["armario","otica","reles","luz","bau","fim"]:
		if id not in s.feitos:
			erros.append("Etapa inacessivel: " + id)
	if not "sinalizador" in s.mochila:
		erros.append("Falta o sinalizador na campanha")
	return erros
