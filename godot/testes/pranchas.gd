extends SceneTree
## Prova o desenho, a navegacao e o recorte das areas no pacote instalado.
const ROTAS = preload("mecanismos.gd").ROTAS
const Regra = preload("res://jogo/mecanismo.gd")
var dados: Dictionary
var saida: FileAccess
var amostras := 0
var quadros := 0
var mesa
var ganhou := ""


func ponto(p: Array) -> Vector2:
	return Vector2(p[0],p[1])


func registrar(config: Array, resultado: int, completo: bool) -> void:
	var p = mesa.prancha
	var lista: Array = p.comandos() if completo else []
	if completo:
		assert(lista.size()>20)
		quadros += 1
	var linha := [p.regra.id,config,resultado,p.painel.cursor,p.painel.rodas,lista,p.painel.anotacao]
	if saida:
		saida.store_line(JSON.stringify(linha))
	amostras += 1


func varrer(j: int) -> void:
	var ms: int = dados.sal.alvos[j]
	while ms>0:
		var dt := mini(ms,60)
		mesa.regra.avancar(dt)
		registrar([0,0,false,-1,-1,dt],0,true)
		ms -= dt


func testar(id: String) -> void:
	mesa.abrir(id,dados)
	var p = mesa.prancha
	var d: Dictionary = p.painel.tela
	assert(d and not p.avisos)
	registrar([],0,true)
	if id=="pulso" or id in dados.correio.ciclos:
		# Tempo e entrada no mesmo quadro, inclusive na troca de canal.
		var dt: int = dados.sal.alvos[0] if id=="pulso" else dados.correio.ciclos[id].ends[0]
		p.regra.avancar(dt)
		p.tecla(KEY_E if id=="pulso" else KEY_RIGHT)
		registrar([0 if id=="pulso" else 1,0,id=="pulso",-1,-1,dt],1,true)
		mesa.abrir(id,dados)
		p = mesa.prancha
		registrar([],0,true)
	if id in dados.correio.ciclos:
		var anterior := 0
		for t in dados.correio.ciclos[id].ends:
			var canal: int = p.regra.a[1]
			var dt: int = t-anterior
			p.regra.avancar(dt)
			registrar([0,0,false,-1,-1,dt],0,canal!=p.regra.a[1])
			anterior = t
	for indice in d.pecas.size():
		var pos: Array = d.pecas[indice]
		var x: int = pos[0]-(pos[2]>>1)
		var y: int = pos[1]-(pos[3]>>1)
		assert(p.painel.dentro(pos,x,y))
		assert(not p.painel.dentro(pos,x+pos[2],y))
		assert(not p.painel.dentro(pos,x,y+pos[3]))
	# Percorre o cursor nas quatro direcoes e volta ao inicio. Exercita acao, desfazer e reiniciar.
	for i in 260:
		var v: Vector2i = Regra.VETORES[(i>>1)%4]
		var config := [v.x,v.y,false,-1,-1]
		if i%13==1:
			config = [0,0,false,-1,-1]
		elif not d.discos and i%13 in [2,3,4]:
			var pos: Array = d.pecas[p.painel.cursor] if i%13==2 else d.desfazer if i%13==3 else d.reiniciar
			config = [0,0,false,pos[0],pos[1]]
		var op: int = p.painel.agir.callv(config)
		p.jogar(op)
		# Uma sonda pode encontrar a boia durante o teste de navegação.
		registrar(config,2 if ganhou else 0 if op == -6 else 1,i%13==2 or i%13==3)
		if ganhou:
			assert(ganhou==id)
			ganhou = ""
			mesa.abrir(id,dados)
			p = mesa.prancha
			registrar([],0,true)
	mesa.abrir(id,dados)
	p = mesa.prancha
	registrar([],0,true)
	var passos = preload("mecanismos.gd").solucao(id,dados)
	for j in len(passos):
		var i := int(passos[j])
		if d.discos:
			var botao: Array = d.pecas[j if i<=5 else j+3]
			for n in mini(i,10-i):
				mesa.tocar(ponto(botao))
				registrar([0,0,false,botao[0],botao[1]],1,true)
		else:
			if id=="pulso":
				varrer(j)
			var botao: Array = d.pecas[i]
			mesa.tocar(ponto(botao))
			registrar([0,0,false,botao[0],botao[1]],2 if j==len(passos)-1 else 1,true)
	if d.discos:
		mesa.tecla(KEY_E)
		registrar([0,0,true,-1,-1],2,false)
	assert(ganhou==id and not mesa.visible,id)
	ganhou = ""
	mesa.abrir(id,dados)
	mesa.tocar(ponto(d.voltar))
	assert(not mesa.visible and not ganhou)
	# Mesmo percurso sem toque, com as teclas encaminhadas pelo direcional.
	mesa.abrir(id,dados)
	registrar([],0,true)
	for j in len(passos):
		var i := int(passos[j])
		if d.discos:
			for n in i:
				mesa.tecla(KEY_UP)
				registrar([0,-1,false,-1,-1],1,false)
			mesa.tecla(KEY_RIGHT)
			registrar([1,0,false,-1,-1],1,true)
		else:
			if id=="pulso":
				varrer(j)
			var colunas: int = d.passo if d.passo>1 else d.pecas.size()
			while int(i/float(colunas)) != int(mesa.prancha.painel.cursor/float(colunas)):
				mesa.tecla(KEY_DOWN)
				registrar([0,1,false,-1,-1],1,false)
			for n in posmod(i-mesa.prancha.painel.cursor,colunas):
				mesa.tecla(KEY_RIGHT)
				registrar([1,0,false,-1,-1],1,false)
			mesa.tecla(KEY_E)
			registrar([0,0,true,-1,-1],2 if j==len(passos)-1 else 1,true)
	if d.discos:
		mesa.tocar(ponto(d.abrir))
		registrar([0,0,false,d.abrir[0],d.abrir[1]],2,false)
	assert(ganhou==id and not mesa.visible,id)
	ganhou = ""


func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	dados = preload("res://jogo/torre.tres").dados()
	var erro: String = load("res://jogo/progressao.tres").duplicate(true).configurar(dados)
	assert(not erro)
	if OS.get_cmdline_user_args():
		saida = FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.WRITE)
		assert(saida)
	mesa = preload("res://interface/mesa.tscn").instantiate()
	root.add_child(mesa)
	mesa.resolvido.connect(func(id: String): ganhou = id)
	for id in ROTAS:
		testar(id)
	for id in ["socorro","cofre","lacre","guincho","canal","armario","rumo"]:
		var nota: String = dados.rumos if id=="rumo" else dados.armario if id=="armario" else dados.locks[id][1]
		mesa.abrir(id,dados,nota)
		registrar([],0,true)
		assert(mesa.prancha.comandos().any(func(c): return c[0]==3 and nota in c[3]))
		if id!="rumo":
			mesa.tecla(KEY_UP)
			registrar([0,-1,false,-1,-1],1,true)
			mesa.tecla(KEY_E)
			registrar([0,0,true,-1,-1],1,true)
			assert(not ganhou and mesa.visible and mesa.regra.erro and mesa.prancha.painel.rodas[0]==1)
			mesa.tecla(KEY_DOWN)
			registrar([0,1,false,-1,-1],1,true)
			assert(not mesa.regra.erro)
		mesa.tecla(KEY_ESCAPE)
		assert(not mesa.visible)
	mesa.abrir("armario",dados)
	var ensaio = mesa.prancha
	for tecla in [KEY_E, KEY_SPACE, KEY_ENTER, KEY_R]:
		ensaio.venceu = true
		ensaio.tecla(KEY_7)
		ensaio.tecla(KEY_RIGHT)
		assert(ensaio.painel.cursor==0 and ensaio.painel.rodas==[0,0,0])
		ensaio.tecla(tecla)
		assert(not ensaio.venceu)
	for c in dados.armario:
		mesa.tecla(KEY_0+int(c))
	mesa.tecla(KEY_ENTER)
	assert(ganhou=="armario")
	for id in ["otica","tubos","reles","armario","estrelas"]:
		mesa.abrir(id,dados)
		var p = mesa.prancha
		var botao := p.get_child(0) as Control
		botao.position = p.get_node("Voltar").position
		assert(p.exportar(p.regra).is_empty() and p.avisos)
		botao.visible = false
		assert(p.exportar(p.regra).is_empty())
	mesa.abrir("cristais",dados)
	var grade = mesa.prancha.get_node("Grade")
	var erros := PackedStringArray()
	var rects: Array = grade.areas(Rect2(104,132,264,264),erros)
	assert(erros.is_empty() and rects.front()==[137,165,62,62] and rects.back()==[335,363,62,62])
	grade.cells = Vector2i(2,8)
	assert(mesa.prancha.exportar(mesa.regra).is_empty())
	grade.cells = Vector2i(4,4)
	grade.inset = 32
	assert(mesa.prancha.exportar(mesa.regra).is_empty())
	mesa.abrir("canal",dados)
	mesa.regra.segredo = "263"
	assert(mesa.prancha.exportar(mesa.regra).is_empty())
	if saida:
		saida.close()
	print("OK: 36 pranchas por toque e direcional, ",amostras," entradas, ",quadros," desenhos, validacao e recusa")
	quit()
