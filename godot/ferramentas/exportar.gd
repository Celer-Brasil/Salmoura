extends SceneTree

const VARIANTES := {"bombas":["alagada"]}
const Regra = preload("res://jogo/mecanismo.gd")
const Desafio = preload("res://interface/desafio.gd")
const Pagina = preload("res://interface/pagina.gd")
const Author = preload("res://addons/c3d_fixed/author.gd")
const Scenery = preload("res://addons/c3d_fixed/scenery.gd")


func campos(recurso: Resource) -> Dictionary:
	var resultado := {}
	for prop in recurso.get_property_list():
		if prop.usage & PROPERTY_USAGE_SCRIPT_VARIABLE and prop.usage & PROPERTY_USAGE_STORAGE:
			resultado[prop.name] = recurso.get(prop.name)
	return resultado


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var verificar := args.is_empty() or args[0]=="--verificar"
	var author := Author.new()
	var tower: Dictionary = preload("res://jogo/torre.tres").dados()
	var result := {"rooms": {}, "actors": {}, "tower": tower}
	var game := (load("res://jogo/salmoura.tscn") as PackedScene).instantiate()
	var progressao = game.progressao.duplicate(true)
	var erro: String = progressao.configurar(tower)
	if erro:
		game.free()
		push_error(erro)
		quit(1)
		return
	var config := {}
	result.boards = {}
	result.colors = preload("res://interface/instrumentos.gd").CORES
	for id in tower.games.keys() + tower.locks.keys() + ["armario","reles","otica"]:
		var regra := Regra.new(id,tower)
		config[id] = [regra.quantidade, regra.segredo]
		var caminho := "res://interface/desafios/%s.tscn" % id
		if not ResourceLoader.exists(caminho):
			author.errors.append("Falta a cena "+caminho)
			continue
		var cena := (load(caminho) as PackedScene).instantiate()
		if not cena is Desafio:
			author.errors.append("Falta o script de desafio em "+caminho)
		else:
			result.boards[id] = cena.exportar(regra)
			for aviso in cena.avisos:
				author.errors.append(id+": "+aviso)
		cena.free()
	var pares := func(v): return [v.x, v.y]
	result.constants = {"INICIAIS":Regra.INICIAIS, "ESPELHOS":Regra.ESPELHOS.map(pares),
		"VETORES":Regra.VETORES.map(pares), "config":config, "RUMO":Regra.RUMO}
	var sons = game.get_node("Efeitos").sons
	if sons:
		result.sounds = sons.dados(author.errors)
	else:
		author.errors.append("Efeitos: falta o banco de sons")
	result.fx = game.get_node("Janela/Mundo/Dalva/Sinalizador").dados(author.errors)
	var creature := preload("res://atores/criatura.tscn").instantiate()
	var agent := creature.get_node("Agente") as NavigationAgent3D
	if agent.avoidance_enabled or agent.navigation_layers != 1 or agent.radius < creature.get_node("Corpo").shape.radius \
			or agent.path_desired_distance <= 0 or agent.path_desired_distance > 0.1:
		author.errors.append("Confira o raio, as camadas e a tolerancia do NavigationAgent3D sem avoidance")
	for id in tower.rooms:
		var root := (load("res://salas/%s.tscn" % id) as PackedScene).instantiate()
		result.rooms[id] = author.room(root)
		if not result.rooms[id].has("navigation") or root.get_node("Navegacao").navigation_mesh.agent_radius < agent.radius+agent.path_desired_distance:
			author.errors.append(id + ": a malha deve reservar o raio do agente mais a tolerancia de percurso")
		else:
			result.rooms[id].navigation.reach = agent.path_desired_distance
		if result.rooms[id].lights.size() > 3:
			author.errors.append(id + ": reserve tres luzes dinamicas para a campanha")
		if id == "lanterna":
			var farol := root.get_node_or_null("Farol") as OmniLight3D
			if not farol:
				author.errors.append("lanterna: falta a luz Farol")
			else:
				result.fx.Farol = preload("res://addons/c3d_fixed/lighting.gd").describe(farol,farol.transform,author.errors)
		var scenery := (load("res://cenarios/%s.tscn" % id) as PackedScene).instantiate()
		var room: Dictionary = result.rooms[id]
		var variants: Array = VARIANTES.get(id,[])
		room.geometry = Scenery.describe(author,scenery,variants)
		room.plates = {id:Scenery.signature(room)}
		for key in variants:
			room.plates[key] = Scenery.signature(room,key)
		if verificar:
			Scenery.check_plates(room,author.errors)
		result.fx.penumbra = game.penumbra
		var lampadas := root.get_node("Luzes").get_children().filter(func(l): return l.visible)
		var cor: Color = game.iluminar_modelos(root.ambient,lampadas)
		room.modelos = {"ambient":cor.to_rgba32() >> 8, "lights":room.lights.duplicate(true)}
		for i in lampadas.size():
			room.modelos.lights[i].color = lampadas[i].light_color.to_rgba32() >> 8
			room.modelos.lights[i].power = lampadas[i].light_energy
		scenery.free()
		root.free()
	creature.free()
	for id in ["dalva", "crosta", "arraia"]:
		var actor := (load("res://atores/%s.tscn" % id) as PackedScene).instantiate()
		result.actors[id] = author.actor(actor)
		result.actors[id].fades = actor.get_node("AnimationTree").transitions(author.errors)
		actor.free()
	var estojo := preload("res://efeitos/estojo.tscn").instantiate()
	result.objects = {"estojo":estojo.model(author.errors)}
	estojo.free()
	var modelos := ["sinalizador","chave","fusivel","cantil","cartuchos","cobre","ferro","vidro","torre",
			"rota","saida","volante","bilhete","brilho","clarao","farol","piso","espelho","mar",
			"outra","cerco","silencio"]
	result.checkpoint = preload("res://jogo/salvamento.gd").new().perfil
	for id in result.rooms:
		for prop in result.rooms[id].get("props",[]):
			if prop.flag not in result.checkpoint.marcos:
				author.errors.append(id + ": marco desconhecido " + prop.flag)
			if prop.scene.get_base_dir() != "res://objetos" or prop.scene.get_extension() != "tscn":
				author.errors.append(id + ": instancie uma cena de res://objetos")
				continue
			prop.model = prop.scene.get_file().get_basename()
			prop.erase("scene")
			if prop.model not in modelos:
				modelos.append(prop.model)
	for id in modelos:
		var model := (load("res://objetos/%s.tscn" % id) as PackedScene).instantiate()
		if not model.has_node("Esqueleto/Modelo") or not model.has_node("AnimationPlayer"):
			author.errors.append(id + ": falta o modelo articulado da C3D")
		else:
			result.objects[id] = author.actor(model)
		model.free()
	for id in result.rooms:
		for prop in result.rooms[id].get("props",[]):
			if prop.clip not in result.objects.get(prop.get("model",""),{}).get("clips",{}):
				author.errors.append(id + ": clipe ausente no modelo de origem " + prop.clip)
	var panorama = preload("res://interface/panorama.tscn").instantiate()
	result.panorama = panorama.exportar(author.errors)
	var vigilia = preload("res://vigilia/vigilia.tscn").instantiate()
	result.calls = vigilia.exportar(author.errors)
	vigilia.free()
	var linha = preload("res://linha/linha.tscn").instantiate()
	result.routes = linha.exportar(author.errors)
	result.tow = linha.trechos.find(preload("res://linha/trechos/01_cais.tscn"))
	if result.tow<0:
		author.errors.append("Falta o trecho do resgate final em Linha de Vida: 01_cais")
	panorama.free()
	result.controls = game.get_node("Painel").exportar(author)
	result.hud = game.get_node("Painel").paleta()
	result.map = game.get_node("Caderno/Mapa").exportar(author,result.rooms)
	result.pages = {}
	for id in Pagina.MINIMOS:
		result.pages[id] = Pagina.carregar(id,author)
	result.catalog = Pagina.CATALOGO.dados()
	Pagina.validar_catalogo(author,result.objects,progressao.bilhete)
	result.session = campos(game.fluxo)
	result.targeting = campos(game.interacao)
	author.errors.append_array(game.interacao.problems())
	result.actions = campos(game.acoes)
	var linhas := {}
	for id in result.actors:
		linhas[id] = result.actors[id].timeline
	result.actions.marcas = preload("res://jogo/animacoes.gd").configurar(linhas,author.errors)
	result.input = campos(game.entrada.Perfil)
	result.buttons = game.entrada.botoes
	author.errors.append_array(game.entrada.erros)
	author.errors.append_array(preload("acessos.gd").verificar(progressao,result.rooms))
	result.progress = campos(progressao)
	result.start = author.xy(game.inicio) + [game.angulo_inicial]
	result.rehearsals = {"res://vigilia/vigilia.tscn":{"watch":true},"res://linha/linha.tscn":{"cabo":-1}}
	for i in linha.trechos.size():
		if linha.trechos[i]:
			result.rehearsals[linha.trechos[i].resource_path] = {"cabo":i}
	linha.free()
	for id in result.boards:
		result.rehearsals["res://interface/desafios/%s.tscn" % id] = {"board":id}
	for id in result.rooms:
		result.rehearsals["res://salas/%s.tscn" % id] = {"room":game.ensaio_sala(id,tower)}
	game.free()
	if author.errors:
		push_error("\n".join(author.errors))
		quit(1)
		return
	if verificar:
		print("OK: ",result.rooms.size()," salas, ",config.size()," desafios e resgate acessiveis. Painel, mapa e pranchas validos.")
		quit()
		return
	var file := FileAccess.open(args[0], FileAccess.WRITE)
	file.store_string(JSON.stringify(result, "", false, true))
	file.close()
	print("C3D: ", result.rooms.size(), " salas, ", result.actors.size(), " atores")
	quit()
