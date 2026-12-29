@tool
extends Resource
## O editor, o jogo e o compilador materializam uma tabela independente por sessao.
const Sala = preload("res://addons/c3d_fixed/room.gd")
const Ponto = preload("res://salas/ponto.gd")
const Ficha = preload("ficha.gd")
const Canvas = preload("res://addons/c3d_fixed/canvas.gd")
const DISCOS := ["guincho","socorro","cofre","canal","lacre"]
const PECAS := {"portao":3,"pedido":2,"recife":16,"lastro":6,"rumo":4,"tubos":9,
	"tanques":3,"estrelas":5,"aneis":3}
const ESPECIAIS := {"armario":0,"reles":6,"otica":4}

@export var salas: Array[PackedScene] = []
## Salas com criaturas ativas desde o inicio da visita.
@export var alas: Array[String] = []
@export var bloqueios: Dictionary[String,String] = {}
@export var desafios: Dictionary[String,Ficha] = {}
@export_group("Ressaca")
## Um registro por sala. O nome em Pontos e dreno_ seguido do nome da sala.
@export var registros: Dictionary[String,String] = {
	"atrio":"A água para de bater nos pilares. Pelo tubo, Dalva ouve três pancadas. É a resposta de Anselmo.",
	"arquivo":"O sal recua das gavetas. Na planta do cais, Anselmo circulou o retorno do corredor.",
	"corredor":"O cano treme e se cala. Sob a ferrugem Dalva lê duas iniciais gravadas a canivete. A e L."
}
@export_group("Postais")
@export var colecao := "Os postais de Lia"
@export_multiline var epilogo := "Dalva tira os postais do bolso. A menina vira o último e assina com o dedo molhado. 'Lia. Agora pode mandar pra casa.'"


func dados() -> Dictionary:
	var d := {"rooms":{},"wings":{},"notes":{},"locks":{},"games":{},"especiais":{},
		"hints":bloqueios.duplicate(),"postais":[],"colecao":colecao,"epilogo":epilogo,
		"weights":[2,5,7,9,11,13],"capacities":[8,5,3],
		"edges":[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3],[1,4],[4,2]],"erros":[]}
	d.turno = {}
	d.drenos = {}
	d.setores = {}
	for local in registros:
		d.drenos["dreno_"+local] = registros[local]
		d.setores["dreno_"+local] = local
	var campos := {}
	for id in DISCOS:
		var ficha = desafios.get(id)
		var codigo: String = ficha.codigo if ficha else ""
		var digitos := "012345" if id == "canal" else "0123456789"
		if codigo.length()!=3 or not Array(codigo.split("")).all(func(c): return c in digitos):
			d.erros.append(id+": confira o codigo de tres digitos. Permitidos "+digitos)
			continue
		var sinais := []
		for i in 3:
			campos[id+str(i+1)] = codigo[i]
			if id == "canal":
				sinais.append(".".repeat(int(codigo[i]))+"-".repeat(5-int(codigo[i])))
		if id == "canal":
			campos.sinais = "   /   ".join(sinais)
	for id in DISCOS + PECAS.keys() + ESPECIAIS.keys():
		var ficha: Ficha = desafios.get(id)
		if not ficha:
			d.erros.append("Falta a ficha de "+id)
			continue
		if ficha.titulo.strip_edges().is_empty() or ficha.instrucao.strip_edges().is_empty():
			d.erros.append(id+": falta titulo ou instrucao")
		if id not in DISCOS and ficha.codigo:
			d.erros.append(id+": este desafio nao usa codigo manual")
		if ficha.premio and (id in ESPECIAIS or ficha.premio not in preload("res://interface/catalogo.tres").nomes):
			d.erros.append(id+": premio invalido")
		var valor = ficha.codigo if id in DISCOS else PECAS.get(id,ESPECIAIS.get(id))
		var regra := [ficha.titulo,valor,ficha.instrucao,ficha.resposta.format(campos)]
		if ficha.premio:
			regra.append(ficha.premio)
		var grupo: Dictionary = d.locks if id in DISCOS else d.especiais if id in ESPECIAIS else d.games
		grupo[id] = regra
	for id in desafios:
		if id not in DISCOS and id not in PECAS and id not in ESPECIAIS:
			d.erros.append("Desafio sem mecanismo: "+id)
	var pontos := {}
	for cena in salas:
		if not cena or not cena.can_instantiate():
			d.erros.append("Falta a cena de uma sala")
			continue
		var sala = cena.instantiate()
		var nome := str(sala.name)
		if not sala is Sala or not sala.has_node("Pontos") or cena.resource_path != "res://salas/"+nome+".tscn" or nome in d.rooms:
			d.erros.append("Sala repetida ou invalida: "+nome)
			sala.free()
			continue
		d.rooms[nome] = sala.title
		for encontro in sala.get_node("Encontros").get_children():
			if encontro.cracha or encontro.recado:
				var chave := nome+"/"+str(encontro.name)
				if not encontro.cracha or not encontro.recado or encontro.cracha.length()>28 or Canvas.new().linhas(encontro.recado,43).size()>4:
					d.erros.append("Confira o cracha e o recado em "+chave)
				d.turno[chave] = [encontro.cracha,encontro.recado,encontro.cartuchos]
		for ponto in sala.get_node("Pontos").get_children():
			if not ponto is Ponto:
				d.erros.append(nome+"/Pontos/"+str(ponto.name)+": falta o script de ponto")
				continue
			var id := str(ponto.name)
			pontos[id] = pontos.get(id,0)+1
			if id in d.drenos and (id!="dreno_"+nome or ponto.item or ponto.leitura or ponto.indice>=0):
				d.erros.append("Registro fora da sala ou sobreposto a outro evento: "+id)
			if not ponto.leitura:
				continue
			if ponto.indice >= 0 or ponto.item or id in desafios or id in ["radio","quadro","luz","painel","console","bau","reserva","bote","fim","corpo","item","porta","seen"]:
				d.erros.append(nome+"/Pontos/"+id+": separe a leitura das outras acoes")
			var paginas: Array = ponto.leitura.paginas()
			var altura := 0
			for i in range(1,paginas.size()):
				paginas[i] = paginas[i].format(campos)
				var canvas := Canvas.new()
				altura += canvas.linhas(paginas[i],48).size()*34+10
				if canvas.linhas(paginas[i],43).size()>4 or "{" in paginas[i]:
					d.erros.append(id+": confira o tamanho e os campos da pagina "+str(i))
			if not paginas[0] or paginas.size()<2 or altura>300:
				d.erros.append(id+": preencha titulo e texto em uma unica folha")
			d.notes[id] = paginas
			if ponto.leitura.postal:
				d.postais.append(id)
		sala.free()
	for id in d.drenos:
		d.setores[id] = d.rooms.get(d.setores[id],"")
		if pontos.get(id,0)!=1 or not d.drenos[id] or Canvas.new().linhas(d.drenos[id],43).size()>4:
			d.erros.append("Confira o registro em Pontos e o texto de "+id)
	for id in d.notes:
		if pontos[id] != 1:
			d.erros.append("Nome de leitura repetido: "+id)
	for nome in alas:
		if nome not in d.rooms:
			d.erros.append("Ala desconhecida: "+nome)
		d.wings[nome] = 1
	if d.postais and (not colecao or not epilogo or Canvas.new().linhas(epilogo,43).size()>4):
		d.erros.append("Confira o nome e o epilogo dos postais")
	return d
