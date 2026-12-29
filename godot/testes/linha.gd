extends SceneTree
## Procura uma trajetoria com carta em cada trecho, inclusive apos edicoes.
var arquivo: FileAccess
var modelo
var quadros := 0
var amostras := 0
var limite := 0


func gravar(linha: Array) -> void:
	if arquivo:
		arquivo.store_line(JSON.stringify(linha,"",false,true))


func mover(ms: int, op: int) -> void:
	var mudou: bool = modelo.passo(ms,op)
	var desenho := []
	if mudou and (op==5 or modelo.s.fase!="voo" or amostras%11==0):
		modelo.comandos = []
		modelo.desenhar()
		desenho = modelo.comandos
		limite = maxi(limite,desenho.size())
		quadros += 1
	gravar([1,ms,op,modelo.s,desenho])
	amostras += 1


func solucao(i: int) -> Vector2i:
	var prova := preload("res://linha/cabo.gd").new()
	prova.rotas = modelo.rotas
	for h in range(700,249,-25):
		for f in range(300,801,25):
			prova.iniciar(i)
			prova.s.forca = f
			prova.s.altura = h
			prova.passo(0,5)
			while prova.s.fase=="voo":
				prova.passo(100,0)
			if prova.s.fase=="salvo" and prova.s.marca:
				return Vector2i(f,h)
	return Vector2i.ZERO


func ajustar(par: Vector2i) -> void:
	while modelo.s.forca!=par.x:
		mover(0,1 if modelo.s.forca>par.x else 2)
	while modelo.s.altura!=par.y:
		mover(0,3 if modelo.s.altura>par.y else 4)


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args:
		arquivo = FileAccess.open(args[0],FileAccess.WRITE)
	var cena := preload("res://linha/linha.tscn").instantiate()
	root.add_child(cena)
	await process_frame
	modelo = cena.modelo
	assert(modelo.rotas and modelo.s.i==0)
	for x in range(0,1024,4):
		for y in [11,12,71,72,300,517,518,524,552,588,589]:
			gravar([0,x,y,modelo.alvo(x,y)])
	for x in range(1024):
		for y in [36,550]:
			gravar([0,x,y,modelo.alvo(x,y)])
	var total := 0
	var saltos := 0
	var tempos := [11,22,33,100,16,1,50]
	for i in modelo.rotas.size():
		var d: Dictionary = modelo.rotas[i]
		total += d.pessoas
		var par := solucao(i)
		assert(par!=Vector2i.ZERO,"Sem rota com carta: "+d.titulo)
		if i==0:
			ajustar(Vector2i(300,250))
			mover(0,5)
			while modelo.s.fase=="voo":
				mover(60,0)
			assert(modelo.s.fase=="erro" and modelo.s.vidas==0)
		ajustar(par)
		mover(0,5)
		while modelo.s.fase=="voo":
			mover(tempos[amostras%tempos.size()],0)
		assert(modelo.s.fase=="salvo" and modelo.s.selos==i+1 and modelo.s.vidas==total)
		saltos += modelo.s.saltos
		mover(0,5)
	assert(modelo.s.fase=="fim")
	mover(0,1)
	assert(modelo.s.folha==modelo.rotas.size()-1)
	mover(0,2)
	assert(modelo.s.folha==0)
	mover(0,5)
	assert(modelo.s.tiros==0 and modelo.s.vidas==0 and modelo.s.i==0)
	assert(limite<=260)
	if arquivo:
		arquivo.close()
	cena.queue_free()
	await process_frame
	var partida = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(partida)
	partida.feitos.portao = true
	partida.embarcar()
	for tecla in [KEY_RIGHT,KEY_UP,KEY_ESCAPE]:
		var evento := InputEventKey.new()
		evento.keycode = tecla
		evento.physical_keycode = tecla
		evento.pressed = true
		root.push_input(evento)
		evento.pressed = false
		root.push_input(evento)
		if tecla==KEY_UP:
			assert(partida.reboque.modelo.s.altura==525 and partida.reboque.modelo.s.forca==450)
	assert(not partida.reboque and not partida.feitos.has("fim"))
	partida.queue_free()
	await process_frame
	print("OK: Linha de Vida, ",total," pessoas, ",modelo.rotas.size()," cartas, ",saltos," rebotes, ",amostras," passos, ",quadros," quadros, maximo de ",limite," comandos")
	quit()
