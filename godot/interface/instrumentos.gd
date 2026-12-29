@tool
extends "res://addons/c3d_fixed/canvas.gd"
## Comandos comuns ao editor, ao jogo e ao pacote da S31. As areas usam centro, largura e altura.
const CORES := {"fundo":0x0863,"painel":0x10e5,"borda":0x2249,"escuro":0x11e7,
	"agua":0x4df8,"gelo":0xb71b,"ouro":0xfd8a,"papel":0xef9b,"cinza":0x9492,"aviso":0xfc30}
var tela: Dictionary
var cursor := 0
var rodas := [0,0,0]
var cores := CORES
var id: String


func dentro(p: Array, x: int, y: int) -> bool:
	var a: int = p[0] - (p[2] >> 1)
	var b: int = p[1] - (p[3] >> 1)
	return x >= a and y >= b and x < a+p[2] and y < b+p[3]


## -1 voltar, -2 desfazer, -3 reiniciar, -4 conferir, -5 redesenhar, -6 ocioso.
func agir(dx: int, dy: int, acao: bool, x: int, y: int) -> int:
	if dentro(tela.voltar,x,y):
		return -1
	var n: int = tela.pecas.size()
	if tela.discos:
		if dentro(tela.abrir,x,y) or acao:
			return -4
		cursor = (cursor+dx+3)%3
		for j in range(3):
			if dentro(tela.pecas[j],x,y):
				cursor = j
				dy = -1
			elif dentro(tela.pecas[j+3],x,y):
				cursor = j
				dy = 1
		rodas[cursor] = (rodas[cursor]+10-dy)%10
		return -5 if dx or dy else -6
	if dentro(tela.desfazer,x,y):
		return -2
	if dentro(tela.reiniciar,x,y):
		return -3
	if dx or dy:
		cursor = (cursor+dx+dy*tela.passo+n)%n
		return -5
	if acao:
		return cursor
	for j in range(n):
		if dentro(tela.pecas[j],x,y):
			cursor = j
			return j
	return -6


func moldura(p: Array, borda: int, fundo: int) -> void:
	var x: int = p[0]-(p[2]>>1)
	var y: int = p[1]-(p[3]>>1)
	caixa(x,y,p[2],p[3],10,borda)
	caixa(x+3,y+3,p[2]-6,p[3]-6,8,fundo)


func botao(p: Array, nome: String, quente: bool) -> void:
	moldura(p,cores.ouro if quente else cores.borda,cores.ouro if quente else cores.escuro)
	texto(p[0],p[1],nome,1,cores.fundo if quente else cores.gelo)


func cadeado(segredo: String) -> void:
	if id != "canal":
		texto(512,110,"CADEADO   /   3 DÍGITOS",1,cores.agua)
	for i in range(3):
		var p: Array = tela.pecas[i]
		var q: Array = tela.pecas[i+3]
		var x: int = p[0]
		var topo: int = p[1]+(p[3]>>1)+12
		var fim: int = q[1]-(q[3]>>1)-12
		if id == "canal":
			for j in range(5):
				var u: int = x-44+22*j
				if j < int(segredo[i]):
					disco(u,110,5,cores.ouro)
				else:
					caixa(u-8,107,16,6,2,cores.gelo)
		botao(p,"+",false)
		botao(q,"-",false)
		caixa(x-(p[2]>>1),topo,p[2],fim-topo,9,cores.painel)
		if cursor == i:
			caixa(x-(p[2]>>1),fim-4,p[2],4,1,cores.agua)
		texto(x,(topo+fim)>>1,str(rodas[i]),3,cores.ouro)
	botao(tela.abrir,"ABRIR",true)


func mostrador(i: int, x: int, y: int, a: Array, dados: Dictionary) -> void:
	if id == "portao":
		disco(x,y-14,86,cores.borda)
		disco(x,y-14,79,cores.fundo)
		for j in range(8):
			var ang := j*PI/4.0
			disco(x+int(68*sin(ang)),y-14-int(68*cos(ang)),4 if j else 7,cores.cinza if j else cores.ouro)
		var rad: float = a[i]*PI/4.0
		traco(x,y-14,x+int(56*sin(rad)),y-14-int(56*cos(rad)),8,cores.agua if a[i] else cores.ouro)
		disco(x,y-14,10,cores.papel)
		texto(x,y+92,"ABC"[i],1,cores.gelo)
	elif id == "tanques":
		caixa(x-67,y-99,134,154,10,cores.fundo)
		var k := int(dados.capacities[i])
		for j in range(k):
			caixa(x-59,y+30-j*17,118,14,2,cores.agua if j<a[i] else cores.borda)
		texto(x,y+84,str(a[i])+" / "+str(k)+" L",1,cores.gelo)
	else:
		caixa(x-6,y-90,12,136,4,cores.cinza)
		caixa(x-90,y+46,180,9,3,cores.cinza)
		var altura := y+26
		for j in range(3):
			var indice := 2-j
			if a[indice] == i:
				var w := 41+indice*21
				caixa(x-w,altura-17,2*w,34,8,[cores.ouro,cores.agua,cores.gelo][indice])
				texto(x,altura,str(indice+1),1,cores.fundo)
				altura -= 41
		texto(x,y+84,"ABC"[i],1,cores.gelo)


func peca(i: int, a: Array, dados: Dictionary, origem: int, fluxo: Array) -> void:
	var p: Array = tela.pecas[i]
	var x: int = p[0]
	var y: int = p[1]
	var cor: int = cores.ouro if cursor == i else cores.agua if i == origem else cores.borda
	var ativo := i in a
	var face: int = cores.painel
	if id == "recife":
		face = cores.cinza if i == 5 or i == 6 else cores.agua if ativo else cores.escuro
	elif id == "lastro" and ativo:
		face = cores.agua
	elif id == "pedido":
		face = cores.escuro
	if id in ["otica","rumo","estrelas"]:
		var raio := mini(p[2],p[3])>>1
		disco(x,y,raio,cor)
		disco(x,y,raio-4,cores.escuro)
		if id == "otica":
			var delta := 23 if a[i] else -23
			traco(x-23,y-delta,x+23,y+delta,6,cores.papel)
		elif id == "rumo":
			texto(x,y,"NLSO"[i],2,cores.gelo)
		else:
			if a.back() == i:
				disco(x,y,raio-10,cores.agua)
			texto(x,y,"ABCDE"[i],1,cores.fundo if a.back() == i else cores.gelo)
		return
	moldura(p,cor,face)
	match id:
		"reles":
			disco(x,y-39,25,cores.borda)
			disco(x,y-39,20,cores.ouro if a[i] else cores.fundo)
			if a[i]:
				disco(x-6,y-45,6,cores.papel)
			caixa(x-14,y,28,51,6,cores.fundo)
			caixa(x-21,y+(0 if a[i] else 35),42,16,4,cores.gelo if a[i] else cores.cinza)
			texto(x,y+68,str(i+1),1,cores.papel)
		"pedido":
			if i:
				caixa(x-54,y-29,108,16,7,cores.ouro)
			else:
				disco(x,y-20,12,cores.agua)
			texto(x,y+31,"LONGO" if i else "BREVE",1,cores.gelo)
		"lastro":
			var tinta: int = cores.fundo if ativo else cores.gelo
			disco(x,y-40,18,tinta)
			disco(x,y-40,13,face)
			caixa(x-39,y-27,78,70,7,tinta)
			texto(x,y+7,str(int(dados.weights[i])),1,face)
		"recife":
			if i in [5,6]:
				traco(x-14,y+12,x,y-12,6,cores.fundo)
				traco(x,y-12,x+14,y+12,6,cores.fundo)
				traco(x-14,y+12,x+14,y+12,6,cores.fundo)
			elif i == 4:
				texto(x,y,"X",1,cores.ouro)
			elif ativo:
				texto(x,y,str(a.find(i)+1),1,cores.fundo)
		"tubos":
			var tubo: int = cores.agua if i in fluxo else cores.cinza
			for j in range(4):
				if a[i] & (1<<j):
					var u: int = x+[0,1,0,-1][j]*((p[2]>>1)-4)
					var v: int = y+[-1,0,1,0][j]*((p[3]>>1)-4)
					traco(x,y,u,v,21,cores.borda)
					traco(x,y,u,v,14,tubo)
			disco(x,y,11,tubo)
		"portao","tanques","aneis":
			mostrador(i,x,y,a,dados)


func optica(feixe: Array) -> void:
	var g: Array = tela.grade
	var x: int = g[0]
	var y: int = g[1]
	var w: int = g[2]
	var h: int = g[3]
	disco(x,y+2*h,22,cores.borda)
	disco(x,y+2*h,14,cores.ouro)
	disco(x+5*w,y+h,28,cores.agua)
	disco(x+5*w,y+h,22,cores.escuro)
	texto(x+5*w,y+h+54,"LENTE",1,cores.gelo)
	for i in range(1,feixe.size()):
		var p: Array = feixe[i-1]
		var q: Array = feixe[i]
		var u := maxi(x-40,x+w*q[0])
		var v := maxi(y-46,mini(y+h*2+46,y+h*q[1]))
		traco(x+w*p[0],y+h*p[1],u,v,7,cores.ouro)
		traco(x+w*p[0],y+h*p[1],u,v,2,cores.papel)


func detalhes(a: Array, dados: Dictionary, usados: int, origem: int, peso: int, fluxo: Array) -> String:
	var b: Array = tela.pecas
	match id:
		"pedido":
			for j in range(9):
				var x: int = tela.pauta[0]-306+j*72+int(j/3.0)*18
				var y: int = tela.pauta[1]
				caixa(x-32,y-23,64,46,8,cores.painel)
				if j < a.size():
					if a[j]:
						caixa(x-23,y-5,46,10,4,cores.ouro)
					else:
						disco(x,y,8,cores.agua)
			return "Transmissão    /    "+str(a.size())+" de 9"
		"lastro":
			texto(tela.carga[0],tela.carga[1],str(peso)+" kg",2,cores.ouro if peso>24 else cores.gelo)
			return "Toque novamente para remover um peso."
		"recife":
			texto(b[0][0]-162,b[4][1],"SAL",1,cores.cinza)
			texto(b[3][0]+162,b[4][1],"ÁGUA",1,cores.agua)
			return "Sem diagonais    /    "+str(a.size())+" de 14"
		"estrelas":
			for j in range(dados.edges.size()):
				var par: Array = dados.edges[j]
				var p: Array = b[int(par[0])]
				var q: Array = b[int(par[1])]
				traco(p[0],p[1],q[0],q[1],5,cores.ouro if usados & (1<<j) else cores.borda)
			return "Luz atual   /   "+"ABCDE"[a.back()]+"     "+str(a.size()-1)+" de "+str(dados.edges.size())
		"rumo":
			var cx: int = b[0][0]
			var cy: int = b[1][1]
			disco(cx,cy,68,cores.agua)
			disco(cx,cy,65,cores.fundo)
			for j in range(4):
				var sx: int = [1,1,-1,-1][j]
				var sy: int = [1,-1,-1,1][j]
				traco(cx+sx*35,cy+sy*35,cx+sx*43,cy+sy*43,3,cores.agua)
			traco(cx,cy-54,cx,cy+54,5,cores.escuro)
			traco(cx,cy-54,cx,cy,7,cores.ouro)
			traco(cx-9,cy-38,cx,cy-54,5,cores.ouro)
			traco(cx+9,cy-38,cx,cy-54,5,cores.ouro)
			disco(cx,cy,9,cores.gelo)
			texto(tela.diario[0],tela.diario[1]-49,"DIÁRIO DE BORDO",1,cores.cinza)
			for j in range(5):
				var dx: int = tela.diario[0]-154+j*77
				var dy: int = tela.diario[1]+23
				caixa(dx-32,dy-43,64,86,8,cores.painel)
				texto(dx,dy,"NLSO"[a[j]] if j<a.size() else "-",2,cores.ouro if j<a.size() else cores.borda)
			return "Norte, leste, sul e oeste"
		"tubos":
			var esq: int = b[0][0]-(b[0][2]>>1)
			var dir: int = b[8][0]+(b[8][2]>>1)
			traco(esq-68,b[0][1],esq,b[0][1],17,cores.agua)
			texto(esq-145,b[0][1],"ENTRADA",1,cores.agua)
			traco(dir,b[8][1],dir+68,b[8][1],17,cores.agua if 9 in fluxo else cores.borda)
			texto(dir+138,b[8][1],"SAÍDA",1,cores.gelo)
			return "A água percorre os tubos azuis."
		"portao":
			return "Cada giro recua a agulha seguinte. C afeta A."
		"reles":
			return "Cada chave inverte também as vizinhas."
		"otica":
			return "Gire um espelho para desviar o feixe."
	return "Escolha a origem." if origem<0 else "Agora escolha o destino."


func desenhar(a: Array, dados: Dictionary, usados: int, origem: int, erro: String, fluxo: Array, peso: int, feixe: Array) -> void:
	comandos.clear()
	caixa(0,0,1024,600,0,cores.fundo)
	caixa(0,0,1024,82,0,cores.painel)
	caixa(0,82,1024,2,0,cores.borda)
	for j in range(3):
		caixa(48+j*16,29+j*4,7,26-j*8,2,cores.agua)
		caixa(969-j*16,29+j*4,7,26-j*8,2,cores.agua)
	texto(512,42,tela.titulo,2,cores.gelo)
	botao(tela.voltar,"VOLTAR",false)
	if tela.discos:
		cadeado(tela.segredo)
		texto(512,424,erro if erro else tela.instrucao,1,cores.aviso if erro else cores.gelo)
		return
	texto(512,109,tela.instrucao,1,cores.gelo)
	var dica := detalhes(a,dados,usados,origem,peso,fluxo)
	for i in range(tela.pecas.size()):
		peca(i,a,dados,origem,fluxo)
	if id == "otica":
		optica(feixe)
	texto(512,468,erro if erro else dica,1,cores.aviso if erro else cores.cinza)
	botao(tela.desfazer,"DESFAZER",false)
	botao(tela.reiniciar,"REINICIAR",false)
