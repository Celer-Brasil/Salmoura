extends RefCounted
## Converte dispositivos em comandos da cena. Cada cena guarda seu proprio estado.
const Pad = preload("res://addons/c3d_fixed/gamepad.gd")
const Perfil = preload("res://jogo/controles.tres")
const ACOES := ["acao","mira","esquiva","itens","mapa","voltar","sair"]
const TECLAS := {"acao":KEY_E,"mira":KEY_Q,"esquiva":KEY_C,"itens":KEY_I,"mapa":KEY_M,
	"voltar":KEY_BACKSPACE,"sair":KEY_ESCAPE,"esquerda":KEY_LEFT,"direita":KEY_RIGHT,
	"cima":KEY_UP,"baixo":KEY_DOWN,"desfazer":KEY_Z,"reiniciar":KEY_R,"pistas":KEY_X}
var pad := Pad.new()
var estado := {}
var mira := {}
var erros := PackedStringArray()
var botoes := Pad.bindings(ACOES,erros)
const NOMES := ["A","B","X","Y","L1","R1","L2","R2","Sel","Start","","LS","RS"]
var rotulos := {}
var controle := false


func _init() -> void:
	if Perfil.repouso >= Perfil.ativar:
		erros.append("Controles: repouso deve ficar abaixo do limite de ativacao.")
	for id in TECLAS:
		rotulos[id] = "-"
		if not InputMap.has_action(id):
			continue
		for evento in InputMap.action_get_events(id):
			if evento is InputEventKey:
				rotulos[id] = evento.as_text_keycode() if evento.keycode else evento.as_text_physical_keycode().get_slice(" (",0)
				break
	limpar()


func limpar() -> void:
	controle = false
	pad.reset()
	mira.clear()
	estado.clear()
	if not erros:
		Perfil.ler_pad(estado,botoes,0,0,0,0)


func direcional() -> Vector2:
	var v := Input.get_vector("esquerda","direita","cima","baixo")
	if not v.is_zero_approx():
		return v * (1.0 if Input.is_action_pressed("correr") else Perfil.passo_digital)
	if estado.is_empty():
		return Vector2.ZERO
	v = Vector2(estado.lx,estado.ly)
	return v.normalized()*estado.digital if estado.digital else v.limit_length()


func comando(evento: InputEvent, tela: String) -> int:
	if evento is InputEventKey:
		controle = false
		if not evento.pressed or evento.echo:
			return 0
		for id in TECLAS:
			if evento.is_action_pressed(id):
				return TECLAS[id]
		if evento.keycode >= KEY_0 and evento.keycode <= KEY_9:
			return evento.keycode
		return 0
	if erros or not pad.read(evento):
		return 0
	if pad.buttons or pad.dpad or pad.axis.length() > Perfil.repouso:
		controle = true
	Perfil.ler_pad(estado,botoes,pad.buttons,pad.dpad,pad.axis.x,pad.axis.y)
	if estado.agir:
		return KEY_E
	if estado.sair or (estado.voltar and tela != "jogo"):
		return KEY_ESCAPE
	if estado.itens:
		if tela == "torre":
			return KEY_Z
		return KEY_ESCAPE if tela == "caderno" else KEY_I
	if estado.mapa:
		return KEY_R if tela == "torre" else KEY_M
	if estado.esquiva and tela == "jogo":
		return KEY_C
	if estado.dx:
		return KEY_RIGHT if estado.dx > 0 else KEY_LEFT
	if estado.dy:
		return KEY_DOWN if estado.dy > 0 else KEY_UP
	return 0


func rotulo(id: String) -> String:
	if not controle:
		return rotulos[id]
	var mask: int = botoes.get(id,0)
	for i in NOMES.size():
		if mask & (1 << i):
			return NOMES[i]
	return "-"
