extends SceneTree
## Compara operacoes de desenho, toque, direcional e camera nos dois ambientes.
const Pagina = preload("res://interface/pagina.gd")
var arte := Pagina.Folhas.new()
var telas := {}
var arquivo: FileAccess
var amostras := 0


func registrar(linha: Array) -> void:
	if arquivo:
		arquivo.store_line(JSON.stringify(linha,"",false,true))
	amostras += 1


func desenhar(nome: String, s: Dictionary) -> void:
	arte.r = telas[nome]
	arte.exibir(nome,s)
	assert(arte.comandos.size()>=8)
	registrar(["desenho",nome,s,arte.comandos])


func gestos(mar: bool) -> void:
	var orbita := preload("res://interface/inspecao.gd").new()
	arte.r = telas.Pertences
	orbita.configurar(arte.c,mar,arte.miniatura())
	var ondas := 0
	for i in range(130):
		var dedos := []
		if i<65:
			dedos = [[1,660,280]]
		elif i<92:
			dedos = [[2,620+i,290-i*2]]
		elif i<108:
			dedos = [[2,620,170],[4,640+(i-92)*10,170]]
		elif i<120:
			dedos = [[4,720,200]]
		var onda := orbita.atualizar(dedos,30) and mar
		if onda:
			ondas += 1
		registrar(["orbita",mar,i,dedos,orbita.posicao(),orbita.alvo,arte.c.focal,onda])
	assert(ondas==(1 if mar else 0))


func sessao(fluxo: Resource) -> void:
	for b in 16:
		var a := [bool(b&1),bool(b&2),bool(b&4),bool(b&8)]
		var acao: String = fluxo.callv("acao_treino",a)
		assert((acao=="MENU") == a[0])
		registrar(["sessao","acao_treino",a,acao])
		registrar(["sessao","dica_treino",[acao,a[3]],fluxo.dica_treino(acao,a[3])])
	for i in range(-1,6):
		for b in 16:
			var args := [i,bool(b&1),bool(b&2),bool(b&4),bool(b&8)]
			registrar(["sessao","selecionar",args,fluxo.callv("selecionar",args)])
	for modo in ["campanha","visita","treino","ensaio"]:
		for b in 8:
			var args := [modo,bool(b&1),bool(b&2),bool(b&4)]
			registrar(["sessao","apos_resultado",args,fluxo.callv("apos_resultado",args)])
		for hp in [0,1,100]:
			for fim in [true,false]:
				registrar(["sessao","persistencia",[modo,hp,fim],fluxo.persistencia(modo,hp,fim)])
				registrar(["sessao","resumo",[modo,fim,hp,76.25,12,5],fluxo.resumo(modo,fim,hp,76.25,12,5)])
	for tela in ["itens","pistas","mapa","bilhete"]:
		for via in [true,false]:
			registrar(["sessao","anterior",[tela,via],fluxo.anterior(tela,via)])
	registrar(["sessao","paginas",[],fluxo.paginas()])
	for tipo in ["porta","entrada","fim","morte"]:
		for ms in [16,22,73,10000]:
			var s := {}
			fluxo.iniciar(s,tipo)
			var trocas := 0
			for i in 600:
				var evento: String = fluxo.avancar(s,ms)
				registrar(["corte",tipo,i,ms,evento,s.brilho,s.ativo])
				assert(s.brilho >= 0.0 and s.brilho <= 1.0)
				if evento == "trocar":
					trocas += 1
					assert(s.brilho == 0.0)
				if not s.ativo:
					assert(evento == "concluir" and fluxo.avancar(s,ms) == "")
					break
			assert(not s.ativo and trocas == int(tipo=="porta"))


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args:
		arquivo = FileAccess.open(args[0],FileAccess.WRITE)
		assert(arquivo)
	var autor := Pagina.Autor.new()
	for chave in Pagina.MINIMOS:
		telas[chave] = Pagina.carregar(chave,autor)
		var cena = load("res://interface/telas/%s.tscn" % chave).instantiate()
		var filhos = cena.get_children()
		filhos[0].position = filhos[1].position
		var teste := Pagina.Autor.new()
		cena.exportar(teste)
		assert(teste.errors.size()>0)
		cena.free()
	assert(autor.errors.is_empty(),str(autor.errors))
	arte.c = Pagina.CATALOGO.dados()
	var perfil = preload("res://jogo/progressao.tres").duplicate(true)
	var tabela = preload("res://jogo/torre.tres").dados()
	assert(not perfil.configurar(tabela))
	var s := {"salvo":false,"indice":0,"confirmar":false,"sala":"GALPÃO","vida":45,"aviso":"","caixa":telas.Confirmacao}
	arte.r = telas.Menu
	var novo: Array = telas.Menu.Novo
	assert(arte.alvo_menu(s,novo[0]+1,novo[1]+1)==0)
	s.salvo = true
	assert(arte.alvo_menu(s,novo[0]+1,novo[1]+1)==1)
	s.salvo = false
	var original: Array = telas.Menu.Jogar
	telas.Menu.Jogar = [original[0]+10,original[1],original[2],original[3]]
	assert(arte.alvo_menu(s,novo[0]+1,novo[1]+1)==-1)
	telas.Menu.Jogar = original
	for caso in 3:
		s.salvo = caso!=0
		s.confirmar = caso==2
		for i in (2 if s.confirmar else 5):
			if i==1 and not s.salvo:
				continue
			s.indice = i
			desenhar("Menu",s)
			for d in [Vector2i.UP,Vector2i.DOWN,Vector2i.LEFT,Vector2i.RIGHT]:
				registrar(["direcao",s,d.x,d.y,arte.navegar(s,d.x,d.y)])
		for x in range(0,1025,26):
			for y in range(0,601,22):
				registrar(["menu",s,x,y,arte.alvo_menu(s,x,y)])
		for b in (telas.Confirmacao if s.confirmar else telas.Menu).values():
			for x in [b[0]-1,b[0],b[0]+b[2]-1,b[0]+b[2]]:
				for y in [b[1]-1,b[1],b[1]+b[3]-1,b[1]+b[3]]:
					registrar(["menu",s,x,y,arte.alvo_menu(s,x,y)])
	var itens: Array = arte.c.nomes.keys()
	s = {"itens":[],"mochila":[],"indice":0,"vida":33,"municao":17,"treino":false,"bilhete":perfil.bilhete}
	desenhar("Pertences",s)
	s.itens = itens
	s.mochila = itens+["cantil"]
	for i in itens.size():
		s.indice = i
		s.treino = i%2==0
		desenhar("Pertences",s)
		registrar(["item",s,-1,-1,true,arte.acao_item(s,-1,-1,true)])
		for x in range(40,1024,80):
			for y in range(102,600,29):
				registrar(["item",s,x,y,false,arte.acao_item(s,x,y,false)])
	desenhar("Leitura",s)
	desenhar("Quadro",{"mares":perfil.mares})
	var feitos := {"quadro":true,"estrelas":true,"lastro":true}
	for chave in tabela.notes:
		feitos[chave] = true
	var lista: Array = perfil.pistas(feitos,itens)
	for i in lista.size():
		desenhar("Pistas",{"indice":i,"nota":lista[i],"total":lista.size()})
	for v in [true,false]:
		desenhar("Resultado",{"venceu":v,"campanha":v,"tempo":3671,"vida":55,"salas":12,"criaturas":8})
		gestos(v)
	var jogo := preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child.call_deferred(jogo)
	await process_frame
	sessao(jogo.fluxo)
	var mapa = jogo.caderno.mapa
	telas.Mapa = mapa.dados
	var nomes := {}
	for id in mapa.salas:
		nomes[id] = mapa.salas[id].title
	desenhar("Mapa",{"sala":"galpao","nomes":nomes,"rota":["corredor","maquinas"],"destino":"maquinas",
		"cursor":"maquinas","visitados":{"galpao":true},"placas":perfil.placas(feitos),"objetivo":""})
	jogo.queue_free()
	if arquivo:
		arquivo.close()
	print("OK: ",amostras," casos de sessao, telas, desenho, toque, giro, onda e pinca")
	quit()
