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
var recusou := ""


func ponto(p: Array) -> Vector2:
	return Vector2(p[0],p[1])


func registrar(config: Array, resultado: int, completo: bool) -> void:
	var p = mesa.prancha
	var lista: Array = p.comandos() if completo else []
	if completo:
		assert(lista.size()>20)
		quadros += 1
	var linha := [p.regra.id,config,resultado,p.painel.cursor,p.painel.rodas,lista]
	if saida:
		saida.store_line(JSON.stringify(linha))
	amostras += 1


func testar(id: String) -> void:
	mesa.abrir(id,dados)
	var p = mesa.prancha
	var d: Dictionary = p.painel.tela
	assert(d and not p.avisos)
	registrar([],0,true)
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
		registrar(config,0 if op == -6 else 1,i%13==2 or i%13==3)
	mesa.abrir(id,dados)
	p = mesa.prancha
	registrar([],0,true)
	var passos = dados.armario if id=="armario" else ROTAS[id]
	for j in len(passos):
		var i := int(passos[j])
		if d.discos:
			var botao: Array = d.pecas[j if i<=5 else j+3]
			for n in mini(i,10-i):
				mesa.tocar(ponto(botao))
				registrar([0,0,false,botao[0],botao[1]],1,true)
		else:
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
			for n in posmod(i-mesa.prancha.painel.cursor,d.pecas.size()):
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
	mesa.recusou.connect(func(dica: String): recusou = dica)
	for id in ROTAS:
		testar(id)
	mesa.abrir("canal",dados)
	mesa.tecla(KEY_E)
	assert(not ganhou and not mesa.visible and "sinais" in recusou)
	mesa.abrir("armario",dados)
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
	mesa.abrir("canal",dados)
	mesa.regra.segredo = "263"
	assert(mesa.prancha.exportar(mesa.regra).is_empty())
	if saida:
		saida.close()
	print("OK: 17 pranchas por toque e direcional, ",amostras," entradas, ",quadros," desenhos, validacao e recusa")
	quit()
