extends RefCounted
## Campanha v1. Coordenadas do Godot, segundos, angulo de Dalva em graus,
## rotacao das criaturas em radianos. O adaptador C3D usa Y, ms e graus.
var perfil := {}


func _init() -> void:
	var torre: Dictionary = preload("res://jogo/torre.tres").dados()
	var nomes: Dictionary = preload("res://interface/catalogo.tres").dados().nomes
	var marcos: Array = torre.games.keys() + torre.locks.keys() + torre.notes.keys() + torre.drenos.keys() + torre.turno.keys()
	for local in preload("res://jogo/acoes.tres").aparicoes:
		marcos.append("outra_"+local)
	marcos.append_array(["armario","quadro","reles","otica","luz","bau"])
	perfil = {"salas":{}, "itens":nomes.keys(), "pontos":{}, "marcos":marcos, "ids":{}, "indices":{}, "antigos":{}}
	# Ordem publicada antes da versao 1. Independente da ordem atual no editor.
	for nome in ["galpao","corredor","alojamento","maquinas","atrio","arquivo","cartas","oficina","bombas","radio","vigia","lanterna"]:
		var total := 2 if nome in ["corredor","maquinas","bombas","vigia"] else 1 if nome in ["galpao","alojamento","arquivo","oficina"] else 0
		for i in total:
			perfil.antigos[nome+str(i)] = nome+"/Guarda"+str(i+1)
		if nome in ["radio","arquivo","oficina","atrio","corredor","galpao"]:
			perfil.antigos[nome+str(total)] = nome+"/Retorno"
	for nome in torre.rooms:
		var sala := (load("res://salas/%s.tscn" % nome) as PackedScene).instantiate()
		perfil.salas[nome] = [sala.dimensions.x,sala.dimensions.y]
		for p in sala.get_node("Pontos").get_children():
			if p.item:
				perfil.pontos[str(p.indice)] = p.indice
		var i := 0
		for mare in [false,true]:
			for p in sala.get_node("Encontros").get_children():
				if p.mare_alta == mare:
					var id := str(nome)+"/"+str(p.name)
					perfil.ids[nome+str(i)] = id
					perfil.indices[id] = nome+str(i)
					i += 1
		sala.free()


func numero(v) -> bool:
	return typeof(v) in [TYPE_INT,TYPE_FLOAT] and is_finite(v)


func inteiro(v, minimo, maximo) -> bool:
	return numero(v) and v >= minimo and v <= maximo and int(v) == v


func pose(p) -> bool:
	return p is Array and p.size() == 3 and numero(p[0]) and numero(p[1]) and numero(p[2])


func valida(d) -> bool:
	if not d is Dictionary or not inteiro(d.get("versao"),1,1) or not d.get("sala") is String or d.sala not in perfil.salas:
		return false
	var limites = perfil.salas[d.sala]
	if not numero(d.get("x")) or not numero(d.get("z")) or not numero(d.get("angulo")):
		return false
	if d["x"] < 0 or d["x"] > limites[0] or d["z"] > 0 or -d["z"] > limites[1]:
		return false
	if not inteiro(d.get("vida"),1,100) or not inteiro(d.get("municao"),0,99999):
		return false
	if not numero(d.get("duracao",0)) or d.get("duracao",0) < 0 or d.get("duracao",0) > 2147483647:
		return false
	var destino = d.get("destino","")
	if not destino is String or (destino != "" and destino not in perfil.salas):
		return false
	if not d.get("itens") is Array or not d.get("coletados") is Array:
		return false
	for item in d.itens:
		if not item is String or item not in perfil.itens:
			return false
	var vistos := []
	for i in d.coletados:
		if not inteiro(i,0,99999) or str(int(i)) not in perfil.pontos or i in vistos:
			return false
		vistos.append(i)
	if not d.get("feitos") is Dictionary or not d.get("visitados") is Dictionary or not d.get("mortos") is Dictionary:
		return false
	for marco in d.feitos.keys():
		if marco not in perfil.marcos or not d.feitos[marco] is bool or not d.feitos[marco]:
			return false
	for sala in d.visitados.keys():
		if sala not in perfil.salas or not d.visitados[sala] is bool or not d.visitados[sala]:
			return false
	for id in d.mortos.keys():
		if id not in perfil.indices or not pose(d.mortos[id]):
			return false
	return true


func do_c3d(s, antigo: bool) -> Dictionary:
	if not s is Dictionary or s.has("versao") or s.has("version") or s.has("practice") or s.has("visit"):
		return {}
	if not numero(s.get("y")) or not numero(s.get("time")) or not s.get("took") is Dictionary or not s.get("dead") is Dictionary:
		return {}
	var torre = s.get("tower",{})
	if not torre is Dictionary or not torre.get("seen",{}) is Dictionary:
		return {}
	var d := {}
	d.versao = 1
	d.sala = s.get("room")
	d["x"] = s.get("x")
	d["z"] = -s["y"]
	d.angulo = s.get("yaw")
	d.vida = s.get("life")
	d.municao = s.get("ammo")
	d.itens = s.get("bag")
	d.duracao = s.time / 1000.0
	d.destino = s.get("route","")
	d.coletados = []
	for chave in s.took.keys():
		if chave != "start":
			if chave not in perfil.pontos or not inteiro(s.took[chave],1,1):
				return {}
			d.coletados.append(perfil.pontos[chave])
	d.feitos = {}
	for id in torre.keys():
		if id != "seen":
			d.feitos[id] = torre[id]
	d.visitados = {}
	var salas = torre.get("seen",{})
	for sala in salas.keys():
		if not inteiro(salas[sala],1,1) and not (salas[sala] is bool and salas[sala]):
			return {}
		d.visitados[sala] = true
	for flag in ["opened","power","unlocked"]:
		if not s.get(flag,false) is bool:
			return {}
	if s.get("opened",false):
		d.feitos.armario = true
	if s.get("power",false):
		d.feitos.reles = true
	if s.get("unlocked",false):
		d.visitados.maquinas = true
	d.mortos = {}
	var nomes = perfil.antigos if antigo else perfil.ids
	for id in s.dead.keys():
		var p = s.dead[id]
		if id not in nomes or not pose(p):
			return {}
		d.mortos[nomes[id]] = [p[0],-p[1],deg_to_rad(p[2])]
	return d if valida(d) else {}


func ler(d) -> Dictionary:
	if d is Dictionary and not d.has("versao"):
		return do_c3d(d,true)
	return d if valida(d) else {}


func para_c3d(d) -> Dictionary:
	if not valida(d):
		return {}
	var s := {}
	s.room = d.sala
	s["x"] = d["x"]
	s["y"] = -d["z"]
	s.yaw = d.angulo
	s.life = d.vida
	s.ammo = d.municao
	s.bag = d.itens.duplicate()
	s.time = d.get("duracao",0) * 1000
	s.route = d.get("destino","")
	s.took = {}
	s.took.start = 1
	for i in d.coletados:
		s.took[str(int(i))] = 1
	s.tower = {}
	for id in d.feitos.keys():
		s.tower[id] = true
	s.tower.seen = {}
	for id in d.visitados.keys():
		s.tower.seen[id] = 1
	s.opened = d.feitos.has("armario")
	s.power = d.feitos.has("reles")
	s.unlocked = d.visitados.has("maquinas")
	s.dead = {}
	for id in d.mortos.keys():
		var p = d.mortos[id]
		s.dead[perfil.indices[id]] = [p[0],-p[1],p[2]*180.0/PI]
	return s
