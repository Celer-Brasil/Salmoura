extends Control

signal guardar
signal voltar

const Sessao = preload("sessao.gd")
const Interacao = preload("res://addons/c3d_fixed/targeting.gd")
@export var interacao: Interacao
@export var fluxo: Sessao
@onready var transicao := $Transicao
var passagem := {}
var reboque
var registro: Marker3D
var outra := preload("outra.gd").new()
var tensao := {}
var corrida_audivel := false
var pressao := {"tempo":0.0,"aviso":""}
var sirene: OmniLight3D
var espuma: Node3D
var paginas: Array = []
const Acoes = preload("acoes.gd")
const Progressao = preload("progressao.gd")
@export var acoes: Acoes
@export var progressao: Progressao
var modo := "campanha"
var duracao := 0.0
var retomada := {}
var ensaio := ""
var destino_rota := ""
@export var inicio := Vector3(3.3, 0.0, -1.9)
@export var angulo_inicial := 20.0
@export_group("Fotografia")
## Graduação do fundo e das luzes de cena. Preserva sinais, disparos e interface.
@export_range(0.0,1.0,0.01) var penumbra := 0.85
@export_group("Ensaio de sala")
## F6 e ensaio remoto apos o acendimento, com os encontros da volta e vazamentos.
@export var ensaiar_ressaca := false
@export_range(0,99) var carga_ensaio := 48
@export var itens_ensaio: Array[String] = ["sinalizador","cantil","chave","ferro","cobre","vidro","torre","volante","fusivel"]
@export_group("")
@onready var dalva = $Janela/Mundo/Dalva
@onready var caderno = $Caderno
@onready var efeitos = $Efeitos
@onready var sinalizador := $Janela/Mundo/Dalva/Sinalizador
@onready var mesa = $Mesa
var campanha
@onready var painel = $Painel
@onready var salas = $Janela/Mundo/Salas
var sala
var controle := {}
var inimigos := []
var luzes_sombra := []
const Lanterna = preload("res://efeitos/lanterna.gd")
var lanterna: Lanterna
var ofuscada: Node3D
var pausa := 0.0
var contragolpe := 0.0
var falha := {"fase":0.0}
var mortos := {}
var mensagem := ""
var mira := false
var entrada := preload("entrada.gd").new()
var dedo_mira := -1
var municao := 0
var mira_alvo := {}
var disparo := {"ate":-1.0,"pronto":0.0}
var mochila: Array[String] = []
var coletados := {}
var feitos := {}
var visitados := {}
var indicios := {}
var giro := 0.0
var alvos: Array[Node] = []
var papeis := {}
var selecao := {}
var saida_proxima: Marker3D
var toque := Vector2.ZERO
var dedo := -1
var torre: Dictionary
var erro_configuracao := ""
var apoio := {"clipe":"", "fase":-1}


func _ready() -> void:
	get_window().focus_exited.connect(limpar_entrada)
	Input.joy_connection_changed.connect(conexao)
	torre = preload("res://jogo/torre.tres").dados()
	progressao = progressao.duplicate(true)
	var erros := PackedStringArray()
	acoes = acoes.duplicate()
	acoes.marcas = preload("animacoes.gd").ler(erros)
	erro_configuracao = "\n".join(erros) if erros else progressao.configurar(torre)
	if erro_configuracao:
		push_error(erro_configuracao)
		set_physics_process(false)
		set_process_input(false)
		return
	dalva.regras = acoes
	lanterna = Lanterna.new(dalva,sinalizador.resposta)
	efeitos.resposta = sinalizador.resposta
	transicao.trocar.connect(trocar_sala)
	transicao.concluida.connect(concluir)
	painel.jogo = self
	campanha = preload("campanha.gd").new(self)
	mesa.resolvido.connect(resolver)
	mesa.pulso.connect(efeitos.painel)
	if retomada and not ensaio:
		restaurar(retomada)
	elif ensaio or modo in ["visita","treino"]:
		if ensaio:
			voltar.connect(get_tree().quit)
		var sessao := ensaio_sala(ensaio,torre) if ensaio else progressao.preparar_modo(modo)
		mochila.assign(sessao.itens)
		municao = sessao.municao
		feitos = sessao.feitos
		visitados = sessao.visitados
		for i in sessao.coletados:
			coletados[i] = true
		entrar(sessao.sala,Vector3(sessao.posicao[0],0,-sessao.posicao[1]),sessao.angulo)
		mensagem = sessao.aviso
		if ensaio:
			print("Ensaio C3D: ",sala.name," / ",sala.view.name)
	else:
		entrar("galpao", inicio, angulo_inicial)
	controle = estado()
	guardar.connect(registrar)


func preview_room(id: StringName) -> void:
	ensaio = str(id)
	modo = "ensaio"


## F6 e o exportador usam a mesma chegada e o mesmo equipamento.
func ensaio_sala(destino: String, tabela: Dictionary) -> Dictionary:
	var pos := inicio
	var angulo := angulo_inicial
	if destino != "galpao":
		for id in tabela.rooms:
			var vizinha := (load("res://salas/%s.tscn" % id) as PackedScene).instantiate()
			var entrada := vizinha.get_node_or_null("Saidas/" + destino)
			if entrada:
				pos = entrada.spawn
				angulo = entrada.heading
				vizinha.free()
				break
			vizinha.free()
	var marcos := {}
	if destino in tabela.wings:
		marcos = {"armario":true, "reles":true, "otica":true}
	if destino in ["radio","vigia","lanterna"]:
		marcos.tanques = true
	# F6 preserva as bancadas da sala escolhida e libera as portas de volta.
	if destino in ["aquario","cupula","fundicao","estufa","telegrafo"]:
		marcos.amarras = true
		marcos.carga = true
	if destino in ["cupula","telegrafo"]:
		marcos.cardume = true
		marcos.mergulho = true
	if destino in ["estufa","telegrafo"]:
		marcos.liga = true
		marcos.malho = true
	if destino=="telegrafo":
		marcos.viveiro = true
		marcos.enxerto = true
		marcos.orbita = true
		marcos.sextante = true
	if destino=="cripta":
		marcos.velas = true
	if destino in ["velorio","cripta"]:
		marcos.dobre = true
	if destino in ["sinos","velorio","cripta"]:
		marcos.pulso = true
		marcos.ecos = true
	if destino in ["sonar","sinos","velorio","cripta"]:
		marcos.cristais = true
		marcos.mosaico = true
	if ensaiar_ressaca:
		marcos.luz = true
		marcos.reles = true
		marcos.otica = true
		marcos.armario = true
		marcos.tanques = true
	return {"sala":destino,"posicao":[pos.x,-pos.z],"angulo":angulo,"itens":itens_ensaio.duplicate(),
		"municao":carga_ensaio,"feitos":marcos,"visitados":{},"coletados":[0],"aviso":""}


func registrar() -> void:
	if dalva.vida > 0:
		controle = estado()


func estado() -> Dictionary:
	return {"versao":1, "duracao":duracao, "vida":dalva.vida, "sala":str(sala.name), "x":dalva.position.x, "z":dalva.position.z,
		"angulo":dalva.rotation_degrees.y, "itens":mochila.duplicate(), "municao":municao,
		"coletados":coletados.keys(), "feitos":feitos.duplicate(), "visitados":visitados.duplicate(),
		"mortos":mortos.duplicate(true), "destino":destino_rota}


func restaurar(dados: Dictionary) -> void:
	duracao = dados.get("duracao",0.0)
	dalva.vida = int(dados.vida)
	mochila.assign(dados.itens)
	municao = int(dados.municao)
	coletados.clear()
	for i in dados.coletados:
		coletados[int(i)] = true
	feitos = dados.feitos.duplicate()
	visitados = dados.visitados.duplicate()
	mortos = dados.mortos.duplicate(true)
	destino_rota = dados.get("destino","")
	entrar(dados.sala,Vector3(dados.x,0,dados.z),dados.angulo)


func resolver(id: String) -> void:
	if id == "tanques":
		efeitos.limpar()
		sinalizador.drenar()
	if modo == "treino":
		efeitos.tocar("mecanismo")
		feitos[id] = true
		mensagem = "Relés ligados. Use ação para alinhar os espelhos." if id == "reles" else "Treino concluído. Use Sair para voltar ao menu."
	else:
		campanha.premiar(id)
		guardar.emit()


func atravessar(porta: Marker3D) -> void:
	passagem = {"sala":str(porta.destination),"pos":porta.spawn,"angulo":porta.heading}
	efeitos.tocar("porta")
	transicao.iniciar(fluxo,"porta")


func trocar_sala() -> void:
	entrar(passagem.sala,passagem.pos,passagem.angulo)
	passagem.clear()
	atualizar_painel()
	guardar.emit()


func concluir(tipo: String) -> void:
	if tipo == "morte":
		$Resultado.mostrar(resumo(false))
		$Resultado.show()
		mensagem = "Dalva caiu."
	elif tipo == "fim":
		voltar.emit()


## A mesma exposição acompanha os modelos em todas as câmeras da sala.
## Aplicar uma vez, na instância nova, depois de assinar as luzes originais do bake.
func iluminar_modelos(ambiente: Color, lampadas: Array) -> Color:
	var ceu := ambiente.lerp(Color(0.23,0.32,0.43),0.45)
	var difusa := ceu * lerpf(1.28,0.79,penumbra)
	for lampada in lampadas:
		var cor: Color = lampada.light_color
		lampada.light_color = cor.lerp(Color(cor.get_luminance(),cor.get_luminance(),cor.get_luminance()),0.24*penumbra)
		lampada.light_energy *= lerpf(1.0,0.30,penumbra)
	return Color(difusa.r,difusa.g,difusa.b)


func entrar(id: String, pos: Vector3, graus: float) -> void:
	var destino := load("res://salas/%s.tscn" % id) as PackedScene
	assert(destino)
	efeitos.limpar()
	if sala:
		salas.remove_child(sala)
		sala.queue_free()
	sala = destino.instantiate()
	salas.add_child(sala)
	var fundo := sala.get_node("Fundo").material_override as ShaderMaterial
	fundo.shader = preload("res://efeitos/penumbra.gdshader")
	lanterna.entrar(sala,fundo,penumbra)
	pausa = 0.0
	contragolpe = 0.0
	falha.fase = 0.0
	ofuscada = null
	luzes_sombra = sala.get_node("Luzes").get_children()
	var ambiente: Environment = $Janela/Mundo/Ambiente.environment
	ambiente.ambient_light_color = iluminar_modelos(sala.ambient,luzes_sombra)
	luzes_sombra.append_array([sinalizador.get_node("Disparo"),sinalizador.get_node("Retorno"),sinalizador.get_node("Reflexo")])
	tensao = {"intervalo":0.0,"nivel":0,"restante":0.0,"aviso":"","eco":3200.0}
	corrida_audivel = false
	visitados[id] = true
	painel.chegada = duracao+1.6 if id==destino_rota else 0.0
	painel.desvio = 0.0
	caderno.navegar()
	cancelar_mira()
	disparo.ate = -1.0
	disparo.pronto = 0.0
	apoio.clipe = ""
	dalva.chegar(pos, deg_to_rad(graus), eixo())
	sinalizador.entrar(feitos.has("luz") and modo != "treino" and id != "lanterna",id=="bombas" and not feitos.has("tanques"))
	if id == "lanterna":
		sala.get_node("Farol").visible = feitos.has("luz")
	sala.follow(pos, variante())
	if variante() == "alagada":
		efeitos.preparar_agua(sala,pos)
	inimigos.clear()
	encontros()
	outra.entrar(self)
	sombras()
	registro = null
	sirene = null
	pressao.tempo = 0.0
	pressao.aviso = ""
	indicios.clear()
	giro = 0.0
	atualizar_pontos()


func atualizar_pontos() -> void:
	var objetos: Node = sala.get_node_or_null("Objetos")
	if objetos:
		for objeto in objetos.get_children():
			objeto.sync(feitos)
	if registro and feitos.has(str(registro.name)):
		registro = null
		sirene.queue_free()
		espuma.queue_free()
		sirene = null
		pressao.aviso = ""
	alvos.assign(sala.get_node("Saidas").get_children())
	papeis.clear()
	for porta in alvos:
		papeis[porta] = "porta"
	if modo == "treino":
		return
	for ponto in sala.get_node("Pontos").get_children():
		var id: String = campanha.papel(ponto)
		if id:
			alvos.append(ponto)
			papeis[ponto] = id
		if id in torre.drenos and not registro:
			registro = ponto
			sirene = OmniLight3D.new()
			sirene.light_color = Color("ff5324")
			sirene.omni_range = progressao.raio_jato
			registro.add_child(sirene)
			espuma = preload("res://objetos/piso.tscn").instantiate()
			sala.add_child(espuma)
			espuma.position = Vector3(registro.position.x,0.04,registro.position.z)
		var escala := progressao.destaque(feitos,id)
		if escala == 0 and ponto in indicios:
			# A coleta pode abrir uma mensagem antes do fim deste quadro.
			indicios[ponto].hide()
			indicios[ponto].queue_free()
			indicios.erase(ponto)
		if escala > 0:
			if ponto not in indicios:
				marcar(ponto)
			indicios[ponto].scale = Vector3.ONE * escala


func ressaca(dt: float) -> void:
	var delta := registro.position - Vector3(dalva.position)
	var dano := progressao.vazamento(pressao,dt*1000.0,delta.x*delta.x+delta.z*delta.z,acoes.protegido(dalva.salto))
	var fracao: float = pressao.tempo/progressao.intervalo_jato
	sirene.light_energy = 1.0 + 5.0*fracao
	espuma.scale = Vector3.ONE*(0.75+fracao*1.75)
	if dano:
		atingir(Vector3(-delta.x,0,-delta.z).normalized(),dano)


func embarcar() -> void:
	limpar_entrada()
	reboque = preload("res://linha/linha.tscn").instantiate()
	var trecho: Array[PackedScene] = [preload("res://linha/trechos/01_cais.tscn")]
	reboque.trechos = trecho
	reboque.modelo.resgate = true
	reboque.voltar.connect(desembarcar)
	add_child(reboque)


func desembarcar() -> void:
	var salvo: bool = reboque.modelo.s.fase=="salvo"
	reboque.set_process_input(false)
	reboque.queue_free()
	reboque = null
	limpar_entrada()
	if salvo:
		campanha.premiar("fim")


func variante() -> String:
	return "alagada" if sala.name == &"bombas" and not feitos.has("tanques") else ""


func marcar(ponto: Marker3D) -> void:
	var brilho := preload("res://objetos/brilho.tscn").instantiate() as Node3D
	ponto.add_child(brilho)
	preload("res://efeitos/halo.gd").acender(brilho,0x603711,17,0.0)
	brilho.position.y = progressao.altura_indicio
	brilho.rotation.y = giro
	indicios[ponto] = brilho


func tem_arma() -> bool:
	return "sinalizador" in mochila


func eixo() -> Vector2:
	return toque if not toque.is_zero_approx() else entrada.direcional()


func cancelar_mira() -> void:
	dedo_mira = -1
	entrada.mira.clear()
	disparo.ate = -1.0
	mira = false


func atualizar_mira(atirando := false) -> void:
	var livre: bool = not transicao.ativa and not mensagem and not caderno.visible and not mesa.visible and tem_arma()
	mira = entrada.Perfil.apontar(entrada.mira,Time.get_ticks_msec(),dedo_mira >= 0,atirando,entrada.estado.get("mira",false),livre)
	if not mira:
		disparo.ate = -1.0


func limpar_entrada() -> void:
	entrada.limpar()
	cancelar_mira()
	dedo = -1
	toque = Vector2.ZERO
	caderno.toques.clear()


func conexao(id: int, ligado: bool) -> void:
	if not ligado and id == entrada.pad.device:
		limpar_entrada()


func proximo() -> Node3D:
	interacao.begin(selecao,dalva.rotation.y)
	var origem := Vector2(dalva.position.x,-dalva.position.z)
	for i in alvos.size():
		var alvo = alvos[i]
		var porta: bool = papeis[alvo] == "porta"
		var centro: Vector2 = alvo.center(sala.to_local(alvo.global_position))
		var delta := centro - origem
		if porta and delta.length() <= maxf(alvo.reach,interacao.notice):
			var inicio: Vector3 = dalva.global_position + Vector3.UP*0.75
			var fim: Vector3 = sala.to_global(Vector3(centro.x,0.75,-centro.y))
			var raio := PhysicsRayQueryParameters3D.create(inicio,fim,1)
			if not sala.get_world_3d().direct_space_state.intersect_ray(raio).is_empty():
				continue
		var livre: float = alvo.reach if modo == "treino" else alvo.free_radius
		interacao.offer(selecao,i,delta.x,delta.y,alvo.reach,livre,alvo.priority,porta)
	saida_proxima = alvos[selecao.exit_index] if selecao.exit_index >= 0 else null
	if modo != "treino" and selecao.selected < 0:
		for i in inimigos.size():
			if inimigos[i].vida == 0:
				var d: Vector3 = inimigos[i].position - dalva.position
				interacao.inspect_object(selecao,alvos.size()+i,d.x,-d.z)
	var indice: int = selecao.selected
	if indice < 0:
		return null
	return alvos[indice] if indice < alvos.size() else inimigos[indice-alvos.size()]


func resumo(venceu: bool) -> Dictionary:
	return fluxo.resumo(modo,venceu,dalva.vida,duracao,visitados.size(),mortos.size())


func mostrar_paginas(linhas: Array) -> void:
	paginas = linhas.duplicate()
	mensagem = paginas.pop_front() if paginas else ""


func apos_derrota(sair: bool) -> void:
	if fluxo.apos_resultado(modo,false,not controle.is_empty(),sair) == "retomar":
		$Resultado.hide()
		mensagem = ""
		acoes.preparar_esquiva(dalva.salto)
		restaurar(controle)
		dalva.vida = maxi(progressao.vigor_retomada,dalva.vida)
		transicao.iniciar(fluxo,"entrada")
	else:
		voltar.emit()


func acao_treino(porta: bool) -> String:
	return fluxo.acao_treino(porta,mortos.size() == 2,feitos.has("reles"),feitos.has("otica"))


func acao() -> void:
	if transicao.ativa:
		return
	if not dalva.vida:
		apos_derrota(false)
		return
	if mensagem or feitos.has("fim"):
		efeitos.tocar("tecla")
		$Quadro.hide()
		mensagem = paginas.pop_front() if paginas else ""
		if not mensagem and feitos.has("fim"):
			transicao.iniciar(fluxo,"fim")
		return
	if mira and not (modo == "treino" and mortos.size() == 2):
		atualizar_mira(true)
		disparar(true)
		return
	var p := proximo()
	if modo == "treino":
		match acao_treino(p != null):
			"MENU":
				voltar.emit()
			"RELÉS":
				mesa.abrir("reles",torre)
			"LENTE":
				mesa.abrir("otica",torre)
		return
	if not p:
		return
	if p not in papeis:
		var chave := progressao.vestigio(feitos,p.id)
		if chave == "corpo":
			mostrar_paginas(progressao.examinar(campanha.estado(),"corpo"))
		else:
			campanha.premiar(chave)
			guardar.emit()
	elif papeis[p] != "porta":
		campanha.usar(papeis[p], p)
		if not mesa.visible and not feitos.has("fim"):
			guardar.emit()
	else:
		campanha.porta(p)


func comando(tecla: int) -> void:
	if transicao.ativa:
		return
	if tecla == KEY_BACKSPACE:
		tecla = KEY_ESCAPE
	if tecla in [KEY_I,KEY_M,KEY_X]:
		cancelar_mira()
	if not dalva.vida:
		if tecla == KEY_ESCAPE:
			apos_derrota(true)
		elif tecla in [KEY_E, KEY_ENTER, KEY_SPACE]:
			acao()
		return
	if $Quadro.visible or feitos.has("fim") or (mensagem and not caderno.visible and not mesa.visible):
		if tecla in [KEY_ESCAPE,KEY_ENTER,KEY_SPACE,KEY_E]:
			acao()
		return
	if caderno.visible:
		caderno.tecla(tecla)
		return
	if mesa.visible:
		mesa.tecla(tecla)
		return
	match tecla:
		KEY_E, KEY_ENTER, KEY_SPACE:
			acao()
		KEY_Q:
			entrada.mira.fixa = not mira and tem_arma()
			atualizar_mira()
			disparo.ate = -1.0
		KEY_C:
			if dalva.esquivar(mais_perto()):
				efeitos.passo(dalva, sala, [0,0], variante() != "")
			disparo.ate = -1.0
		KEY_I:
			caderno.abrir(0)
		KEY_M:
			caderno.abrir(1)
		KEY_X:
			caderno.abrir(2)
		KEY_ESCAPE:
			if mensagem:
				acao()
			else:
				voltar.emit()


func apontar(p: Vector2, id: int, inicio_toque: bool, soltar: bool) -> void:
	if id == dedo_mira and soltar:
		dedo_mira = -1
		atualizar_mira()
		return
	if id == dedo and soltar:
		toque = Vector2.ZERO
		dedo = -1
		return
	if transicao.ativa and (transicao.estado.tipo != "porta" or (inicio_toque and painel.alvo(p) != "Direcional")):
		return
	if caderno.visible:
		caderno.ponteiro(p,id,inicio_toque,soltar)
		return
	if inicio_toque:
		entrada.controle = false
		if mesa.visible:
			mesa.tocar(p)
			return
		if mensagem:
			comando(KEY_E)
			return
		var alvo: String = painel.alvo(p)
		if alvo == "Direcional" and dedo == -1:
			dedo = id
		elif alvo == "Mira":
			if dedo_mira == -1 and tem_arma():
				dedo_mira = id
				atualizar_mira()
		elif alvo in painel.TECLAS:
			comando(painel.TECLAS[alvo])
	if id == dedo:
		toque = ((p - painel.origem()) / painel.ALCANCE).limit_length()


func _input(event: InputEvent) -> void:
	if reboque:
		return
	if event is InputEventKey or event is InputEventJoypadButton or event is InputEventJoypadMotion:
		var tela := "torre" if mesa.visible else "caderno" if caderno.visible else "leitura" if $Quadro.visible else "jogo"
		var tecla := entrada.comando(event,tela)
		if not event is InputEventKey:
			atualizar_mira()
		if tecla:
			comando(tecla)
		return
	if event is InputEventScreenTouch:
		apontar(event.position, event.index, event.pressed, not event.pressed)
	if event is InputEventScreenDrag:
		apontar(event.position, event.index, false, false)
	if event is InputEventMouseButton and event.pressed and caderno.visible and event.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
		caderno.zoom(0.9 if event.button_index == MOUSE_BUTTON_WHEEL_UP else 1.1)
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.device != -1:
		apontar(event.position, 100, event.pressed, not event.pressed)
	if event is InputEventMouseMotion and (dedo == 100 or 100 in caderno.toques):
		apontar(event.position, 100, false, false)


func _physics_process(dt: float) -> void:
	if reboque:
		return
	if transicao.ativa:
		if transicao.estado.tipo == "morte":
			dalva.anim.advance(dt)
		transicao.avancar(dt)
		painel.queue_redraw()
		return
	var v := eixo()
	sinalizador.mirar(mira and tem_arma() and (dalva.ocupado <= 0 or dalva.anim.current_animation == "atira"))
	sinalizador.mao.visible = tem_arma()
	if not mesa.visible and not caderno.visible:
		sinalizador.atualizar_luz(dt*1000.0)
	if not mensagem and not mesa.visible and not caderno.visible and not feitos.has("fim"):
		if pausa > 0.0:
			pausa -= dt*1000.0
			atualizar_painel()
			return
		duracao += dt
		sinalizador.avancar_estojos(dt)
		dalva.orientar(v, sala.view, dt)
		var antes: Vector3 = dalva.position
		ofuscada = mais_perto() if mira else null
		dalva.mover(dt, mira, ofuscada)
		if mira and disparo.ate >= 0:
			disparar(false)
		var clipe: String = dalva.anim.current_animation
		var fase := roundi(dalva.anim.current_animation_position * 1000.0) if clipe else 0
		var moveu := antes.distance_squared_to(dalva.position) > 0.0000001
		var ponto := acoes.contato(apoio, clipe, fase, moveu)
		if ponto:
			efeitos.passo(dalva, sala, ponto, variante() != "")
		corrida_audivel = moveu and clipe=="corre"
		tensao.nivel = 0
		if registro:
			ressaca(dt)
		for inimigo in inimigos:
			if not dalva.vida:
				break
			inimigo.perseguir(self,dt)
		if dalva.vida:
			outra.avancar(self,dt)
		if modo != "treino" and dalva.vida:
			var som := acoes.escutar(tensao,dt*1000.0,str(sala.name))
			if som and not outra.estado.aviso:
				efeitos.tocar(som)
		sombras()
		sala.follow(dalva.position, variante())
		lanterna.energia = acoes.oscilar(falha,dt*1000.0,tensao.nivel,outra.estado.get("visivel",false))
		giro = fmod(giro + deg_to_rad(progressao.giro_indicio) * dt,TAU)
		for brilho in indicios.values():
			brilho.rotation.y = giro
	atualizar_painel()


func sombras() -> void:
	lanterna.atualizar(sala.view,inimigos,sinalizador)
	var projecao = preload("res://addons/c3d_fixed/shadow.gd")
	projecao.project_floor(dalva, luzes_sombra, 0.36)
	for inimigo in inimigos:
		if inimigo.vida:
			projecao.project_floor(inimigo, luzes_sombra, 0.38)
		else:
			inimigo.get_node("Sombra").hide()


func atualizar_painel() -> void:
	painel.aviso = ""
	painel.alerta = ""
	painel.porta = ""
	painel.eixo = eixo()
	if mensagem:
		painel.acao = "CONTINUAR"
		painel.titulo = sala.title
		painel.queue_redraw()
		return
	painel.titulo = campanha.objetivo()
	if ensaio:
		painel.titulo = "Ensaio   /   " + sala.title + "   ·   sem salvar"
	var p := proximo()
	painel.acao = ""
	if p:
		var id: String = papeis[p] if p in papeis else progressao.vestigio(feitos,p.id)
		var destino := str(p.destination) if id == "porta" else ""
		var chave := str(p.key) if id == "porta" else ""
		painel.acao = progressao.rotulo(campanha.estado(),id,destino,chave)
	if modo == "treino":
		if mortos.size() == 2:
			cancelar_mira()
		painel.acao = acao_treino(p != null)
		painel.titulo = fluxo.dica_treino(painel.acao,feitos.has("otica"))
	if mira:
		painel.acao = "ATIRAR" if mais_perto() else "SEM ALVO"
	if modo != "treino" and saida_proxima and (not p or p == saida_proxima):
		var destino := str(saida_proxima.destination)
		painel.porta = destino
		painel.aviso = progressao.aviso_porta(str(sala.name),destino,torre.rooms[destino])
	painel.alerta = pressao.aviso if pressao.aviso else tensao.aviso
	if duracao < contragolpe:
		painel.alerta = "CONTRAGOLPE!"
	if outra.estado.aviso:
		painel.alerta = outra.estado.aviso
	for criatura in inimigos:
		if criatura.f.get("alerta",false):
			painel.alerta = "Bote da Arraia! Esquive" if criatura.arraia else "Golpe do Crosta! Esquive"
			painel.aviso = painel.alerta
			break
	painel.queue_redraw()


func encontros() -> void:
	for marca in sala.get_node("Encontros").get_children():
		if marca.mare_alta and not feitos.has("luz"):
			continue
		if marca.apos_item >= 0 and not coletados.has(marca.apos_item):
			continue
		if modo == "visita" and not marca.mare_alta and not str(sala.name) in torre.wings:
			continue
		var id := str(sala.name) + "/" + str(marca.name)
		var criatura := preload("res://atores/criatura.tscn").instantiate()
		sala.add_child(criatura)
		criatura.transform = marca.transform
		var especie: String = marca.especie
		if modo == "treino" and inimigos.size() == 1:
			especie = "arraia"
			criatura.position = Vector3(progressao.arraia_treino[0],0,-progressao.arraia_treino[1])
		criatura.iniciar(id, especie, inimigos.size(), acoes, marca.perception)
		var sombra := dalva.get_node("Sombra").duplicate()
		criatura.add_child(sombra)
		inimigos.append(criatura)
		if id in mortos:
			criatura.position = Vector3(mortos[id][0],0,mortos[id][1])
			criatura.rotation.y = mortos[id][2]
			criatura.ferir(criatura.vida)
			criatura.anim.advance(criatura.anim.current_animation_length)
		elif modo != "treino" and marca.has_node("Ronda"):
			criatura.patrulhar(marca.get_node("Ronda"))


func medir_alvo(i: int, s: Dictionary) -> bool:
	var criatura = inimigos[i]
	if criatura.vida <= 0:
		return false
	var d: Vector3 = criatura.position - dalva.position
	s.dx = d.x
	s.dy = -d.z
	return true


func linha_livre(i: int) -> bool:
	return inimigos[i].livre(dalva.position)


func mais_perto() -> Node3D:
	var i := acoes.selecionar(mira_alvo,inimigos.size(),false,0.0,medir_alvo,linha_livre)
	return inimigos[i] if i >= 0 else null


func disparar(pressionou: bool) -> void:
	var alvo = mais_perto()
	var livre: bool = dalva.ocupado <= 0 or dalva.anim.current_animation == "atira"
	if not acoes.gatilho(disparo,dalva.relogio,pressionou,livre and alvo != null,municao):
		return
	if municao == 0:
		efeitos.tocar("vazio")
		return
	municao -= 1
	var d: Vector3 = alvo.position - dalva.position
	dalva.rotation.y = atan2(-d.z,d.x)
	dalva.tocar("atira",acoes.intervalo_tiro/1000.0)
	sinalizador.disparar()
	var i := acoes.selecionar(mira_alvo,inimigos.size(),true,dalva.rotation.y,medir_alvo,linha_livre)
	efeitos.tocar("acerto" if i >= 0 else "disparo")
	for inimigo in inimigos:
		inimigo.f.wake = true
	if i < 0:
		return
	alvo = inimigos[i]
	alvo.ferir(mira_alvo.dano)
	pausa = acoes.pausa(alvo.f)
	if alvo.f.contra:
		contragolpe = duracao+0.9
	efeitos.impacto(alvo.anim.get_node("../Esqueleto/Modelo"))
	if not alvo.vida:
		mortos[alvo.id] = [alvo.position.x, alvo.position.z, alvo.rotation.y]


func atingir(direcao: Vector3, sal := 0) -> void:
	var dor: bool = dalva.ocupado > 0 and dalva.anim.current_animation == "dor"
	var protegido := acoes.protegido(dalva.salto)
	if protegido:
		painel.desvio = duracao+0.85
	var vigor := maxi(0,dalva.vida-sal) if sal else acoes.ferimento(dalva.vida,protegido,dor)
	if vigor == dalva.vida:
		return
	efeitos.tocar("golpe")
	dalva.vida = vigor
	dalva.move_and_collide(direcao * acoes.recuo)
	dalva.tocar("dor" if dalva.vida else "cai",0.55 if dalva.vida else 1.5)
	if not dalva.vida:
		cancelar_mira()
		transicao.iniciar(fluxo,"morte")
