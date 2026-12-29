extends SceneTree
## Visita portas e interacoes reais. Posiciona a jogadora junto ao ponto, sem simular o percurso a pe.

const ROTAS = preload("mecanismos.gd").ROTAS
var jogo
var resolvidos := {}
var salas := {}
var cortes := 0
var arquivo := preload("res://jogo/arquivo.gd").new()
var caminho_save := "user://percurso-%s.json" % OS.get_process_id()


func verificar_gravacao() -> void:
	if jogo.fluxo.persistencia(jogo.modo,jogo.dalva.vida,jogo.feitos.has("fim")) != "gravar":
		return
	var dados: Dictionary = jogo.estado()
	assert(arquivo.gravar(caminho_save,dados,false),str(dados))
	var retomada := arquivo.ler(caminho_save)
	assert(retomada.sala == dados.sala and retomada.feitos == dados.feitos and retomada.municao == dados.municao)


func _initialize() -> void:
	executar.call_deferred()


func perto(p: Node3D) -> void:
	jogo.dalva.position = Vector3(p.position.x, 0, p.position.z)
	jogo.dalva.rotation.y = 0
	assert(jogo.proximo() == p, "%s/%s" % [jogo.sala.name, p.name])


func ir(nome: String) -> void:
	await perto(jogo.sala.get_node("Saidas/" + nome))
	jogo.comando(KEY_E)
	if nome == "maquinas" and jogo.mensagem:
		assert(jogo.mensagem == jogo.progressao.escotilha and "chave" not in jogo.mochila)
		assert(jogo.controle.sala == "corredor" and jogo.controle.visitados.has(nome))
		jogo.comando(KEY_E)
		jogo.comando(KEY_E)
	if jogo.transicao.ativa:
		await jogo.transicao.concluida
	assert(str(jogo.sala.name) == nome, "Bloqueio: " + jogo.mensagem)
	assert(not jogo.mensagem)
	if not salas.has(nome):
		salas[nome] = true
		for camera in jogo.sala.get_node("Cameras").get_children():
			camera.activate(jogo.sala._plate)
			cortes += 1
		jogo.sala.view = null
		jogo.sala.follow(jogo.dalva.position, jogo.variante())


func usar(nome: String) -> void:
	var p = jogo.sala.get_node("Pontos/" + nome)
	await perto(p)
	jogo.comando(KEY_E)
	if jogo.reboque:
		var cabo = jogo.reboque
		cabo.comando(0,5)
		for i in 30:
			cabo.comando(100,0)
		assert(cabo.modelo.s.fase=="erro" and not jogo.feitos.has("fim"))
		for i in 3:
			cabo.comando(0,2)
		cabo.comando(0,5)
		for i in 30:
			cabo.comando(100,0)
		assert(cabo.modelo.s.fase=="salvo")
		cabo.comando(0,5)
	if jogo.mesa.visible:
		var id: String = jogo.mesa.regra.id
		var passos = ROTAS[id]
		for j in len(passos):
			var indice := int(passos[j])
			var tela: Dictionary = jogo.mesa.prancha.painel.tela
			if tela.discos:
				var disco: Array = tela.pecas[j]
				for n in indice:
					jogo.mesa.tocar(Vector2(disco[0],disco[1]))
			else:
				var botao: Array = tela.pecas[indice]
				jogo.mesa.tocar(Vector2(botao[0],botao[1]))
		if jogo.mesa.regra.segredo:
			var abrir: Array = jogo.mesa.prancha.painel.tela.abrir
			jogo.mesa.tocar(Vector2(abrir[0],abrir[1]))
		assert(not jogo.mesa.visible and id in jogo.feitos, id)
		resolvidos[id] = true
		assert(jogo.mensagem)
	while jogo.mensagem and not jogo.transicao.ativa:
		jogo.comando(KEY_E)
	if nome == "maquinas" and jogo.mensagem:
		assert(jogo.mensagem == jogo.progressao.escotilha and "chave" not in jogo.mochila)
		assert(jogo.controle.sala == "corredor" and jogo.controle.visitados.has(nome))
		jogo.comando(KEY_E)
		jogo.comando(KEY_E)
	if jogo.transicao.ativa:
		await jogo.transicao.concluida


func executar() -> void:
	jogo = preload("res://jogo/salmoura.tscn").instantiate()
	root.add_child(jogo)
	jogo.guardar.connect(verificar_gravacao)
	await physics_frame
	await usar("bancada")
	assert(jogo.tem_arma() and jogo.municao == 8)
	await ir("corredor")
	await usar("quadro")
	await ir("alojamento")
	await usar("mesa")
	await usar("cama")
	await usar("beliche")
	assert("beliche" in jogo.feitos)
	await ir("corredor")
	await ir("galpao")
	await usar("armario")
	await ir("corredor")
	await ir("maquinas")
	await usar("painel")
	await usar("console")
	await ir("atrio")
	await usar("diario")
	await usar("cofre")
	await ir("arquivo")
	await usar("registro")
	await usar("cofre")
	await ir("cartas")
	await usar("rota")
	await usar("dobradura")
	assert("dobradura" in jogo.feitos)
	await usar("rumo")
	await ir("arquivo")
	await ir("atrio")
	await ir("oficina")
	await usar("tubos")
	await ir("bombas")
	assert(jogo.sala.variant == "alagada")
	await usar("tanques")
	assert(jogo.sala.variant == "")
	await ir("oficina")
	await ir("atrio")
	await ir("radio")
	await usar("sinal")
	await usar("canal")
	await ir("vigia")
	await usar("estrelas")
	await usar("lacre")
	await ir("lanterna")
	await usar("aneis")
	await usar("janela")
	assert("janela" in jogo.feitos)
	await usar("luz")
	assert(jogo.sala.get_node("Farol").visible)
	await ir("vigia")
	await ir("radio")
	await usar("canal")
	await ir("atrio")
	await usar("dreno_atrio")
	await ir("arquivo")
	await usar("dreno_arquivo")
	await ir("cartas")
	await usar("rumo")
	await ir("arquivo")
	await ir("atrio")
	await ir("oficina")
	await usar("tubos")
	await ir("atrio")
	await ir("maquinas")
	await usar("console")
	await ir("corredor")
	await usar("dreno_corredor")
	await ir("alojamento")
	await usar("bau")
	await usar("bau")
	await ir("corredor")
	await ir("galpao")
	await usar("portao")
	await usar("bote")
	assert(jogo.feitos.has("fim"))
	assert(arquivo.apagar(caminho_save) and arquivo.apagar(caminho_save+".bak"))
	assert(resolvidos.size() == 17 and salas.size() == 12 and cortes == 27)
	print("OK: GDScript ate o resgate, 12 salas, 27 cameras, 17 desafios e duas variantes das bombas")
	quit()
