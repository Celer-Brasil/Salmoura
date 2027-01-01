extends SceneTree

const Author = preload("res://addons/c3d_fixed/author.gd")
const Acessos = preload("res://ferramentas/acessos.gd")
const Jogo = preload("res://jogo/salmoura.tscn")


func _initialize() -> void:
	var original = Jogo.instantiate()
	var perfil = original.progressao.duplicate(true)
	var torre: Dictionary = preload("res://jogo/torre.tres").dados()
	assert(torre.erros.is_empty() and torre.postais.size()==3)
	var copia = preload("res://jogo/torre.tres").duplicate(true)
	copia.alvos[0] = copia.tolerancia
	assert(not copia.dados().erros.is_empty())
	copia.alvos[0] = 330
	copia.ecos[0] = 5
	assert(not copia.dados().erros.is_empty())
	copia.ecos[0] = 2
	copia.desafios.canal = copia.desafios.canal.duplicate()
	copia.desafios.canal.codigo = "104"
	var editada: Dictionary = copia.dados()
	assert(editada.erros.is_empty() and editada.locks.canal[1]=="104")
	assert(editada.notes.sinal.back()==".----   /   -----   /   ....-")
	copia.desafios.canal.codigo = "608"
	assert(not copia.dados().erros.is_empty())
	assert(preload("res://jogo/torre.tres").dados().locks.canal == torre.locks.canal)
	var salas := {}
	var autor := Author.new()
	for id in torre.rooms:
		var sala := (load("res://salas/%s.tscn" % id) as PackedScene).instantiate()
		salas[id] = autor.room(sala)
		sala.free()
	assert(not perfil.configurar(torre))
	assert(not Acessos.verificar(perfil,salas))
	assert(torre.armario == "325")
	assert(autor.errors.is_empty())
	var bloqueada: Dictionary = salas.atrio.duplicate(true)
	var reserva: Array = bloqueada.targets.filter(func(a): return a[0]=="reserva")[0]
	reserva[3] = 0.1
	reserva[4] = 0.05
	var teste := salas.duplicate()
	teste.atrio = bloqueada
	assert(Acessos.verificar(perfil,teste).has("atrio/Pontos/reserva: area de interacao bloqueada"))
	var sala_teste = preload("res://salas/corredor.tscn").instantiate()
	var ponto = sala_teste.get_node("Pontos/quadro")
	ponto.free_radius = ponto.reach + 0.1
	autor.room(sala_teste)
	assert(autor.errors.size()==1 and autor.errors[0].contains("corredor/quadro"))
	sala_teste.free()
	var inicio = perfil.chegada_treino.duplicate()
	perfil.chegada_treino.assign([0.0,0.0])
	assert(Acessos.verificar(perfil,salas).has("Posicao inicial fora da sala ou bloqueada: treino"))
	perfil.chegada_treino = inicio
	perfil.itens_visita.clear()
	assert(perfil.configurar(torre).contains("sinalizador"))
	perfil.itens_visita = original.progressao.itens_visita.duplicate()
	assert(not perfil.configurar(torre))
	# A chave de cobre esta no arquivo. Trancar sua entrada com ela bloqueia a torre.
	var porta: Dictionary = salas.atrio.doors.filter(func(d): return d.to == "arquivo")[0]
	porta.lock = "cobre"
	var erros := Acessos.verificar(perfil,salas)
	assert(erros.has("Sala inacessivel: arquivo") and erros.has("Etapa inacessivel: fim"))
	assert("\n".join(erros).contains("atrio/Saidas/arquivo"))
	porta.erase("lock")
	perfil.mares[4] = "3,2"
	assert(perfil.configurar(torre).contains("unica mare"))
	perfil.mares[4] = "3,7"
	assert(not perfil.configurar(torre) and torre.armario == "376")
	perfil.ordem_resgate.assign(["pedido","recife","lastro","bau","guincho","portao"])
	assert(perfil.configurar(torre).contains("preceder"))
	perfil.ordem_resgate.assign(["recife","pedido","lastro","guincho","bau","portao"])
	assert(not perfil.configurar(torre))
	assert(not Acessos.verificar(perfil,salas))
	perfil.locais["recife"] = "cartas/nao_existe"
	assert(not perfil.configurar(torre))
	assert(Acessos.verificar(perfil,salas).has("Falta ponto de resgate: cartas/nao_existe"))
	assert(original.progressao.mares[4] == "2,7" and original.progressao.ordem_resgate[0] == "pedido")
	original.free()
	print("OK: acesso ao resgate, chave inalcancavel, mare ambigua, ordem alternativa e ponto ausente")
	quit()
