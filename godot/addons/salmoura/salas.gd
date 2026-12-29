@tool
extends AcceptDialog
## Navega pelos fundos ja gerados sem instanciar as salas ou carregar o jogo.

const VARIANTES := preload("res://ferramentas/exportar.gd").VARIANTES

var busca := LineEdit.new()
var lista := ItemList.new()
var cameras := OptionButton.new()
var previa := TextureRect.new()
var aviso := Label.new()
var sala := Button.new()
var cenario := Button.new()
var ensaio := Button.new()
var salas: Array[Dictionary] = []
var atual := ""


func _ready() -> void:
	title = "Salmoura  /  Navegador de salas"
	get_ok_button().text = "Fechar"
	var escala := EditorInterface.get_editor_scale()
	var corpo := VBoxContainer.new()
	add_child(corpo)
	busca.placeholder_text = "Buscar sala ou câmera"
	busca.clear_button_enabled = true
	corpo.add_child(busca)
	var linha := HBoxContainer.new()
	linha.size_flags_vertical = Control.SIZE_EXPAND_FILL
	corpo.add_child(linha)
	lista.custom_minimum_size.x = 190 * escala
	linha.add_child(lista)
	var painel := VBoxContainer.new()
	painel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	linha.add_child(painel)
	painel.add_child(cameras)
	previa.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	previa.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	previa.size_flags_vertical = Control.SIZE_EXPAND_FILL
	painel.add_child(previa)
	painel.add_child(aviso)
	var acoes := HBoxContainer.new()
	painel.add_child(acoes)
	sala.text = "Editar sala"
	cenario.text = "Editar cenário"
	ensaio.text = "Ensaiar no computador"
	for botao in [sala, cenario, ensaio]:
		botao.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		acoes.add_child(botao)
	sala.pressed.connect(_editar.bind("salas"))
	cenario.pressed.connect(_editar.bind("cenarios"))
	ensaio.pressed.connect(_ensaiar)
	busca.text_changed.connect(_filtrar)
	lista.item_selected.connect(_selecionar)
	lista.item_activated.connect(func(i): _selecionar(i); _editar("salas"))
	cameras.item_selected.connect(_mostrar)
	visibility_changed.connect(_visibilidade)


func _visibilidade() -> void:
	if not visible:
		previa.texture = null
		salas.clear()
		lista.clear()


func abrir() -> void:
	salas.clear()
	for arquivo in DirAccess.get_files_at("res://salas"):
		if arquivo.get_extension() != "tscn":
			continue
		var id := arquivo.get_basename()
		var vistas: Array[Dictionary] = []
		_ler_fundos(id, "", vistas)
		for variante in VARIANTES.get(id, []):
			_ler_fundos(variante, str(variante).capitalize() + " · ", vistas)
		var nome := id.capitalize()
		var cena := load("res://salas/" + arquivo) as PackedScene
		if cena:
			var estado := cena.get_state()
			for i in estado.get_node_property_count(0):
				if estado.get_node_property_name(0, i) == &"title":
					nome = str(estado.get_node_property_value(0, i)).capitalize()
					break
		salas.append({"id":id, "nome":nome, "vistas":vistas})
	busca.clear()
	_filtrar("")
	popup_centered_clamped(Vector2i(Vector2(820, 580) * EditorInterface.get_editor_scale()), 0.9)
	busca.grab_focus.call_deferred()


func _ler_fundos(id: String, prefixo: String, vistas: Array[Dictionary]) -> void:
	var pasta := "res://fundos/" + id
	if not FileAccess.file_exists(pasta + "/c3d.json"):
		return
	var dados = JSON.parse_string(FileAccess.get_file_as_string(pasta + "/c3d.json"))
	if not dados is Dictionary or not dados.get("views") is Array:
		return
	for i in dados.views.size():
		if not dados.views[i] is Dictionary:
			continue
		var nome := str(dados.views[i].get("name", i))
		vistas.append({"nome":prefixo + nome.capitalize(), "id":nome, "png":pasta + "/%d.png" % i})


func _filtrar(termo: String) -> void:
	lista.clear()
	termo = termo.strip_edges()
	var escolhido := 0
	for item in salas:
		var indices: Array[int] = []
		var incluir: bool = termo.is_empty() or item.id.findn(termo) >= 0 or item.nome.findn(termo) >= 0
		for i in item.vistas.size():
			var v: Dictionary = item.vistas[i]
			if incluir or v.nome.findn(termo) >= 0 or v.id.findn(termo) >= 0:
				indices.append(i)
		if incluir or not indices.is_empty():
			var pos := lista.add_item(item.nome)
			lista.set_item_metadata(pos, [item, indices])
			if item.id == atual:
				escolhido = pos
	if lista.item_count > 0:
		lista.select(escolhido)
		lista.ensure_current_is_visible()
		_selecionar(escolhido)
	else:
		_selecionar(-1)


func _selecionar(i: int) -> void:
	cameras.clear()
	previa.texture = null
	sala.disabled = i < 0
	ensaio.disabled = i < 0
	cenario.disabled = true
	cameras.disabled = true
	if i < 0:
		aviso.text = "Nenhuma sala encontrada"
		return
	var dados: Array = lista.get_item_metadata(i)
	atual = dados[0].id
	cenario.disabled = not ResourceLoader.exists("res://cenarios/" + atual + ".tscn")
	for indice in dados[1]:
		var v: Dictionary = dados[0].vistas[indice]
		cameras.add_item(v.nome)
		cameras.set_item_metadata(cameras.item_count - 1, v.png)
	cameras.disabled = cameras.item_count == 0
	if cameras.disabled:
		aviso.text = "Sala sem fundos gerados"
	else:
		cameras.select(0)
		_mostrar(0)


func _mostrar(i: int) -> void:
	var png: String = cameras.get_item_metadata(i)
	previa.texture = load(png) if ResourceLoader.exists(png) else null
	aviso.text = "Câmera %d de %d" % [i + 1, cameras.item_count] if previa.texture else "Fundo indisponível"


func _editar(pasta: String) -> void:
	hide()
	EditorInterface.open_scene_from_path.call_deferred("res://%s/%s.tscn" % [pasta, atual])


func _ensaiar() -> void:
	if EditorInterface.is_playing_scene() or not EditorInterface.get_unsaved_scenes().is_empty():
		aviso.text = "Pare o jogo e salve as cenas antes de ensaiar."
		return
	hide()
	EditorInterface.play_custom_scene.call_deferred("res://salas/" + atual + ".tscn")
