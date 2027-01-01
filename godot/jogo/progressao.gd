@tool
extends "res://addons/c3d_fixed/routes.gd"
## Regras comuns ao Godot e ao CelerOS. Guarde uma copia por partida.

@export_group("Ressaca")
@export_range(1.2,4.0,0.1,"suffix:m") var raio_jato := 2.25
@export_range(900,5000,100,"suffix:ms") var intervalo_jato := 2400
@export_range(1,30) var dano_jato := 12
@export_group("Suprimentos")
@export_range(1,99) var carga_inicial := 8
@export_range(1,99) var carga_socorro := 8
@export_range(1,99) var carga_farol := 16
@export_range(1,100) var cura_cantil := 100
@export_range(1,100) var vigor_retomada := 60
@export_range(1,99) var carga_treino := 24
@export_range(1,99) var carga_visita := 32

@export_group("Visita e treino")
## Metros na planta da sala, nas coordenadas X e -Z do Godot.
@export var chegada_visita: Array[float] = [4.7,0.9]
@export_range(-180,180) var angulo_visita := 90
@export var itens_visita: Array[String] = ["sinalizador","cantil","bilhete"]
@export var aviso_visita := "Visita sem salvar. Marque uma sala no mapa, siga as setas turquesa e resgate os sobreviventes."
@export var chegada_treino: Array[float] = [3.1,1.25]
@export_range(-180,180) var angulo_treino := 0
@export var itens_treino: Array[String] = ["sinalizador","cantil"]
@export var aviso_treino := "Treino sem salvar. Use Mira, Atirar e Esquiva. As portas voltam ao menu. Para explorar, escolha Continuar ou Novo jogo."
@export var arraia_treino: Array[float] = [6.9,0.51]

@export_group("Indícios")
@export_range(0.1,3.0,0.05) var escala_item := 1.0
@export_range(0.1,3.0,0.05) var escala_pista := 1.65
@export_range(0.0,1.0,0.01,"suffix:m") var altura_indicio := 0.17
@export_range(0,360,1,"suffix:°/s") var giro_indicio := 150

@export_group("Interações")
@export var escotilha := "A chave de latão gira com um estalo. A escotilha está aberta."
@export var corpo := "O sal já está secando. Não vai se levantar... por enquanto."
@export var radio := "Só chiado. Por baixo dele, algo respira no ritmo das ondas."
@export var eco := "Sem a luz do farol, nenhum barco vai se aproximar."
@export var armario_vazio := "O armário está vazio. Só restou cheiro de graxa."
@export var gerador_ativo := "O gerador ronca. Os ponteiros tremem no verde."
@export var espelhos_alinhados := "Os espelhos estão alinhados. A escada de caracol leva ao átrio."
@export_group("Pistas")
@export_multiline var bilhete := "Troquei o segredo do armário do galpão. São os dois números da maré mais alta e o dia da semana dela. Domingo é 1."
@export var mares: Array[String] = ["2,1","2,4","2,9","3,2","2,7"]

@export_group("Acesso")
## Destino e marco obrigatorio, mesmo que Dalva ja tenha a chave.
@export var barreiras: Dictionary[String,String] = {"atrio":"otica","radio":"tanques","sinos":"pulso","velorio":"dobre","cripta":"velas",
	"sonar":"mosaico",
	"aquario":"carga","fundicao":"carga","cupula":"mergulho","estufa":"malho","telegrafo":"enxerto"}
@export var avisos: Dictionary[String,String] = {
	"aquario":"Leve a caixa de cartas até a marca na Doca.",
	"fundicao":"Libere a carga na bancada leste da Doca.",
	"cupula":"Recupere a lente no mergulho do Aquário.",
	"estufa":"Termine de rebitar a chave na Fundição.",
	"telegrafo":"O Telégrafo precisa da seiva da Estufa.",
	"sinos":"Emita os três pulsos no Sonar para abrir a escotilha.",
	"velorio":"Responda ao sineiro na bancada leste dos Sinos.",
	"cripta":"Apague as nove velas no Velório.",
	"sonar":"Restaure a fileira de placas na bancada leste da Salina.",
	"atrio":"Ligue o gerador e alinhe os espelhos para liberar a escada.",
	"radio":"Escada inundada. Drene a passagem na casa de bombas."
}

@export_group("Objetivos")
@export var ordem_torre: Array[String] = ["cofre","rumo","tubos","tanques","canal","estrelas","lacre","aneis"]
## Cada etapa so aparece depois da anterior. Guincho fornece a chave do bau.
@export var ordem_resgate: Array[String] = ["pedido","recife","lastro","guincho","bau","portao"]
## Identificadores de sala e de marcador em Pontos, separados por barra.
@export var locais: Dictionary[String,String] = {
	"pedido":"radio/canal", "recife":"cartas/rumo", "lastro":"oficina/tubos",
	"guincho":"maquinas/console", "bau":"alojamento/bau", "portao":"galpao/portao"
}
@export var instrucoes: Dictionary[String,String] = {
	"cofre":"Arquivo   /   Abra o cofre de cobre", "rumo":"Cartas   /   Trace a rota das boias",
	"tubos":"Oficina   /   Conecte os tubos", "tanques":"Bombas   /   Drene a passagem",
	"canal":"Rádio   /   Decifre o telegrama", "estrelas":"Vigia   /   Una as estrelas",
	"lacre":"Vigia   /   Abra o cadeado", "aneis":"Lanterna   /   Ajuste os anéis",
	"pedido":"Rádio   /   Envie um SOS", "recife":"Cartas   /   Trace o canal",
	"lastro":"Oficina   /   Ajuste o lastro", "guincho":"Máquinas   /   Libere o guincho",
	"bau":"Alojamento   /   Abra o baú", "portao":"Galpão   /   Abra o portão do cais"
}
var dados: Dictionary


## Dados independentes por sessao. Os dois destinos aplicam a mesma preparacao.
func preparar_modo(modo: String) -> Dictionary:
	var visita := modo == "visita"
	var s := {}
	s.sala = "atrio" if visita else "corredor"
	s.posicao = chegada_visita.duplicate() if visita else chegada_treino.duplicate()
	s.angulo = angulo_visita if visita else angulo_treino
	s.itens = itens_visita.duplicate() if visita else itens_treino.duplicate()
	s.municao = carga_visita if visita else carga_treino
	s.aviso = aviso_visita if visita else aviso_treino
	s.feitos = {}
	s.visitados = {}
	s.coletados = []
	if visita:
		s.feitos.armario = true
		s.feitos.reles = true
		s.feitos.otica = true
		s.visitados.maquinas = true
		for i in range(8):
			s.coletados.append(i)
	return s


## Materializa a sequencia uma unica vez ao abrir a partida ou exportar.
func configurar(torre: Dictionary) -> String:
	dados = torre
	if dados.erros:
		return "\n".join(dados.erros)
	for p in [chegada_visita,chegada_treino,arraia_treino]:
		if p.size()!=2 or not is_finite(p[0]) or not is_finite(p[1]):
			return "Informe duas coordenadas para a visita e o treino"
	for lista in [itens_treino,itens_visita]:
		if lista.count("sinalizador")!=1:
			return "Visita e treino requerem um sinalizador"
		for item in lista:
			if item not in ["sinalizador","cantil","bilhete"]:
				return "Item invalido na visita ou treino: "+item
	dados.drenos_ids = dados.drenos.keys()
	dados.turno_ids = dados.turno.keys()
	dados.rescue = {}
	dados.notas_ids = dados.notes.keys()
	dados.rumos = ""
	for n in preload("mecanismo.gd").RUMO:
		dados.rumos += "NLSO"[int(n)]
	if mares.size() != 5:
		return "O quadro de mares precisa de cinco leituras"
	var leituras := []
	for leitura in mares:
		if leitura.length() != 3 or leitura[1] != "," or not leitura[0].is_valid_int() or not leitura[2].is_valid_int():
			return "Use um digito e uma casa decimal para a mare, por exemplo 2,1"
		leituras.append(int(leitura[0]+leitura[2]))
	var pico: int = leituras.max()
	if leituras.count(pico) != 1:
		return "O bilhete pede uma unica mare mais alta"
	dados.armario = "%02d%d" % [pico,leituras.find(pico)+2]
	dados.especiais.armario[1] = dados.armario
	for destino in barreiras:
		if destino not in dados.rooms or barreiras[destino] not in dados.games and barreiras[destino] not in dados.locks and barreiras[destino] not in ["armario","reles","otica","bau","luz"]:
			return "Barreira desconhecida: " + destino
	var anterior := "luz"
	var usados := {}
	for id in ordem_torre + ordem_resgate:
		if id in usados or not instrucoes.get(id,""):
			return "Etapa repetida ou sem instrucao: " + id
		usados[id] = true
	for id in ["cofre","rumo","tubos","tanques","canal","estrelas","lacre","aneis"]:
		if id not in ordem_torre:
			return "Etapa ausente na torre: " + id
	for id in ["pedido","recife","lastro","guincho","bau","portao"]:
		if id not in ordem_resgate:
			return "Etapa ausente no resgate: " + id
	if ordem_torre.size() != 8 or ordem_resgate.size() != 6:
		return "A torre tem oito etapas e o resgate tem seis"
	for id in instrucoes:
		if id not in usados:
			return "Etapa fora da sequencia: " + id
	if ordem_resgate.is_empty() or ordem_resgate.back() != "portao" or ordem_resgate.find("guincho") >= ordem_resgate.find("bau"):
		return "O guincho deve preceder o bau e o portao deve encerrar o resgate"
	for id in ordem_resgate:
		var local := str(locais.get(id,"")).split("/")
		if local.size() != 2 or local[0] not in dados.rooms or local[0] in dados.rescue:
			return "Use sala/ponto e uma sala distinta por etapa: " + id
		dados.rescue[local[0]] = [id,local[1],anterior]
		anterior = id
	return ""


## A pressao sobe enquanto Dalva fica no alcance do vazamento.
## Reinicia ao sair da area. Uma esquiva no impacto evita o dano.
func vazamento(v: Dictionary, ms: float, distancia2: float, esquiva: bool) -> int:
	v.aviso = ""
	if distancia2>raio_jato*raio_jato:
		v.tempo = 0.0
		return 0
	v.tempo += ms
	if v.tempo>=intervalo_jato:
		v.tempo -= intervalo_jato
		v.aviso = "Jato evitado" if esquiva else "O sal queima! Recue"
		return 0 if esquiva else dano_jato
	v.aviso = "Pressão alta! Esquive" if v.tempo>=intervalo_jato-800 else "Jato de sal! Feche o registro"
	return 0


func pendente(f: Dictionary) -> String:
	if not f.has("luz") or f.has("portao"):
		return ""
	for id in dados.drenos_ids:
		if not f.has(id):
			return id
	return ""


func objetivo(s: Dictionary) -> String:
	var f: Dictionary = s.feitos
	if f.has("fim"):
		return "Resgate concluído   /   Ilhéu Raso"
	if "sinalizador" not in s.mochila:
		return "Procure a arma na bancada"
	if not f.has("armario"):
		return "Abra o armário no galpão" if "bilhete" in s.mochila else "Investigue o alojamento"
	if not s.visitados.has("maquinas") and "chave" not in s.mochila:
		return "Procure a chave no alojamento"
	if not f.has("reles"):
		return "Restaure a energia nas máquinas"
	if not f.has("otica"):
		return "Alinhe os espelhos nas máquinas"
	if s.sala in dados.correio.salas:
		var tarefas: Array = dados.correio.salas[s.sala]
		for j in range(2):
			if not f.has(tarefas[j]):
				return ("Oeste   /   " if j==0 else "Leste   /   ")+dados.games[tarefas[j]][0]
		if f.has("ondas"):
			return "Correio entregue   /   Volte à Oficina pela Doca"
		if f.has("enxerto") and f.has("sextante"):
			return "Dois circuitos ativos   /   Vá ao Telégrafo"
		if s.sala=="aquario" and not f.has("sextante"):
			return "Porta leste   /   Leve a lente à Cúpula"
		if s.sala=="fundicao" and not f.has("enxerto"):
			return "Porta leste   /   Leve a chave à Estufa"
		if not f.has("sextante"):
			return "Doca   /   Porta norte para o Aquário"
		return "Doca   /   Porta leste para a Fundição"
	if s.sala == "salina":
		if not f.has("cristais"):
			return "Salina   /   Conte os cristais a oeste"
		if not f.has("mosaico"):
			return "Salina   /   Ordene as placas a leste"
		if not f.has("pulso"):
			return "Salina   /   Porta leste para o Sonar"
	if s.sala=="sonar" and f.has("pulso") and not f.has("lacres"):
		return "Desvio opcional   /   Sinos ao norte"
	if s.sala=="sinos":
		if f.has("lacres"):
			return "Volte ao Sonar pela porta sul"
		if f.has("dobre"):
			return "Porta oeste   /   Velório"
		return "Sinos   /   Responda a leste" if f.has("sineiro") else "Sinos   /   Leia a carta a oeste"
	if s.sala=="velorio":
		if f.has("lacres"):
			return "Volte aos Sinos pela porta leste"
		return "Porta norte   /   Cripta" if f.has("velas") else "Velório   /   Apague as velas a leste"
	if s.sala=="cripta":
		return "Volte ao Velório pela porta sul" if f.has("lacres") else "Cripta   /   Rompa os lacres a leste"
	if s.sala == "sonar" and not f.has("pulso"):
		return "Sonar   /   Encontre os pares a oeste" if not f.has("ecos") else "Sonar   /   Emita o pulso a leste"
	if not s.visitados.has("atrio"):
		return "Suba a escada nas máquinas"
	if not f.has("luz"):
		if s.sala == "oficina" and not f.has("tubos"):
			return instrucoes["tubos"]
		for tarefa in ordem_torre:
			if not f.has(tarefa):
				if tarefa == "cofre" and not f.has("registro"):
					return "Arquivo   /   Leia o livro de bordo"
				if tarefa == "rumo" and not s.visitados.has("cartas"):
					return "Arquivo   /   Porta oeste para Cartas"
				if tarefa == "rumo" and not f.has("rota"):
					return "Cartas   /   Leia a carta de navegação"
				return instrucoes[tarefa]
		return "Toque na lente para acender o farol"
	var dreno: String = "dreno_"+s.sala
	if dados.drenos.has(dreno) and not f.has(dreno) and not f.has("portao"):
		return "Feche o registro antes que o sal queime"
	if f.has("bau") and pendente(f)!="":
		return aviso_dreno(f)
	for etapa in ordem_resgate:
		if not f.has(etapa):
			return instrucoes[etapa]
	return "Galpão   /   Lance o cabo do bote"


func aviso_dreno(f: Dictionary) -> String:
	return dados.setores[pendente(f)]+"   /   Feche o registro"


func vestigio(f: Dictionary, corpo_id: String) -> String:
	return corpo_id if dados.turno.has(corpo_id) and not f.has(corpo_id) else "corpo"


func chave(s: Dictionary, destino: String, local: String) -> String:
	if s.visitados.has(destino):
		return ""
	return local


func bloqueio(s: Dictionary, destino: String, local: String) -> String:
	if destino=="telegrafo" and not s.feitos.has("sextante"):
		return "O Telégrafo precisa da boia da Cúpula."
	if destino in barreiras and not s.feitos.has(barreiras[destino]):
		return avisos.get(destino,"A passagem está bloqueada.")
	var item := chave(s,destino,local)
	if item != "" and item not in s.mochila:
		return dados.hints.get(item,"Falta a chave: " + item + ".")
	return ""


func abrir(s: Dictionary, destino: String, local: String) -> bool:
	if bloqueio(s,destino,local) != "":
		return false
	var item := chave(s,destino,local)
	if item != "":
		s.mochila.erase(item)
	s.visitados[destino] = true
	return true


func papel(s: Dictionary, ponto: String) -> String:
	var f: Dictionary = s.feitos
	if ponto in dados.drenos:
		return ponto if f.has("luz") and not f.has("portao") and not f.has(ponto) else ""
	if s.sala in dados.rescue:
		var etapa: Array = dados.rescue[s.sala]
		if ponto == etapa[1] and f.has(etapa[2]) and not f.has(etapa[0]):
			return etapa[0]
	if s.sala == "galpao" and ponto == "bote":
		return "bote" if f.has("portao") and not f.has("fim") else ""
	if ponto in ["bau","reserva"]:
		return ""
	var id := ponto
	if s.sala == "atrio" and ponto == "cofre":
		id = "socorro"
	if ponto == "painel":
		id = "reles"
	if ponto == "console":
		id = "otica"
	if id in ["quadro","radio","armario","reles","otica"]:
		return id
	if id in dados.notes:
		return "" if f.has(id) and id not in ["diario","registro","sinal","rota"] else id
	if f.has(id) or id in ordem_resgate:
		return ""
	return id if id in dados.locks or id in dados.games or id == "luz" else ""


func destaque(feitos: Dictionary, id: String) -> float:
	if id == "item":
		return escala_item
	# O radio da mesa e repetivel e ja tem o mostrador aceso. O brilho
	# ao lado dele pertence ao bilhete, ate a coleta.
	if id == "" or id == "porta" or id == "radio" or feitos.has(id):
		return 0.0
	return escala_pista


func rotulo(s: Dictionary, id: String, destino: String, local: String) -> String:
	if id == "porta":
		if bloqueio(s,destino,local) != "":
			return "TRAVA"
		if chave(s,destino,local) != "":
			return "CHAVE"
		return "SUBIR" if destino == "atrio" and s.sala == "maquinas" else "ABRIR"
	if id in dados.turno:
		return "BUSCAR"
	if id in dados.drenos:
		return "FECHAR"
	if id == "item":
		return "PEGAR"
	if id == "corpo" or (id in ["armario","reles","otica"] and s.feitos.has(id)):
		return "OLHAR"
	if id in dados.notes or id == "quadro":
		return "RELER" if s.feitos.has(id) else "LER"
	if id in dados.locks:
		return "COFRE"
	match id:
		"armario":
			return "ABRIR"
		"reles":
			return "RELÉS"
		"otica":
			return "LENTE"
		"radio":
			return "RÁDIO"
		"luz":
			return "LUZ"
		"bote":
			return "PARTIR"
	return "USAR"


func aviso_porta(origem: String, destino: String, nome: String) -> String:
	var escada := (origem == "maquinas" and destino == "atrio") or (origem == "atrio" and destino == "maquinas")
	return ("Escada" if escada else "Porta") + "   /   " + nome


func destrancar(destino: String, item: String) -> String:
	return escotilha if destino == "maquinas" and item == "chave" else ""


func examinar(s: Dictionary, id: String) -> Array:
	if id == "corpo":
		return [corpo]
	if id == "radio":
		return [radio,eco]
	if id in dados.notes:
		var paginas: Array = dados.notes[id].duplicate()
		paginas.pop_front()
		return paginas
	if s.feitos.has(id):
		if id == "armario":
			return [armario_vazio]
		if id == "reles":
			return [gerador_ativo]
		if id == "otica":
			return [espelhos_alinhados]
	return []


func achado(item: String, nome: String, qtd: int, dica: String) -> Array:
	if item == "cartuchos":
		return [str(qtd) + " cartuchos."]
	if item == "sinalizador":
		return [nome + ", com " + str(carga_inicial) + " cartuchos.",dica]
	if item == "bilhete":
		return [nome + ".",bilhete]
	return [nome + "."]


func requisito(s: Dictionary, id: String) -> String:
	if s.sala in dados.correio.salas:
		var dupla: Array = dados.correio.salas[s.sala]
		if id==dupla[1] and not s.feitos.has(dupla[0]):
			return "Comece a oeste. "+dados.games[dupla[0]][0]+"."
	if id == "mosaico" and not s.feitos.has("cristais"):
		return "Sem energia. Regule os cristais na bancada oeste."
	if id == "pulso" and not s.feitos.has("ecos"):
		return "Sinal misturado. Separe os ecos no receptor a oeste."
	if id == "portao" and pendente(s.feitos)!="":
		return "O cais está sob pressão. "+aviso_dreno(s.feitos)
	if id in dados.drenos and papel(s,id)=="":
		return "Registro sem pressão."
	if id == "reles" and "fusivel" not in s.mochila:
		return "Falta um fusível de vidro no painel."
	if id == "otica" and not s.feitos.has("reles"):
		return "O gerador está parado."
	if id == "tanques" and "volante" not in s.mochila:
		return "Falta o volante vermelho da oficina."
	if id == "lacre" and not s.feitos.has("estrelas"):
		return "Trace a constelação no painel da vigia."
	if id == "luz" and not s.feitos.has("aneis"):
		return "Reorganize os anéis no painel junto à entrada."
	if id == "bau" and "resgate" not in s.mochila:
		return "Falta a chave do baú do alojamento."
	if id in ["bote","fim"] and not s.feitos.has("portao"):
		return "Abra o portão do cais."
	return ""


func coletar(s: Dictionary, item: String, quantidade: int) -> void:
	if item == "cartuchos":
		s.municao += quantidade
	else:
		s.mochila.append(item)
	if item == "sinalizador":
		s.municao += carga_inicial


func beber(s: Dictionary) -> bool:
	if s.vida >= 100 or "cantil" not in s.mochila:
		return false
	s.mochila.erase("cantil")
	s.vida = mini(100,s.vida + cura_cantil)
	return true


func premiar(s: Dictionary, id: String) -> Array:
	if s.feitos.has(id):
		return []
	var falta := requisito(s,id)
	if falta != "":
		return [falta]
	if id in ordem_resgate:
		var indice := ordem_resgate.find(id)
		var anterior: String = "luz" if indice == 0 else ordem_resgate[indice-1]
		if not s.feitos.has(anterior):
			return []
	s.feitos[id] = true
	if id in dados.turno:
		var cracha: Array = dados.turno[id]
		var carga := mini(cracha[2],99999-s.municao)
		s.municao += carga
		return [cracha[0]+("   /   +"+str(carga)+" munição" if carga else ""),cracha[1]]
	if id in dados.drenos:
		return [dados.drenos[id]]
	if id == "armario":
		coletar(s,"fusivel",1)
		return [dados.especiais.armario[3],"Fusível de vidro, embrulhado em estopa."]
	if id == "reles":
		s.mochila.erase("fusivel")
		return [dados.especiais.reles[3],"Alinhe os espelhos no console do farol. O barulho acordou alguma coisa."]
	if id == "otica":
		return [dados.especiais.otica[3]]
	if id == "luz":
		coletar(s,"cartuchos",carga_farol)
		return ["Duas pessoas acenam no recife! A ressaca rompeu as linhas do cais. Feche os registros do átrio, arquivo e corredor.",
			"Você guarda " + str(carga_farol) + " cartuchos de emergência. " + instrucoes[ordem_resgate[0]] + "."]
	if id == "bau":
		s.mochila.erase("resgate")
		return ["O baú se abre. Dois coletes e uma corda de reboque. " + instrucoes[ordem_resgate[ordem_resgate.find(id)+1]] + "."]
	if id == "fim":
		var final := ["O guincho puxa o casco para perto. Anselmo ergue Lia do convés coberto de sal. Os dois sobem no bote."]
		var completo: bool = dados.postais.size() > 0
		for postal in dados.postais:
			if not s.feitos.has(postal):
				completo = false
		if s.feitos.has("lacres"):
			final.append("Lia pendura o lacre na proa. Ao nascer do sol a data muda. Continua sendo amanhã.")
		if s.feitos.has("pulso"):
			final.append("Lia imita os três pulsos batendo no casco. Era ela no outro extremo do fio. Dalva responde com os nós dos dedos.")
		if s.feitos.has("ondas"):
			final.append("Do outro lado da baía, seis janelas se acendem. Lia reconhece a padaria pelo cheiro antes mesmo de avistar a placa.")
		if completo:
			final.append(dados.epilogo)
		var equipe: bool = dados.turno_ids.size()>0
		for chave_id in dados.turno_ids:
			if not s.feitos.has(chave_id):
				equipe = false
		if equipe:
			final.append("Dalva liga o rádio e lê cada nome em voz alta. A capitania tenta interromper. Lia segura o botão até o fim da lista.")
		var livre: bool = dados.assombros.size()>0
		for rastro_sala in dados.assombros:
			if not s.feitos.has("outra_"+rastro_sala[0]):
				livre = false
		if livre:
			final.append("Dalva deixa as botas no bote. Na areia, ao lado de cada pegada sua, aparece a marca de uma bota.")
			final.append("Dalva para. As marcas de bota seguem sozinhas até o mar. Pela primeira vez, o silêncio dura.")
		else:
			if s.feitos.has("outra_sonar"):
				final.append("Lia tira o fone do sonar. 'O segundo coração ainda está batendo.' Dalva corta o fio. O som passa para o casco.")
			final.append("Na volta, o feixe corta a névoa. Desta vez, as três sombras no casco se movem juntas.")
		return final
	var regra: Array = dados.games.get(id,dados.locks.get(id,[]))
	if regra.size() > 4:
		coletar(s,regra[4],1)
	if id in ["mergulho","malho","ondas","lacres"]:
		coletar(s,"cartuchos",carga_socorro)
		return [regra[3],str(carga_socorro)+" cartuchos no compartimento da bancada."]
	if id == "pulso":
		coletar(s,"cartuchos",carga_socorro)
		return [regra[3],str(carga_socorro)+" cartuchos e um cantil no armário do sonar."]
	if id == "socorro":
		coletar(s,"cantil",1)
		coletar(s,"cartuchos",carga_socorro)
		return [str(carga_socorro) + " cartuchos e um cantil de água doce. " + regra[3]]
	if id == "tanques":
		s.mochila.erase("volante")
	if id in ordem_resgate and id != "portao":
		return [regra[3] + " " + instrucoes[ordem_resgate[ordem_resgate.find(id)+1]] + "."]
	return [regra[3]]


func caminho(grafo: Dictionary, de: String, ate: String) -> Array:
	return shortest_path(grafo,de,ate,[])


func desvios(f: Dictionary) -> Array:
	return [] if f.has("sextante") and f.has("enxerto") else ["telegrafo"]


func inventario(s: Dictionary) -> Array:
	var itens := []
	if s.feitos.has("luz"):
		itens.append("farol")
	for item in s.mochila:
		if item not in itens:
			itens.append(item)
	if s.municao > 0:
		itens.append("cartuchos")
	return itens


func quadro() -> String:
	var dias := ["Segunda","Terça","Quarta","Quinta","Sexta"]
	var texto := ""
	for i in range(5):
		texto += dias[i] + " " + mares[i] + " m   "
	return texto


## O caderno e os mecanismos consultam as mesmas fichas, inclusive nos saves antigos.
func anotacao(id: String, f: Dictionary, mochila: Array) -> String:
	if id == "armario" and f.has("quadro") and "bilhete" in mochila:
		return dados.especiais.armario[1]
	if id=="dobre" and f.has("sineiro"):
		return "BORDO    /    GRAVE    AGUDO    MÉDIO    GRAVE"
	if id == "rumo" and f.has("rota"):
		return dados.rumos
	if (id == "cofre" and f.has("registro")) or (id == "socorro" and f.has("diario")) or (id == "canal" and f.has("sinal")):
		return dados.locks[id][1]
	if id == "lacre" or id == "guincho":
		var etapas := ["tanques","rumo","canal"] if id == "lacre" else ["recife","lastro","pedido"]
		var numero := ""
		for i in range(3):
			numero += dados.locks[id][1][i] if f.has(etapas[i]) else "?"
		return numero
	return ""


func pistas(f: Dictionary, mochila: Array) -> Array:
	var notas := []
	if "bilhete" in mochila:
		notas.append(["Bilhete do Anselmo",bilhete])
	if f.has("quadro"):
		notas.append(["Marés",quadro()])
	for nome in dados.notas_ids:
		if f.has(nome):
			var recado: Array = dados.notes[nome].duplicate()
			if nome == "registro":
				recado[0] += "   /   Cofre do Arquivo   " + anotacao("cofre",f,mochila)
			elif nome == "diario":
				recado[0] += "   /   Socorro   " + anotacao("socorro",f,mochila)
			elif nome == "rota":
				recado[0] += "   /   " + anotacao("rumo",f,mochila)
			elif nome == "sinal":
				recado[0] += "   /   " + anotacao("canal",f,mochila)
			if nome in dados.postais:
				var lidos := 0
				for postal in dados.postais:
					if f.has(postal):
						lidos += 1
				recado.append(dados.colecao+"   /   "+str(lidos)+" de "+str(dados.postais.size()))
			notas.append(recado)
	if f.has("rota") or f.has("cristais") or f.has("ecos"):
		var pista := "A escotilha no piso de Cartas leva à Salina. Comece na bancada oeste."
		for etapa in ["cristais","mosaico","ecos","pulso"]:
			if f.has(etapa):
				pista = dados.games[etapa][3]
		notas.append(["Três batidas   /   Desvio opcional",pista])
	if f.has("pulso"):
		var dobre := "A escotilha ao norte do Sonar se abriu. Há sinos do outro lado."
		for etapa in ["dobre","velas","lacres"]:
			if f.has(etapa):
				dobre = dados.games[etapa][3]
		notas.append(["O último toque   /   Desvio opcional",dobre])
	if f.has("tubos") or f.has("amarras"):
		var linha := "Abra a escotilha no piso da Oficina. Desembarace os cabos e mova a caixa na Doca."
		if f.has("carga"):
			linha = "Norte da Doca / Aquário e Cúpula. Leste / Fundição e Estufa. Ligue os dois circuitos."
		if f.has("ondas"):
			linha = dados.games.ondas[3]
		elif f.has("sextante") and f.has("enxerto"):
			linha = "Os dois circuitos estão ligados. Entre no Telégrafo pela Cúpula ou pela Estufa."
		notas.append(["Correio das Ilhas",linha,"Boia   /   "+("Ativa" if f.has("sextante") else "Sem luz"),"Seiva   /   "+("Ativa" if f.has("enxerto") else "Sem fluxo")])
	if f.has("estrelas"):
		notas.append(["Constelação","Leia as placas das bombas, das cartas e do rádio, nessa ordem."])
	if f.has("lastro"):
		notas.append(["Guincho","Use o setor da carta, a marca da oficina e a resposta do rádio."])
	if f.has("luz") and not f.has("portao"):
		var folha := ["Rede do cais","A salmoura queima. Recuar alivia a pressão. Esquive no jato ou feche o registro."]
		for dreno in dados.drenos_ids:
			folha.append(dados.setores[dreno]+("   /   Fechado" if f.has(dreno) else "   /   Sob pressão"))
		notas.append(folha)
	var sombras := 0
	var proxima := ""
	for rastro_sala in dados.assombros:
		if f.has("outra_"+rastro_sala[0]):
			sombras += 1
		elif not proxima:
			proxima = rastro_sala[1]
	if sombras or f.has("outra_galpao"):
		var rastro := "O último rastro leva ao mar." if not proxima else "Ainda há passos em "+proxima+"."
		notas.append(["A Outra   /   "+str(sombras)+" de "+str(dados.assombros.size()),"PARE quando ela escutar. FUJA do vermelho ou esquive no bote. Não gaste balas.","Esquive dentro do círculo no clarão branco. Termine sem erros para ganhar um cartucho extra.",rastro])
	var lidos_turno := 0
	for chave_id in dados.turno_ids:
		if f.has(chave_id):
			lidos_turno += 1
	for chave_id in dados.turno_ids:
		if f.has(chave_id):
			var cracha: Array = dados.turno[chave_id]
			notas.append([cracha[0],cracha[1],"Último turno   /   "+str(lidos_turno)+" de "+str(dados.turno_ids.size())])
	if notas.size() == 0:
		notas.append(["Caderno vazio","Examine as anotações da estação."])
	return notas


func placas(f: Dictionary) -> Array:
	var nomes := ["Bombas","Cartas","Rádio"]
	var flags := ["tanques","rumo","canal"]
	var numeros: String = dados.locks.lacre[1]
	if f.has("luz"):
		nomes = ["Carta","Oficina","Rádio"]
		flags = ["recife","lastro","pedido"]
		numeros = dados.locks.guincho[1]
	var lista := []
	for i in range(3):
		lista.append(nomes[i] + "  " + (numeros[i] if f.has(flags[i]) else "?"))
	return lista
