@tool
extends Control
## Os filhos marcam os limites para o desenho e o toque. O nome da raiz define a tela.
const Autor = preload("res://addons/c3d_fixed/author.gd")
const Folhas = preload("folhas.gd")
const CATALOGO = preload("catalogo.tres")
const MINIMOS := {
	"Menu":{"Marca":[448,148],"Sair":[110,48],"Jogar":[212,48],"Novo":[212,48],"Visita":[222,48],"Treino":[166,48],"Rodape":[514,32]},
	"Confirmacao":{"Pergunta":[478,52],"Cancelar":[154,48],"Substituir":[196,48]},
	"Pertences":{"Lista":[418,402],"Vitrine":[422,388],"Usar":[124,48],"Voltar":[154,48],"Mapa":[132,48],"Gestos":[258,58]},
	"Leitura":{"Folha":[892,380],"Voltar":[154,48]},
	"Pistas":{"Folha":[826,376],"Voltar":[146,48],"Anterior":[178,48],"Proxima":[178,48]},
	"Quadro":{"Tabela":[448,302],"Voltar":[154,48]},
	"Resultado":{"Luz":[348,98],"Resumo":[794,244],"Voltar":[196,48]}
}
@export_group("Amostra no editor")
@export var campanha_salva := true:
	set(valor):
		campanha_salva = valor
		atualizar()
@export var usar_bilhete := false:
	set(valor):
		usar_bilhete = valor
		atualizar()
@export var resgate := true:
	set(valor):
		resgate = valor
		atualizar()
var arte := Folhas.new()
var erros := PackedStringArray()
var tipo := ""
var dados := {}


func exportar(autor: Autor) -> Dictionary:
	var id := str(name)
	var minimos := {}
	if not id in MINIMOS:
		autor.errors.append("Nome de tela desconhecido: "+id)
		return {}
	if position != Vector2.ZERO or size != Vector2(1024,600) or rotation or scale != Vector2.ONE:
		autor.errors.append(id+": mantenha a raiz em 1024 x 600 na origem")
	for chave in MINIMOS[id]:
		var t: Array = MINIMOS[id][chave]
		minimos[chave] = Vector2(t[0],t[1])
	var limites := Rect2(8,8,1008,584)
	if id in ["Leitura","Pertences","Quadro","Pistas"]:
		limites = Rect2(8,90,1008,502)
	if id=="Confirmacao":
		limites = Rect2(12,302,1000,290)
	var areas := autor.controls(self,minimos,[limites])
	var resultado := {}
	for chave in areas:
		var r: Rect2 = areas[chave]
		if id=="Quadro" and ((chave=="Tabela" and r.end.y>430) or (chave=="Voltar" and r.position.y<482)):
			autor.errors.append("Quadro: reserve a faixa entre 430 e 482 para a legenda")
		if chave=="Vitrine" and (int(r.position.x)%2 or int(r.position.y)%2):
			autor.errors.append("Vitrine: use posicao par no canvas nativo")
		if id=="Menu" and chave in ["Marca","Sair"] and r.end.y>298:
			autor.errors.append("Mantenha a marca e a saida acima da confirmacao")
		resultado[chave] = [int(r.position.x),int(r.position.y),int(r.size.x),int(r.size.y)]
	return resultado


static func carregar(id: String, autor: Autor) -> Dictionary:
	var ruta := "res://interface/telas/"+id+".tscn"
	if not ResourceLoader.exists(ruta):
		autor.errors.append("Falta a cena "+ruta)
		return {}
	var cena := (load(ruta) as PackedScene).instantiate()
	if not cena.has_method("exportar") or str(cena.name)!=id:
		autor.errors.append("Confira o nome e o script da raiz em "+ruta)
		cena.free()
		return {}
	var area: Dictionary = cena.exportar(autor)
	cena.free()
	return area


func _ready() -> void:
	if Engine.is_editor_hint():
		for filho in get_children():
			if filho is Control:
				filho.item_rect_changed.connect(atualizar)
				filho.visibility_changed.connect(atualizar)
				filho.renamed.connect(atualizar)
		child_order_changed.connect(atualizar)
		CATALOGO.changed.connect(atualizar)
	atualizar()


func mostrar(estado: Dictionary) -> void:
	dados = estado
	queue_redraw()


func atualizar() -> void:
	if not is_node_ready():
		return
	tipo = str(name)
	var autor := Autor.new()
	arte.r = exportar(autor)
	arte.c = CATALOGO.dados()
	erros = autor.errors
	if Engine.is_editor_hint():
		update_configuration_warnings()
	if Engine.is_editor_hint() or get_tree().current_scene == self:
		var perfil = load("res://jogo/progressao.tres")
		dados = {"salvo":campanha_salva,"sala":"GALPÃO","vida":72,"indice":0,"aviso":"","confirmar":false,
			"itens":["sinalizador","cantil","bilhete","cartuchos"],"mochila":["cantil","cantil"],
			"treino":false,"municao":8,"bilhete":perfil.bilhete,"total":3,"mares":perfil.mares,
			"nota":["Bilhete do Anselmo",perfil.bilhete],"tempo":1242,"venceu":resgate,"campanha":true,
			"salas":12,"criaturas":18}
		if tipo=="Confirmacao":
			dados.confirmar = true
			dados.caixa = arte.r
			tipo = "Menu"
			arte.r = carregar("Menu",autor)
		elif tipo=="Pertences" and usar_bilhete:
			dados.indice = 2
	queue_redraw()


func _get_configuration_warnings() -> PackedStringArray:
	return erros


func _draw() -> void:
	if erros:
		draw_string(ThemeDB.fallback_font,Vector2(32,140),erros[0],HORIZONTAL_ALIGNMENT_LEFT,-1,18,Color.CORAL)
		return
	if not dados:
		return
	arte.exibir(tipo,dados)
	arte.pintar(self)


static func validar_catalogo(autor: Autor, objetos: Dictionary, bilhete: String) -> void:
	var artefato := Folhas.new()
	var c: Dictionary = CATALOGO.dados()
	var textos := [[c.titulo,9,1],[c.local,32,1],[c.subtitulo,25,1],[c.autoria,34,1],[bilhete,25,6]]
	for item in ["sinalizador","cantil","cartuchos","chave","cobre","ferro","vidro","torre","resgate","volante","fusivel","farol","bilhete"]:
		textos.append([c.nomes.get(item,""),20,1])
		if item != "bilhete":
			textos.append([c.descricoes.get(item,""),25,3])
			if not c.modelos.get(item,item) in objetos:
				autor.errors.append("Modelo de inventario inexistente: "+item)
	for linha in textos:
		var frase: String = linha[0]
		var lista := artefato.linhas(frase,linha[1])
		if not lista or lista.size()>linha[2] or lista.any(func(t): return t.length()>linha[1]):
			autor.errors.append("Texto vazio ou longo demais para o painel: "+frase)
		for i in frase.length():
			if frase.unicode_at(i)<32 or frase.unicode_at(i)>255:
				autor.errors.append("Use caracteres Latin-1 no painel: "+frase)
				break
