extends SceneTree
## Eventos no viewport, com a mesma propagacao de F5.
const Entrada = preload("res://jogo/entrada.gd")


func _initialize() -> void:
	testar.call_deferred()


func botao(id: int, ativo: bool) -> void:
	var b := InputEventJoypadButton.new()
	b.button_index = id
	b.pressed = ativo
	root.push_input(b)


func apertar(id: int) -> void:
	botao(id,true)
	botao(id,false)


func eixo(id: int, v: float) -> void:
	var e := InputEventJoypadMotion.new()
	e.axis = id
	e.axis_value = v
	root.push_input(e)


func tecla(id: int) -> void:
	var k := InputEventKey.new()
	k.keycode = id
	k.pressed = true
	root.push_input(k)
	k.pressed = false
	root.push_input(k)


func testar() -> void:
	var titulo = preload("res://interface/abertura.tscn").instantiate()
	titulo.arquivo = "user://teste-controles-%s.json" % OS.get_process_id()
	root.add_child(titulo)
	await process_frame
	assert(not titulo.entrada.erros)
	assert(titulo.entrada.botoes.mira == 160 and titulo.entrada.botoes.itens == 520)
	eixo(JOY_AXIS_LEFT_Y,0.6)
	assert(titulo.indice == 2)
	eixo(JOY_AXIS_LEFT_Y,0.44)
	eixo(JOY_AXIS_LEFT_Y,0.56)
	assert(titulo.indice == 2)
	eixo(JOY_AXIS_LEFT_Y,0.2)
	eixo(JOY_AXIS_LEFT_Y,0.65)
	assert(titulo.indice == 3)
	eixo(JOY_AXIS_LEFT_Y,0)
	apertar(JOY_BUTTON_A)
	await process_frame
	var jogo = titulo.jogo
	await jogo.transicao.concluida
	assert(jogo and jogo.modo=="treino" and jogo.mensagem)
	apertar(JOY_BUTTON_A)
	assert(not jogo.mensagem)
	botao(JOY_BUTTON_DPAD_RIGHT,true)
	assert(is_equal_approx(jogo.eixo().x,0.68))
	botao(JOY_BUTTON_B,true)
	assert(jogo.eixo()==Vector2.RIGHT and titulo.jogo==jogo)
	botao(JOY_BUTTON_B,false)
	botao(JOY_BUTTON_DPAD_RIGHT,false)
	botao(JOY_BUTTON_RIGHT_SHOULDER,true)
	assert(jogo.mira and jogo.entrada.rotulo("mira")=="R1")
	eixo(JOY_AXIS_TRIGGER_RIGHT,0.8)
	botao(JOY_BUTTON_RIGHT_SHOULDER,false)
	assert(jogo.mira)
	eixo(JOY_AXIS_TRIGGER_RIGHT,0.2)
	assert(not jogo.mira)
	tecla(KEY_Q)
	assert(jogo.mira and jogo.entrada.rotulo("mira")=="Q")
	tecla(KEY_Q)
	assert(not jogo.mira)
	eixo(JOY_AXIS_LEFT_X,0.02)
	assert(not jogo.entrada.controle)
	eixo(JOY_AXIS_LEFT_X,0.0)
	var mira: Vector2 = jogo.painel.centro("Mira")
	jogo.apontar(mira,3,true,false)
	jogo.apontar(mira,3,false,true)
	assert(jogo.mira)
	apertar(JOY_BUTTON_Y)
	assert(not jogo.mira and jogo.caderno.visible)
	botao(JOY_BUTTON_B,true)
	assert(not jogo.caderno.visible)
	botao(JOY_BUTTON_B,false)
	jogo.apontar(mira,3,true,false)
	jogo.entrada.mira.inicio -= 300
	jogo.apontar(mira,3,false,true)
	assert(not jogo.mira)
	jogo.mesa.abrir("reles",jogo.torre)
	var painel = jogo.mesa.prancha.painel
	eixo(JOY_AXIS_LEFT_X,0.72)
	assert(painel.cursor == 1)
	eixo(JOY_AXIS_LEFT_X,0.0)
	apertar(JOY_BUTTON_A)
	assert(jogo.mesa.regra.historico.size()==1)
	apertar(JOY_BUTTON_START)
	assert(not jogo.mesa.regra.historico)
	apertar(JOY_BUTTON_B)
	assert(not jogo.mesa.visible)
	botao(JOY_BUTTON_RIGHT_SHOULDER,true)
	eixo(JOY_AXIS_LEFT_X,-1)
	assert(jogo.mira and jogo.eixo()==Vector2.LEFT)
	root.focus_exited.emit()
	assert(not jogo.mira and jogo.eixo()==Vector2.ZERO)
	botao(JOY_BUTTON_RIGHT_SHOULDER,true)
	assert(jogo.mira)
	jogo.conexao(jogo.entrada.pad.device,false)
	assert(not jogo.mira)
	apertar(JOY_BUTTON_BACK)
	assert(not titulo.jogo)
	assert(not FileAccess.file_exists(titulo.arquivo))
	var remap := InputEventJoypadButton.new()
	remap.device = -1
	remap.button_index = JOY_BUTTON_B
	InputMap.action_add_event("mira",remap)
	assert(Entrada.new().erros)
	InputMap.action_erase_event("mira",remap)
	remap.button_index = JOY_BUTTON_LEFT_STICK
	InputMap.action_add_event("mira",remap)
	var outro := Entrada.new()
	assert(not outro.erros and outro.botoes.mira == (160 | 2048))
	InputMap.load_from_project_settings()
	print("OK: menu, gatilho, corrida, mira, mochila, reles, foco, conflitos e remapeamento no viewport")
	quit()
