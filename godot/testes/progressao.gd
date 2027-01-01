extends "acoes.gd"
## Cada linha guarda tambem o estado ANTES de consumir a chave ou receber um item.


func estado() -> Dictionary:
	return {"sala":"galpao","feitos":{},"visitados":{},"mochila":[],"vida":100,"municao":0}


func _initialize() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	regras = jogo.progressao.duplicate(true)
	var tabela: Dictionary = preload("res://jogo/torre.tres").dados()
	var problema: String = regras.configurar(tabela)
	assert(problema.is_empty(),problema)
	var saida := OS.get_cmdline_user_args()[0]
	arquivo = FileAccess.open(saida, FileAccess.WRITE)
	for par in [["cofre","registro"],["socorro","diario"],["canal","sinal"]]:
		assert(rodar("anotacao",[par[0],{},[]])=="")
		assert(rodar("anotacao",[par[0],{par[1]:true},[]])==tabela.locks[par[0]][1])
	assert(rodar("anotacao",["armario",{"quadro":true},[]])=="")
	assert(rodar("anotacao",["armario",{"quadro":true},["bilhete"]])==tabela.armario)
	assert(rodar("anotacao",["rumo",{"rota":true},[]])=="NLSLN")
	for id in ["guincho","lacre"]:
		var etapas := ["tanques","rumo","canal"] if id=="lacre" else ["recife","lastro","pedido"]
		var f := {}
		for k in range(4):
			assert(rodar("anotacao",[id,f,[]])==tabela.locks[id][1].left(k)+"?".repeat(3-k))
			if k<3:
				f[etapas[k]]=true
	var portas := {}
	var grafo := {}
	var pontos := {}
	var alvos := {}
	for nome in tabela.rooms:
		var sala := (load("res://salas/%s.tscn" % nome) as PackedScene).instantiate()
		portas[nome] = []
		grafo[nome] = []
		pontos[nome] = []
		alvos[nome] = []
		var indice := 0
		for grupo in ["Saidas","Pontos"]:
			for p in sala.get_node(grupo).get_children():
				var pos: Vector3 = p.get_parent().transform * p.position
				var c := Vector2(pos.x,-pos.z) + Vector2(p.offset)
				alvos[nome].append([str(p.name),c.x,c.y,p.reach,p.free_radius,p.priority,
					indice if grupo=="Saidas" else -1,p.indice if grupo=="Pontos" else -1])
				indice += 1
		for p in sala.get_node("Saidas").get_children():
			grafo[nome].append(str(p.destination))
			portas[nome].append([str(p.destination),str(p.key),p.position.x,-p.position.z,p.spawn.x,-p.spawn.z,p.heading])
		for p in sala.get_node("Pontos").get_children():
			pontos[nome].append(str(p.name))
		sala.free()
	var rotas := {}
	for de in grafo:
		rotas[de] = {}
		for ate in grafo:
			rotas[de][ate] = regras.caminho(grafo,de,ate)
	var mapa := FileAccess.open(saida+".mapa",FileAccess.WRITE)
	var ambientes := {}
	for id in grafo:
		ambientes[id] = {"doors":[]}
		for destino in grafo[id]:
			ambientes[id].doors.append({"to":destino})
	var author := preload("res://addons/c3d_fixed/author.gd").new()
	var layout: Dictionary = jogo.get_node("Caderno/Mapa").exportar(author,ambientes)
	assert(author.errors.is_empty())
	mapa.store_string(JSON.stringify([portas,rotas,layout,alvos],"",false,true))
	mapa.close()
	for nome in portas:
		for porta in portas[nome]:
			for bits in range(32):
				var s := estado()
				s.sala = nome
				if bits & 1:
					s.feitos.otica = true
				if bits & 2:
					s.feitos.tanques = true
				if bits & 4:
					s.visitados[porta[0]] = true
				if bits & 8:
					s.mochila = ["cantil","cobre","ferro","chave","torre","vidro"]
				if bits & 16:
					s.mochila.append("chave")
				var args := [s,porta[0],porta[1]]
				var chave: String = rodar("chave",args)
				rodar("rotulo",[s,"porta",porta[0],porta[1]])
				rodar("aviso_porta",[nome,porta[0],tabela.rooms[porta[0]]])
				rodar("destrancar",[porta[0],chave])
				var bloqueio: String = rodar("bloqueio",args)
				var antes := s.duplicate(true)
				var liberada: bool = rodar("abrir",args)
				assert(liberada == bloqueio.is_empty())
				if not liberada:
					assert(s == antes)
				else:
					var itens: Array = s.mochila.duplicate()
					assert(rodar("abrir",args))
					assert(s.mochila == itens)
	for bits in range(64):
		var s := estado()
		var marcos := ["reles","otica","estrelas","aneis","luz","quadro"]
		for i in range(marcos.size()):
			if bits & (1 << i):
				s.feitos[marcos[i]] = true
		for id in ["","porta","item","otica","quadro","reles","radio"]:
			rodar("destaque",[s.feitos,id])
		for id in ["sinalizador","cartuchos","bilhete","cantil","cantil","fusivel","volante","resgate"]:
			rodar("coletar",[s,id,3])
		rodar("inventario",[s])
		s.vida = 100 if bits % 2 else bits
		rodar("beber",[s])
		rodar("beber",[s])
		for id in ["luz","lacre","tanques","reles","otica","bau","bote"]:
			rodar("requisito",[s,id])
		for nome in pontos:
			s.sala = nome
			for ponto in pontos[nome]:
				rodar("papel",[s,ponto])
		for id in tabela.notes:
			s.feitos[id] = true
		rodar("pistas",[s.feitos,s.mochila])
		rodar("quadro",[])
		rodar("placas",[s.feitos])
	var s := estado()
	rodar("objetivo",[s])
	rodar("coletar",[s,"sinalizador",1])
	rodar("objetivo",[s])
	rodar("coletar",[s,"bilhete",1])
	rodar("objetivo",[s])
	for id in ["armario","reles","otica","socorro"] + regras.ordem_torre + ["luz"] + regras.ordem_resgate + ["fim"]:
		if id == "reles":
			s.visitados.maquinas = true
		if id == "socorro":
			s.visitados.atrio = true
		if id in regras.ordem_resgate:
			var local: PackedStringArray = regras.locais[id].split("/")
			s.sala = local[0]
			assert(rodar("papel",[s,local[1]]) == id)
		if id=="portao":
			var retorno: String = s.sala
			for nome in ["atrio","arquivo","corredor"]:
				assert(rodar("requisito",[s,id])!="")
				s.sala = nome
				var registro: String = "dreno_"+nome
				assert(rodar("papel",[s,registro])==registro)
				rodar("premiar",[s,registro])
				assert(rodar("papel",[s,registro])=="")
			s.sala = retorno
		rodar("premiar",[s,id])
		assert(s.feitos.has(id))
		var antes := s.duplicate(true)
		rodar("premiar",[s,id])
		assert(s == antes)
		rodar("objetivo",[s])
		rodar("inventario",[s])
		rodar("placas",[s.feitos])
		rodar("pistas",[s.feitos,s.mochila])
	var desvio := estado()
	desvio.sala = "salina"
	desvio.mochila = ["sinalizador"]
	desvio.visitados.maquinas = true
	desvio.feitos = {"armario":true,"otica":true,"reles":true}
	assert(not rodar("abrir",[desvio,"sonar",""]))
	assert(rodar("requisito",[desvio,"mosaico"])!="")
	assert(rodar("requisito",[desvio,"pulso"])!="")
	for tarefa in ["cristais","mosaico","ecos","pulso"]:
		if tarefa == "ecos":
			assert(rodar("abrir",[desvio,"sonar",""]))
			desvio.sala = "sonar"
		assert(desvio.sala.capitalize() in rodar("objetivo",[desvio]))
		assert(rodar("requisito",[desvio,tarefa])=="")
		rodar("premiar",[desvio,tarefa])
		assert(rodar("papel",[desvio,tarefa])=="")
		assert(rodar("premiar",[desvio,tarefa]).is_empty())
		var pistas: Array = rodar("pistas",[desvio.feitos,desvio.mochila])
		assert(pistas[-2 if tarefa=="pulso" else -1][1]==tabela.games[tarefa][3])
	var ala := desvio.duplicate(true)
	assert(not rodar("abrir",[ala,"velorio",""]) and not rodar("abrir",[ala,"cripta",""]))
	for local in ["sinos","velorio","cripta"]:
		assert(rodar("abrir",[ala,local,""]))
		ala.sala = local
		var chave: String = {"sinos":"dobre","velorio":"velas","cripta":"lacres"}[local]
		assert(rodar("papel",[ala,chave])==chave)
		assert(rodar("premiar",[ala,chave]).size()>0)
		assert(rodar("premiar",[ala,chave]).is_empty())
		assert(rodar("pistas",[ala.feitos,ala.mochila]).back()[1]==tabela.games[chave][3])
	assert(ala.municao==desvio.municao+regras.carga_socorro)
	ala.feitos.portao = true
	assert("amanhã" in str(rodar("premiar",[ala,"fim"])))
	assert(desvio.mochila.count("cantil")==1)
	# Percorra os dois circuitos na ordem inversa da caminhada.
	for nome in ["doca","fundicao","estufa","aquario","cupula","telegrafo"]:
		assert(rodar("abrir",[desvio,nome,""]))
		desvio.sala = nome
		var dupla: Array = tabela.correio.salas[nome]
		assert(rodar("requisito",[desvio,dupla[1]])!="")
		for tarefa in dupla:
			assert(tabela.games[tarefa][0] in rodar("objetivo",[desvio]))
			assert(rodar("requisito",[desvio,tarefa])=="")
			assert(rodar("premiar",[desvio,tarefa]).size()>0)
			assert(rodar("premiar",[desvio,tarefa]).is_empty())
			rodar("pistas",[desvio.feitos,desvio.mochila])
		if nome=="estufa":
			assert(not rodar("abrir",[desvio,"telegrafo",""]))
	desvio.feitos.portao = true
	assert("Lia imita" in rodar("premiar",[desvio,"fim"])[1])
	for modo in ["treino","visita"]:
		var sessao: Dictionary = rodar("preparar_modo",[modo])
		sessao.itens.clear()
		assert("sinalizador" in regras.preparar_modo(modo).itens)
	for id in ["item","corpo","radio","armario","reles","otica","luz","bote","quadro"] + tabela.notes.keys() + tabela.locks.keys():
		for st in [s,estado()]:
			rodar("rotulo",[st,id,"",""])
			rodar("examinar",[st,id])
	for item in ["cartuchos","sinalizador","cantil","bilhete"]:
		rodar("achado",[item,item.capitalize(),3,"Mire"])
	for bits in 8:
		var partida := estado()
		partida.feitos.portao = true
		for i in 3:
			if bits & (1 << i):
				partida.feitos[tabela.postais[i]] = true
		rodar("pistas",[partida.feitos,partida.mochila])
		var fim: Array = rodar("premiar",[partida,"fim"])
		assert((tabela.epilogo in fim) == (bits == 7))
	var v := {"tempo":0.0,"aviso":""}
	for esquiva in [false,true]:
		assert(rodar("vazamento",[v,850,1,esquiva])==0)
		assert(rodar("vazamento",[v,100,25,esquiva])==0 and v.tempo==0)
		for i in 23:
			assert(rodar("vazamento",[v,100,1,esquiva])==0)
		assert(v.aviso=="Pressão alta! Esquive")
		assert(rodar("vazamento",[v,100,1,esquiva])==(0 if esquiva else 12))
	var ecos := estado()
	ecos.feitos = {"portao":true,"outra_sonar":true}
	assert("segundo coração" in str(rodar("premiar",[ecos.duplicate(true),"fim"])))
	for eco in tabela.assombros:
		ecos.feitos["outra_"+eco[0]] = true
		rodar("pistas",[ecos.feitos,[]])
	assert("8 de 8" in str(rodar("pistas",[ecos.feitos,[]])))
	assert("botas no bote" in str(rodar("premiar",[ecos,"fim"])))
	var turno := estado()
	for id in tabela.turno:
		assert(rodar("vestigio",[turno.feitos,id])==id)
		assert(rodar("premiar",[turno,id]).size()==2)
		assert(rodar("vestigio",[turno.feitos,id])=="corpo")
		assert(not rodar("premiar",[turno,id]))
	assert(turno.municao==6 and rodar("pistas",[turno.feitos,[]]).size()==6)
	turno.feitos.portao = true
	assert("capitania" in rodar("premiar",[turno,"fim"])[1])
	assert(rodar("desvios",[{}])==["telegrafo"])
	assert(rodar("desvios",[desvio.feitos])==[])
	assert(metodos.size() == 24)
	testar_campanha()
	regras = jogo.interacao
	testar_alvos(alvos)
	assert(metodos.size() == 27)
	arquivo.close()
	jogo.free()
	print("OK: progressao, recompensas unicas, consumo de chaves e pistas")
	quit()


func testar_alvos(alvos: Dictionary) -> void:
	var selecao := {}
	for lista in alvos.values():
		for a in lista:
			var r: float = a[3]
			for yaw in [0.0,0.9,PI,deg_to_rad(regras.half_angle)]:
				for d in [0.0,a[4],r,r+0.01]:
					rodar("begin",[selecao,yaw])
					rodar("offer",[selecao,0,d,0.0,r,a[4],a[5],a[6]>=0])
					if d > r:
						assert(selecao.selected == -1)
					if d <= a[4]:
						assert(selecao.selected == 0)
					rodar("inspect_object",[selecao,1,0.05,0.05])
					if d <= a[4]:
						assert(selecao.selected == 0)
	rodar("begin",[selecao,0.0])
	rodar("offer",[selecao,0,0.9,0.0,1.2,0.4,0,true])
	rodar("offer",[selecao,1,0.4,0.0,1.2,0.4,0,false])
	assert(selecao.selected == 1)
	rodar("offer",[selecao,2,0.8,0.0,1.2,0.4,1,false])
	rodar("offer",[selecao,3,0.1,0.0,1.2,0.4,0,true])
	assert(selecao.selected == 2)


var codec := preload("res://jogo/salvamento.gd").new()


func amostra(nome: String,args: Array) -> Dictionary:
	var antes := args.duplicate(true)
	var resultado: Dictionary = codec.callv(nome,args)
	assert(antes == args)
	arquivo.store_line(JSON.stringify([nome,antes,resultado,args],"",false,true))
	return resultado


func testar_campanha() -> void:
	var antigo := {"room":"galpao","x":3.3,"y":1.9,"yaw":20,"life":78,"ammo":3,"bag":["sinalizador"],
		"took":{"start":1,"0":1},"dead":{},"opened":false,"unlocked":false,"power":false,"time":12000}
	var d := amostra("ler",[antigo])
	assert(d.duracao == 12 and d.z == -1.9 and d.coletados == [0])
	antigo.tower = {"seen":{"atrio":1,"maquinas":true},"luz":true}
	antigo.opened = true
	antigo.power = true
	antigo.route = "vigia"
	for id in codec.perfil.antigos:
		antigo.dead[id] = [1.25,2.5,90.0]
	d = amostra("ler",[antigo])
	assert(d.mortos.size() == 18 and d.feitos.reles and d.feitos.armario and d.destino == "vigia")
	assert(is_equal_approx(d.mortos["corredor/Retorno"][2],PI/2))
	d.feitos.dreno_atrio = true
	d.feitos["corredor/Guarda1"] = true
	for sala in codec.perfil.salas:
		d.sala = sala
		d.visitados[sala] = true
		var s := amostra("para_c3d",[d])
		assert(s.dead == antigo.dead and s.bag == antigo.bag)
		var volta := amostra("do_c3d",[s,false])
		assert(volta == d)
		s.bag.clear()
		assert(d.itens.size() == 1)
	for invalido in [null,[],42,false,"teste",{},{"versao":2}]:
		assert(not amostra("ler",[invalido]))
	for campo in d.keys():
		for invalido in [null,[],{},true,"../fora",-1.5]:
			var copia := d.duplicate(true)
			copia[campo] = invalido
			amostra("ler",[copia])
	for erro in [{"vida":0},{"vida":101},{"municao":1.5},{"sala":"constructor"},{"mortos":{"galpao/Guarda1":[1,2]}},
			{"visitados":{"abc":true}},{"feitos":{"fim":true}},{"itens":["chave",{}]},{"coletados":[0,0]},
			{"destino":"../../"},{"x":999},{"duracao":-1},{"versao":3}]:
		var copia := d.duplicate(true)
		copia.merge(erro,true)
		assert(not amostra("ler",[copia]))
	for erro in [{"dead":{"corredor0":[1,2,null]}},{"tower":{"seen":[]}},{"time":false},{"visit":true},{"took":{"99":1}}]:
		var copia := antigo.duplicate(true)
		copia.merge(erro,true)
		assert(not amostra("ler",[copia]))
	assert(not codec.numero(INF) and not codec.numero(NAN))
