extends Control

const Sessao = preload("res://jogo/sessao.tres")
const PARTIDA = preload("res://jogo/salmoura.tscn")
const Pagina = preload("pagina.gd")
var caixa := Pagina.carregar("Confirmacao",Pagina.Autor.new())
@export var arquivo := "user://campanha.json"
@onready var menu := $Menu
var disco := preload("res://jogo/arquivo.gd").new()
var salvo := {}
var jogo
var sala_salva := ""
var indice := 0
var confirmar := false
var aviso := ""
var desfecho := {}
var entrada := preload("res://jogo/entrada.gd").new()


func _ready() -> void:
	get_window().focus_exited.connect(entrada.limpar)
	Input.joy_connection_changed.connect(_conexao)
	salvo = disco.ler(arquivo,true)
	if salvo.has("invalido"):
		aviso = "Versão de campanha incompatível."
	elif not salvo and (FileAccess.file_exists(arquivo) or FileAccess.file_exists(arquivo+".bak")):
		salvo = disco.ler(arquivo+".bak")
		if salvo:
			aviso = "Campanha recuperada da cópia anterior."
		else:
			aviso = "Não foi possível ler a campanha."
			salvo = {"invalido":true}
	atualizar()


func _conexao(id: int, ligado: bool) -> void:
	if not ligado and id == entrada.pad.device:
		entrada.limpar()


func campanha_valida(dados: Dictionary) -> bool:
	return disco.regras.valida(dados)


func atualizar() -> void:
	indice = 0
	sala_salva = ""
	if salvo.has("sala"):
		var sala := (load("res://salas/%s.tscn" % salvo.sala) as PackedScene).instantiate()
		sala_salva = sala.title
		sala.free()
	menu.visible = desfecho.is_empty()
	$Resultado.visible = not desfecho.is_empty()
	if desfecho:
		$Resultado.mostrar(desfecho)
	else:
		menu.mostrar(estado())


func estado() -> Dictionary:
	return {"salvo":salvo.has("sala"),"sala":sala_salva,
		"vida":salvo.get("vida",100),"indice":indice,"aviso":aviso,"confirmar":confirmar,"caixa":caixa}


func salvar(nova := false) -> void:
	if not jogo or jogo.erro_configuracao:
		return
	var operacao: String = jogo.fluxo.persistencia(jogo.modo,jogo.dalva.vida,jogo.feitos.has("fim"))
	if not operacao:
		return
	if operacao == "apagar":
		if disco.apagar(arquivo+".bak") and disco.apagar(arquivo):
			salvo = {}
			aviso = ""
		else:
			aviso = "Falha ao apagar a campanha."
		return
	var dados: Dictionary = jogo.estado()
	if disco.gravar(arquivo,dados,nova):
		salvo = dados
		aviso = ""
	elif campanha_valida(dados):
		salvo = dados
		aviso = "Só em memória. Não feche o jogo."
		jogo.mensagem = aviso
	else:
		aviso = "Dados inválidos. Gravação preservada."
		jogo.mensagem = aviso


func iniciar(modo: String, dados := {}) -> void:
	entrada.limpar()
	confirmar = false
	jogo = PARTIDA.instantiate()
	jogo.modo = modo
	jogo.retomada = dados
	jogo.guardar.connect(salvar)
	jogo.voltar.connect(encerrar)
	$Panorama.hide()
	menu.hide()
	add_child(jogo)
	if jogo.erro_configuracao:
		aviso = jogo.erro_configuracao
		encerrar()
		return
	if modo == "campanha" and dados.is_empty():
		jogo.mostrar_paginas(jogo.fluxo.paginas())
		salvar(true)
	jogo.transicao.iniciar(jogo.fluxo,"entrada")


func encerrar() -> void:
	get_viewport().set_input_as_handled()
	if jogo.feitos.has("fim"):
		desfecho = jogo.resumo(true)
	salvar()
	jogo.queue_free()
	jogo = null
	$Panorama.show()
	menu.show()
	atualizar()


func escolher(voltar := false) -> void:
	get_viewport().set_input_as_handled()
	var acao := Sessao.selecionar(indice,confirmar,salvo.has("sala"),salvo.has("invalido"),voltar)
	if desfecho:
		acao = "titulo"
	match acao:
		"titulo", "confirmar":
			desfecho.clear()
			confirmar = acao == "confirmar"
			atualizar()
		"nova":
			iniciar("campanha")
		"continuar":
			iniciar("campanha",salvo.duplicate(true))
		"visita", "treino":
			iniciar(acao)
		"sair":
			get_tree().quit()


func _input(event: InputEvent) -> void:
	if jogo:
		return
	var clique: bool = (event is InputEventScreenTouch and event.pressed) or (
		event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT and event.device != -1)
	var tecla := entrada.comando(event,"titulo")
	if tecla in [KEY_ESCAPE,KEY_BACKSPACE]:
		escolher(true)
	elif tecla == KEY_E:
		escolher()
	elif desfecho:
		if clique:
			escolher()
	elif clique or event is InputEventMouseMotion:
		var pos: Vector2 = event.position
		var alvo: int = menu.arte.alvo_menu(estado(),int(pos.x),int(pos.y))
		if alvo == 4 and confirmar:
			if clique:
				escolher(true)
		elif alvo >= 0:
			indice = alvo
			menu.mostrar(estado())
			if clique:
				escolher()
		elif clique:
			$Panorama.tocar(pos)
	elif not confirmar and tecla in [KEY_M,KEY_I]:
		indice = 3 if tecla == KEY_M else 2
		escolher()
	else:
		var dx := int(tecla == KEY_RIGHT)-int(tecla == KEY_LEFT)
		var dy := int(tecla == KEY_DOWN)-int(tecla == KEY_UP)
		if dx or dy:
			indice = menu.arte.navegar(estado(),dx,dy)
			menu.mostrar(estado())
