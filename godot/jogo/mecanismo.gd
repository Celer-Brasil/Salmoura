@tool
extends RefCounted
## Regras puras dos 17 mecanismos. A interface so escolhe uma jogada.

const INICIAIS := {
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


func jogar(i: int) -> bool:
	erro = ""
	if i < 0 or i >= quantidade:
		return false
	if segredo or id in ["pedido", "rumo"]:
		var codigo := segredo if segredo else ("000111000" if id == "pedido" else "01210")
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
