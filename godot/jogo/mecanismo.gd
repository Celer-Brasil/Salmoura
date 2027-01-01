@tool
extends "res://addons/c3d_fixed/cycles.gd"
## Regras puras dos mecanismos. A interface so escolhe uma jogada.

const RUMO := "01210"
const INICIAIS := {
	"dobre":[], "velas":[1,1,1,0,0,0,1,0,1], "lacres":[2,5,1,3,4,6,1],
	"amarras":[3,1,4,0,5,2], "carga":[20,12], "liga":[0,0,0,0,0,0], "malho":[0,0],
	"viveiro":[], "enxerto":[1,2,3,3,1,2,2,3,1,0,0,0],
	"cardume":[2,3,5,6,7,9,12,15], "mergulho":[0,1,2],
	"orbita":[0], "sextante":[], "fita":[0,0], "ondas":[0,0,0],
	"cristais":[0,0,0,0,0,0,0,0], "mosaico":[2,6,4,1,5,3,0,7,8], "ecos":[], "pulso":[0],
	"portao": [6,5,5], "pedido": [], "recife": [0], "lastro": [], "rumo": [],
	"tubos": [5,5,3,12,5,6,9,5,5], "tanques": [8,0,0], "estrelas": [0], "aneis": [0,0,0],
	"reles": [1,1,1,0,1,0], "otica": [1,1,0,0]
}
const ESPELHOS := [Vector2i(1,2), Vector2i(1,0), Vector2i(3,0), Vector2i(3,1)]
const VETORES := [Vector2i.UP, Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT]
var id: String
var dados: Dictionary
var a: Array
var origem := -1
var usados := 0
var historico := []
var erro := ""
var titulo: String
var instrucao: String
var quantidade: int
var segredo := ""


func _init(nome: String, config: Dictionary) -> void:
	id = nome
	dados = config
	var especiais: Dictionary = dados.especiais
	var regra: Array = especiais.get(id, dados.locks.get(id, dados.games.get(id, [])))
	titulo = regra[0]
	instrucao = regra[2]
	if regra[1] is String:
		segredo = regra[1]
		quantidade = 10
	else:
		quantidade = int(regra[1])
	reiniciar()


func reiniciar() -> void:
	a = INICIAIS.get(id, []).duplicate()
	origem = -1
	usados = 0
	erro = ""
	historico.clear()
	if id in dados.correio.ciclos:
		avancar(0)


func lembrar() -> void:
	if historico.size() == 48:
		historico.pop_front()
	historico.append([a.duplicate(), usados])


func desfazer() -> void:
	erro = ""
	if origem >= 0:
		origem = -1
	elif historico.size() > 0:
		var passo: Array = historico.pop_back()
		a = passo[0]
		usados = passo[1]


func feixe() -> Array[Vector2i]:
	var p := Vector2i(0, 2)
	var dir := Vector2i.RIGHT
	var pontos: Array[Vector2i] = [p]
	while Rect2i(0, 0, 5, 3).has_point(p):
		p += dir
		pontos.append(p)
		var i := ESPELHOS.find(p)
		if i >= 0:
			dir = Vector2i(dir.y, dir.x) * (1 if a[i] else -1)
	return pontos


func fluxo() -> Array[int]:
	var p := Vector2i.ZERO
	var entrada := 8
	var visitados: Array[int] = []
	while Rect2i(0, 0, 3, 3).has_point(p):
		var i := p.x + 3*p.y
		if i in visitados or not (a[i] & entrada):
			break
		visitados.append(i)
		var saida: int = a[i] ^ entrada
		if i == 8 and saida == 2:
			visitados.append(9)
			break
		var rumo := [1,2,4,8].find(saida)
		p += VETORES[rumo]
		entrada = 1 << ((rumo+2) % 4)
	return visitados


func peso() -> int:
	var soma := 0
	for i in a:
		soma += int(dados.weights[i])
	return soma


## A fase vai e volta em 2400 ms. O comando usa a ultima posicao desenhada.
func avancar(ms: int) -> void:
	if id == "pulso" and usados < 3:
		a[0] = (a[0]+maxi(0,ms))%2400
	if id in dados.correio.ciclos and (id!="fita" or usados==0):
		var ciclo: Dictionary = dados.correio.ciclos[id]
		a[0] = (a[0]+maxi(0,ms))%ciclo.duration
		a[1] = cycle_index(ciclo,a[0]) if id=="fita" else cycle_at(ciclo,a[0])


func nivel(tubo: int) -> int:
	var n := 0
	while n<3 and a[3*tubo+n]!=0:
		n += 1
	return n


func passo(de: int, para: int) -> bool:
	return para>=0 and para<25 and para not in [1,9,13,16,18] and (absi(para-de)==5 or (absi(para-de)==1 and maxi(de,para)%5!=0))


func jogar(i: int) -> bool:
	erro = ""
	if i < 0 or i >= quantidade:
		return false
	if segredo or id in ["pedido", "rumo"]:
		var codigo := segredo if segredo else ("000111000" if id == "pedido" else RUMO)
		if a.size() == codigo.length():
			reiniciar()
		lembrar()
		a.append(i)
		if a.size() < codigo.length():
			return false
		var digitado := ""
		for n in a:
			digitado += str(n)
		if digitado == codigo:
			return true
		erro = "Sequência incorreta. Tente novamente."
		return false
	match id:
		"dobre":
			if a.size()==4:
				reiniciar()
			lembrar()
			a.append(i)
			if a.size()<4:
				return false
			if a[0]==0 and a[1]==1 and a[2]==2 and a[3]==0:
				return true
			erro = "O sino não respondeu. Inverta a ordem dos quatro toques."
			return false
		"velas":
			lembrar()
			usados += 1
			for j in range(9):
				if absi(i-j)==3 or (absi(i-j)==1 and maxi(i,j)%3!=0) or i==j:
					a[j] = 1-a[j]
			return 1 not in a
		"lacres":
			if not a[i]:
				erro = "Esse lacre já caiu."
				return false
			if origem<0:
				origem = i
				return false
			var de := origem
			origem = -1
			if de==i:
				return false
			for j in range(mini(i,de)+1,maxi(i,de)):
				if a[j]:
					erro = "Há outro lacre entre esses dois."
					return false
			if a[de]+a[i]!=7:
				erro = "A soma deve ser sete."
				return false
			lembrar()
			a[de] = 0
			a[i] = 0
			usados += 1
			return usados==3
		"amarras","cardume","enxerto":
			if origem<0:
				if (id=="cardume" and i not in a) or (id=="enxerto" and nivel(i)==0):
					erro = "Escolha uma origem ocupada."
				else:
					origem = i
				return false
			var de := origem
			origem = -1
			if de==i:
				return false
			if id=="amarras":
				lembrar()
				var ponta: int = a[de]
				a[de] = a[i]
				a[i] = ponta
				return a==[0,1,2,3,4,5]
			if id=="cardume":
				var meio := (i+de)>>1
				if i in a or meio not in a or not (absi(i-de)==8 or (absi(i-de)==2 and i>>2==de>>2)):
					erro = "Pule um peixe na horizontal ou na vertical."
					return false
				lembrar()
				a.erase(meio)
				a[a.find(de)] = i
				return a.size()==1
			var pos := 3*de+nivel(de)-1
			var alto := nivel(i)
			if alto==3 or (alto>0 and a[3*i+alto-1]!=a[pos]):
				erro = "Use um tubo vazio ou da mesma espécie."
				return false
			lembrar()
			a[3*i+alto] = a[pos]
			a[pos] = 0
			for j in range(4):
				if a[j*3]!=a[j*3+1] or a[j*3]!=a[j*3+2]:
					return false
			return true
		"carga":
			var frente: int = 2*i-a[0]
			if not passo(a[0],i) or (i==a[1] and not passo(i,frente)):
				erro = "Ande uma casa livre ou empurre em linha reta."
				return false
			lembrar()
			if i==a[1]:
				a[1] = frente
			a[0] = i
			return a[1]==8
		"liga":
			lembrar()
			a[i] = (a[i]+1)%3
			var saldo := 0
			for j in range(6):
				saldo += [1,4,6,8,10,13][j]*[0,1,-1][a[j]]
			return not a.count(0) and saldo==0
		"malho","mergulho":
			if usados>=6:
				return false
			if id=="malho" and (a[1]+5*usados)%9!=i:
				erro = "Rebite frio. Mire no disco aceso."
				return false
			if id=="mergulho" and a[2]+i-2+a[1]-1!=dados.correio.profundidades[usados]:
				erro = "Compense a corrente. O sino ficou na mesma altura."
				return false
			lembrar()
			if id=="mergulho":
				a[2] = dados.correio.profundidades[usados]
			usados += 1
			a[0] = 0
			avancar(0)
			return usados==6
		"viveiro":
			if i in a:
				lembrar()
				a.erase(i)
				return false
			for j in a:
				var dx := absi(i%5-j%5)
				var dy := absi(int(i*0.2)-int(j*0.2))
				if dx==0 or dy==0 or dx==dy:
					erro = "Outra muda já ocupa essa linha, coluna ou diagonal."
					return false
			lembrar()
			a.append(i)
			return a.size()==5
		"orbita":
			var u: int = a.back()
			if i>=14 or i in a or absi(i%4-u%4)*absi((i>>2)-(u>>2))!=2:
				erro = "Salte em L para uma estrela livre. Desfaça se ficar sem saída."
				return false
			lembrar()
			a.append(i)
			return a.size()==14
		"sextante":
			if i in a:
				return false
			lembrar()
			a.append(i)
			return i==dados.correio.boia
		"fita":
			var serie: Array = dados.correio.ciclos.fita.channels
			if usados>=serie.size():
				return false
			lembrar()
			if i!=serie[usados]:
				erro = "A fita voltou ao início. Observe outra vez."
				usados = 0
				a = [0,0]
				return false
			usados += 1
			return usados==serie.size()
		"ondas":
			lembrar()
			a[i] = (a[i]+1)%6
			return a==dados.correio.fases
		"cristais":
			lembrar()
			var delta := -1 if usados & (1<<i) else 1
			usados ^= 1<<i
			a[i>>2] += delta
			a[4+i%4] += delta
			return a == dados.sal.totais
		"mosaico":
			var vazio := a.find(0)
			var distancia := absi(i-vazio)
			if distancia != 3 and (distancia != 1 or maxi(i,vazio)%3 == 0):
				erro = "Deslize uma placa ao lado da casa vazia."
				return false
			lembrar()
			a[vazio] = a[i]
			a[i] = 0
			usados += 1
			return a == [1,2,3,4,5,6,7,8,0]
		"ecos":
			# Os dois canais errados ficam visiveis ate a proxima escolha.
			if usados & (1<<i) or (a.size()==1 and a[0]==i):
				return false
			lembrar()
			if a.size()==2:
				a.clear()
			a.append(i)
			if a.size()==2:
				if dados.sal.pares[a[0]] != dados.sal.pares[i]:
					erro = "Ecos diferentes. Escolha o próximo canal."
					return false
				usados |= (1<<i) | (1<<a[0])
				a.clear()
			return usados == 4095
		"pulso":
			if usados >= 3:
				return false
			var fase := 1200-absi(1200-a[0])
			if absi(fase-dados.sal.alvos[usados]) > dados.sal.janela:
				erro = "Fora da faixa. Aguarde a próxima passagem."
				return false
			lembrar()
			usados += 1
			a[0] = 0
			return usados == 3
		"reles":
			lembrar()
			for j in range(maxi(0, i-1), mini(6, i+2)):
				a[j] ^= 1
			return 0 not in a
		"otica":
			lembrar()
			a[i] ^= 1
			return feixe().back() == Vector2i(5, 1)
		"portao":
			lembrar()
			a[i] = (a[i]+1) % 8
			a[(i+1)%3] = (a[(i+1)%3]+7) % 8
			return a == [0,0,0]
		"recife":
			var ultimo: int = a.back()
			if i in [5,6] or i in a or absi(i%4-ultimo%4) + absi((i>>2)-(ultimo>>2)) != 1:
				erro = "Navegue uma casa livre, sem diagonais."
				return false
			if i == 4 and a.size() != 13:
				erro = "Ainda há água a explorar."
				return false
			lembrar()
			a.append(i)
			return i == 4
		"lastro":
			if i not in a and a.size() == 3:
				erro = "Retire um peso antes de trocar."
				return false
			lembrar()
			if i in a:
				a.erase(i)
			else:
				a.append(i)
			return a.size() == 3 and peso() == 24
		"tubos":
			lembrar()
			a[i] = ((a[i]<<1) & 15) | (a[i]>>3)
			return 9 in fluxo()
		"estrelas":
			for j in range(dados.edges.size()):
				var par: Array = dados.edges[j]
				if i != a.back() and i in par and a.back() in par and not (usados & (1<<j)):
					lembrar()
					usados |= 1<<j
					a.append(i)
					return a.size() == dados.edges.size()+1
			erro = "Sem ligação livre. Desfaça um passo."
		"tanques", "aneis":
			if origem < 0:
				if (i not in a if id == "aneis" else a[i] == 0):
					erro = "Escolha uma origem ocupada."
				else:
					origem = i
				return false
			var de := origem
			origem = -1
			if de == i:
				return false
			if id == "tanques":
				var litros := mini(a[de], int(dados.capacities[i])-a[i])
				if not litros:
					erro = "Tanque cheio."
					return false
				lembrar()
				a[de] -= litros
				a[i] += litros
				return a == [4,4,0]
			var menor := a.find(de)
			if i in a and menor > a.find(i):
				erro = "Só cabe um anel menor por cima."
				return false
			lembrar()
			a[menor] = i
			return a == [2,2,2]
	return false
