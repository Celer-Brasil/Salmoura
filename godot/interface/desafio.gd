@tool
extends Control
## Abra uma prancha no editor 2D. F6 permite resolver sem alterar a campanha.
signal resolvido(id: String)
signal fechou
signal pulso(id: String, op: int, erro: bool)
var audio
const Regra = preload("res://jogo/mecanismo.gd")
const Autor = preload("res://addons/c3d_fixed/author.gd")
const Instrumentos = preload("instrumentos.gd")
const LIMITES := Rect2(18,125,988,322)
const TAMANHOS := {"portao":Vector2(186,224),"aneis":Vector2(192,214),"tanques":Vector2(158,214),
	"estrelas":Vector2(62,62),"reles":Vector2(82,166),"lastro":Vector2(94,132),"pedido":Vector2(148,120)}
const Grade = preload("res://addons/c3d_fixed/grid.gd")
const MINIMOS := {
	"dobre":Vector2(630,176),
	"velas":Vector2(366,300),
	"lacres":Vector2(798,154),
	"ondas":Vector2(834,244),
	"fita":Vector2(592,110),
	"sextante":Vector2(320,310),
	"orbita":Vector2(336,304),
	"mergulho":Vector2(696,84),
	"cardume":Vector2(336,304),
	"enxerto":Vector2(584,260),
	"viveiro":Vector2(320,310),
	"malho":Vector2(366,300),
	"liga":Vector2(732,132),
	"carga":Vector2(320,310),
	"amarras":Vector2(732,86),"otica":Vector2(552,282),"rumo":Vector2(294,294),"tubos":Vector2(216,216),
	"recife":Vector2(256,256),"cristais":Vector2(256,256),"mosaico":Vector2(240,240),
	"ecos":Vector2(464,264),"pulso":Vector2(240,64)}
const GRADE := {
	"dobre":Vector2i(3,1),
	"velas":Vector2i(3,3),
	"lacres":Vector2i(7,1),
	"ondas":Vector2i(3,1),
	"fita":Vector2i(4,1),
	"sextante":Vector2i(5,5),
	"orbita":Vector2i(4,4),
	"mergulho":Vector2i(6,1),
	"cardume":Vector2i(4,4),
	"enxerto":Vector2i(4,1),
	"viveiro":Vector2i(5,5),
	"malho":Vector2i(3,3),
	"liga":Vector2i(6,1),
	"carga":Vector2i(5,5),
	"amarras":Vector2i(6,1),"cristais":Vector2i(4,4),"mosaico":Vector2i(3,3),"ecos":Vector2i(4,3),"pulso":Vector2i.ONE,
	"recife":Vector2i(4,4),"tubos":Vector2i(3,3),"otica":Vector2i(6,3),"rumo":Vector2i(3,3)}
const PECAS := {
	"reles":["Rele1","Rele2","Rele3","Rele4","Rele5","Rele6"],
	"pedido":["Breve","Longo"], "lastro":["Peso1","Peso2","Peso3","Peso4","Peso5","Peso6"],
	"tanques":["TanqueA","TanqueB","TanqueC"],"portao":["AgulhaA","AgulhaB","AgulhaC"],
	"aneis":["EixoA","EixoB","EixoC"],"estrelas":["A","B","C","D","E"]
}
@export_color_no_alpha var destaque := Color("ffb250"):
	set(valor):
		destaque = valor
		queue_redraw()
@export_color_no_alpha var agua := Color("49bfca"):
	set(valor):
		agua = valor
		queue_redraw()
var regra: Regra
var painel := Instrumentos.new()
var ensaio := false
var entrada
var venceu := false
var fracao_ms := 0.0
var avisos := PackedStringArray()


func area(r: Rect2) -> Array:
	var c := r.get_center().floor()
	return [int(c.x),int(c.y),int(r.size.x),int(r.size.y)]


func rgb565(c: Color) -> int:
	return (c.r8>>3)<<11 | (c.g8>>2)<<5 | (c.b8>>3)


func grade(d: Dictionary, r: Rect2, id: String) -> void:
	var n: Vector2i = GRADE[id]
	var passo := (r.size/Vector2(n)).floor()
	var p := r.position+passo*0.5
	if passo*Vector2(n) != r.size:
		avisos.append("Use largura multipla de %d e altura multipla de %d na Grade." % [n.x,n.y])
	if id == "otica":
		d.grade = [int(p.x),int(p.y),int(passo.x),int(passo.y)]
		for pos in Regra.ESPELHOS:
			d.pecas.append(area(Rect2(p+Vector2(pos)*passo-Vector2(42,42),Vector2(84,84))))
	elif id == "rumo":
		for v in Regra.VETORES:
			d.pecas.append(area(Rect2(r.get_center()+Vector2(v)*passo-Vector2(44,44),Vector2(88,88))))
	else:
		var grade_ui := get_node("Grade") as Grade
		if not grade_ui or grade_ui.cells != n:
			avisos.append("Use C3DGrade com %d colunas e %d linhas." % [n.x,n.y])
			return
		if id == "cristais" and (r.position.y < 164 or r.position.x < 100):
			avisos.append("Reserve espaco acima e a esquerda para os totais.")
		if id == "pulso" and r.position.y < 350:
			avisos.append("Posicione o botao abaixo da escala do sonar.")
		if id in ["amarras","mergulho","liga","fita"] and r.position.y < {"amarras":280,"mergulho":332,"liga":268,"fita":280}[id]:
			avisos.append("Deixe o mostrador acima dos comandos.")
		d.passo = n.x
		d.pecas = grade_ui.areas(r,avisos)
		for rect in d.pecas:
			if rect[2] < 56 or rect[3] < 48 or (id == "ecos" and rect[2] < 104):
				avisos.append("Reduza a margem para preservar a area de toque.")
				break


func exportar(m: Regra) -> Dictionary:
	var id := m.id
	avisos.clear()
	if name != id or size != Vector2(1024,600) or position != Vector2.ZERO or scale != Vector2.ONE or rotation or not visible:
		avisos.append("Preserve a raiz visivel %s em 1024 x 600 na origem." % id)
	var minimos := {"Voltar":Vector2(136,48)}
	var discos := not m.segredo.is_empty()
	if discos:
		minimos.Abrir = Vector2(136,48)
		for i in 3:
			minimos["Disco%d" % (i+1)] = Vector2(96,232)
		var digitos := "012345" if id == "canal" else "0123456789"
		if m.segredo.length() != 3 or not Array(m.segredo.split("")).all(func(c): return c in digitos):
			avisos.append("Confira os tres digitos e os cinco sinais de cada grupo.")
	else:
		minimos.Desfazer = Vector2(152,48)
		minimos.Reiniciar = Vector2(152,48)
		if id in GRADE:
			minimos.Grade = MINIMOS[id]
		else:
			for k in PECAS.get(id,[]):
				minimos[k] = TAMANHOS[id]
		if id == "pedido":
			minimos.Pauta = Vector2(676,46)
		if id == "rumo":
			minimos.Diario = Vector2(372,140)
		if id == "lastro":
			minimos.Carga = Vector2(172,56)
	var autor := Autor.new()
	var rodape := Rect2(18,456 if discos else 490,988,92)
	var jogo := Rect2(18,127,988,275) if discos else LIMITES
	var areas := autor.controls(self,minimos,[jogo,rodape])
	avisos.append_array(autor.errors)
	for filho in get_children():
		if filho is Control and filho.name not in minimos:
			avisos.append("Controle desconhecido: "+str(filho.name))
	var d := {"pecas":[],"titulo":m.titulo,"instrucao":m.instrucao,"discos":discos,"passo":1,
		"segredo":m.segredo if id=="canal" else "", "ouro":rgb565(destaque),"agua":rgb565(agua)}
	for k in areas:
		if k in ["Voltar","Desfazer","Reiniciar","Abrir"]:
			if not rodape.encloses(areas[k]):
				avisos.append("Mantenha "+k+" no rodape.")
			d[k.to_lower()] = area(areas[k])
		elif not jogo.encloses(areas[k]):
			avisos.append("Mantenha "+k+" no tabuleiro.")
		elif k in ["Pauta","Carga","Diario"]:
			d[k.to_lower()] = area(areas[k])
	if avisos:
		return {}
	if discos:
		for lado in 2:
			for i in 3:
				var r: Rect2 = areas["Disco%d" % (i+1)]
				var y := r.position.y if lado == 0 else r.end.y-54
				d.pecas.append(area(Rect2(r.position.x,y,r.size.x,54)))
		if d.pecas[0][0] >= d.pecas[1][0] or d.pecas[1][0] >= d.pecas[2][0]:
			avisos.append("Ordene os discos da esquerda para a direita.")
	elif id in GRADE:
		var r: Rect2 = areas.Grade
		if id in ["tubos","recife"] and (r.position.x < 202 or r.end.x > 822):
			avisos.append("Reserve as margens laterais para as legendas da grade.")
		grade(d,r,id)
	else:
		for k in PECAS.get(id,[]):
			d.pecas.append(area(areas[k]))
	if not discos and d.pecas.size() != m.quantidade:
		avisos.append("Quantidade de pecas incorreta.")
	return {} if avisos else d


func titulo_galeria() -> String:
	return regra.titulo if regra else str(name)


func _get_configuration_warnings() -> PackedStringArray:
	return avisos


func atualizar() -> void:
	if not regra:
		return
	painel.tela = exportar(regra)
	painel.id = regra.id
	painel.cores = Instrumentos.CORES.duplicate()
	if Engine.is_editor_hint():
		update_configuration_warnings()
	queue_redraw()


func _ready() -> void:
	ensaio = not Engine.is_editor_hint() and get_tree().current_scene == self
	set_process_input(ensaio)
	set_process(not Engine.is_editor_hint() and name in [&"pulso",&"malho",&"mergulho",&"fita"])
	if not ensaio and not Engine.is_editor_hint():
		return
	var dados: Dictionary = preload("res://jogo/torre.tres").dados()
	var perfil = load("res://jogo/progressao.tres").duplicate(true)
	var erro: String = perfil.configurar(dados)
	if erro or not (name in dados.locks or name in dados.games or name in ["armario","otica","reles"]):
		avisos.append(erro if erro else "Confira o nome da raiz do desafio.")
		update_configuration_warnings()
		return
	if ensaio:
		audio = preload("res://jogo/audio.gd").new()
		add_child(audio)
		entrada = preload("res://jogo/entrada.gd").new()
		get_window().focus_exited.connect(entrada.limpar)
		Input.joy_connection_changed.connect(_conexao)
		print("Ensaio de desafio: ",name)
	else:
		for filho in get_children():
			if filho is Control:
				if filho is Grade:
					filho.layout_changed.connect(atualizar)
				filho.item_rect_changed.connect(atualizar)
				filho.visibility_changed.connect(atualizar)
				filho.renamed.connect(atualizar)
		child_order_changed.connect(atualizar)
	regra = Regra.new(str(name),dados)
	atualizar()


func _process(delta: float) -> void:
	if regra and is_visible_in_tree() and not venceu and (regra.id=="pulso" or regra.id in regra.dados.correio.ciclos):
		fracao_ms += minf(delta,0.1)*1000.0
		var indice := 0 if regra.id=="pulso" else 1
		var canal: int = regra.a[indice]
		regra.avancar(int(fracao_ms))
		fracao_ms -= int(fracao_ms)
		if canal!=regra.a[indice]:
			queue_redraw()


func comandos() -> Array:
	var a := regra
	var raio := []
	if a.id == "otica":
		for p in a.feixe():
			raio.append([p.x,p.y])
	painel.cores.ouro = rgb565(destaque)
	painel.cores.agua = rgb565(agua)
	painel.desenhar(a.a,a.dados,a.usados,a.origem,a.erro,a.fluxo() if a.id=="tubos" else [],
		a.peso() if a.id=="lastro" else 0,raio)
	return painel.comandos


func _draw() -> void:
	if not painel.tela:
		draw_string(ThemeDB.fallback_font,Vector2(40,60),"\n".join(avisos),HORIZONTAL_ALIGNMENT_LEFT,-1,20,Color.CORAL)
		return
	comandos()
	painel.pintar(self)
	if venceu:
		draw_rect(Rect2(0,452,1024,148),Color("091922"))
		draw_string(ThemeDB.fallback_font,Vector2(0,530),"Resolvido!    E / R   Repetir      Esc   Sair",HORIZONTAL_ALIGNMENT_CENTER,1024,26,Color("ffc579"))


func jogar(op: int) -> void:
	if op == -1:
		if ensaio:
			get_tree().quit()
		else:
			fechou.emit()
		return
	if not painel.tela or op == -6 or (venceu and op != -3):
		return
	var fim := false
	if op == -3:
		venceu = false
		regra.reiniciar()
		painel.rodas = [0,0,0]
	elif op == -2:
		regra.desfazer()
	elif op == -4:
		regra.reiniciar()
		for n in painel.rodas:
			fim = regra.jogar(n)
	elif op == -5 and regra.segredo:
		regra.erro = ""
	elif op >= 0:
		fim = regra.jogar(op)
	if not fim or regra.id == "pedido":
		var falhou := op == -4 or not regra.erro.is_empty()
		if ensaio:
			audio.painel(regra.id,op,falhou)
		else:
			pulso.emit(regra.id,op,falhou)
	if fim:
		if ensaio:
			audio.premio(regra.id,true)
			venceu = true
		else:
			resolvido.emit(regra.id)
	queue_redraw()


func tocar(p: Vector2) -> void:
	if venceu:
		jogar(-3)
	elif painel.tela:
		jogar(painel.agir(0,0,false,floori(p.x),floori(p.y)))


func tecla(k: int) -> void:
	if k in [KEY_ESCAPE,KEY_BACKSPACE]:
		jogar(-1)
	elif not regra:
		return
	elif k == KEY_R or (venceu and k in [KEY_E,KEY_ENTER,KEY_SPACE]):
		jogar(-3)
	elif venceu:
		return
	elif k == KEY_Z and not regra.segredo:
		jogar(-2)
	elif regra.segredo and k >= KEY_0 and k <= KEY_9:
		regra.erro = ""
		painel.rodas[painel.cursor] = k-KEY_0
		painel.cursor = (painel.cursor+1)%3
		queue_redraw()
	elif painel.tela:
		jogar(painel.agir(int(k==KEY_RIGHT)-int(k==KEY_LEFT),int(k==KEY_DOWN)-int(k==KEY_UP),
			k in [KEY_E,KEY_ENTER,KEY_SPACE],-1,-1))


func _conexao(id: int, ligado: bool) -> void:
	if not ligado and id == entrada.pad.device:
		entrada.limpar()


func _input(e: InputEvent) -> void:
	var k: int = entrada.comando(e,"torre")
	if k:
		tecla(k)
	elif e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT and e.device != -1:
		tocar(e.position)
	elif e is InputEventScreenTouch and e.pressed:
		tocar(e.position)
