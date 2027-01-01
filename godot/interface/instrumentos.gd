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
var anotacao := ""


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
		if tela.passo > 1:
			cursor = cursor_grade(cursor,dx,dy,tela.passo,n)
		else:
			cursor = (cursor+dx+dy+n)%n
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
	if anotacao:
		texto(373,109,"CÓDIGO",1,cores.agua)
		traco(430,108,452,108,2,cores.borda)
		texto(512,104,anotacao,2,cores.ouro)
		traco(572,108,594,108,2,cores.borda)
		texto(660,109,"ANOTADO",1,cores.agua)
	elif id != "canal":
		texto(512,110,"CADEADO   /   3 DÍGITOS",1,cores.agua)
	for i in range(3):
		var p: Array = tela.pecas[i]
		var q: Array = tela.pecas[i+3]
		var x: int = p[0]
		var topo: int = p[1]+(p[3]>>1)+12
		var fim: int = q[1]-(q[3]>>1)-12
		if id == "canal" and not anotacao:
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


## A marca do cursor fica na borda. O centro mostra o estado da peça.
func postal(i: int, a: Array, dados: Dictionary, origem: int, usados: int, cor: int) -> void:
	var p: Array = tela.pecas[i]
	var x: int = p[0]
	var y: int = p[1]
	var face: int = cores.escuro if origem==i else cores.painel
	var tinta: int = cores.gelo
	match id:
		"amarras":
			moldura(p,cor,cores.agua if i==origem else face)
			texto(x,y,"ABCDEF"[a[i]],2,cores.fundo if i==origem else cores.gelo)
		"carga":
			var muro := i in [1,9,13,16,18]
			moldura(p,cor,cores.borda if muro else face)
			if i==a[1]:
				caixa(x-19,y-19,38,38,3,cores.ouro)
				traco(x-14,y+14,x+14,y-14,4,cores.fundo)
			elif i==8:
				texto(x,y,"X",1,cores.ouro)
			if i==a[0]:
				disco(x,y,13,cores.agua)
				disco(x-3,y-4,4,cores.papel)
		"liga":
			moldura(p,cor,cores.escuro if a[i] else face)
			texto(x,y-20,str([1,4,6,8,10,13][i]),2,cores.papel)
			texto(x,y+30,["-","A","B"][a[i]],1,[cores.cinza,cores.agua,cores.ouro][a[i]])
		"malho":
			var quente: bool = (a[1]+5*usados)%9==i
			moldura(p,cor,face)
			disco(x,y,32,cores.aviso if quente else cores.borda)
			disco(x,y,22,cores.ouro if quente else cores.fundo)
			traco(x-9,y+9,x+9,y-9,5,cores.papel if quente else cores.cinza)
		"viveiro":
			moldura(p,cor,cores.escuro if i in a else face)
			if i in a:
				traco(x,y+16,x,y-3,4,cores.gelo)
				disco(x-9,y-7,9,cores.agua)
				disco(x+9,y-10,9,cores.gelo)
			else:
				disco(x,y,3,cores.cinza)
		"enxerto":
			moldura(p,cor,face)
			caixa(x-45,y-96,90,202,12,cores.fundo)
			for k in range(3):
				var s: int = a[3*i+k]
				if s:
					var v := y+71-k*64
					disco(x,v,27,[cores.fundo,cores.ouro,cores.agua,cores.gelo][s])
					texto(x,v," ABC"[s],1,cores.fundo)
			caixa(x-51,y-103,102,8,4,cores.agua if i==origem else cores.cinza)
		"cardume":
			moldura(p,cor,face)
			if i in a:
				tinta = cores.ouro if i==origem else cores.agua
				disco(x+5,y,16,tinta)
				traco(x-21,y-8,x-10,y,7,tinta)
				traco(x-21,y+8,x-10,y,7,tinta)
				disco(x+12,y-3,3,cores.fundo)
			else:
				disco(x,y,4,cores.borda)
		"mergulho":
			botao(p,["-2","-1","0","+1","+2","+3"][i],cursor==i)
		"orbita":
			var u: int = a.back()
			var livre: bool = i<14 and i not in a and absi(i%4-u%4)*absi((i>>2)-(u>>2))==2
			moldura(p,cor,cores.escuro if livre else face)
			if i in a:
				disco(x,y,24,cores.ouro if i==u else cores.agua)
				texto(x,y,str(a.find(i)+1),1,cores.fundo)
			elif i<14:
				tinta = cores.gelo if livre else cores.cinza
				traco(x-10,y,x+10,y,4,tinta)
				traco(x,y-10,x,y+10,4,tinta)
		"sextante":
			moldura(p,cor,cores.escuro if i in a else face)
			if i in a:
				var b: int = dados.correio.boia
				var distancia := absi(i%5-b%5)+absi(int(i*0.2)-int(b*0.2))
				texto(x,y,str(distancia),1,cores.gelo)
			else:
				disco(x,y,4,cores.borda)
		"fita":
			var acesa: bool = usados==0 and dados.correio.ciclos.fita.channels[a[1]]==i
			moldura(p,cor,cores.agua if acesa else face)
			texto(x,y,"ABCD"[i],2,cores.fundo if acesa else cores.gelo)
		"ondas":
			moldura(p,cor,face)
			var alvo: int = dados.correio.fases[i]
			var acerto: bool = a[i]==alvo
			texto(x,y-88,"CANAL "+"ABC"[i],1,cores.gelo)
			traco(x-104,y,x+104,y,2,cores.borda)
			var alturas := [0,-43,-43,0,43,43]
			for j in range(13):
				var u := x-102+17*j
				var v: int = y+alturas[(j+a[i])%6]
				if j<12:
					traco(u,v,u+17,y+alturas[(j+1+a[i])%6],5,cores.agua)
				disco(u,y+alturas[(j+alvo)%6],4,cores.gelo if acerto else cores.ouro)
			texto(x,y+87,"EM FASE" if acerto else "DESLOCAR",1,cores.agua if acerto else cores.cinza)


func correio(a: Array, dados: Dictionary, usados: int, origem: int) -> String:
	var b: Array = tela.pecas
	match id:
		"amarras":
			for k in range(6):
				var x: int = b[k][0]
				var y: int = b[k][1]-(b[k][3]>>1)
				traco(b[a[k]][0],183,x,y,6,cores.agua if a[k]==k else cores.ouro if k==origem else cores.cinza)
			for k in range(6):
				disco(b[k][0],164,23,cores.borda)
				texto(b[k][0],164,"ABCDEF"[k],1,cores.papel)
			return "Escolha uma ponta abaixo." if origem<0 else "Escolha a segunda ponta para trocar."
		"carga":
			return "Azul   /   você       Ouro   /   caixa       X   /   destino"
		"liga":
			var pesos := [0,0,0]
			for k in range(6):
				pesos[a[k]] += [1,4,6,8,10,13][k]
			for k in range(1,3):
				var x := 118 if k==1 else 568
				var cor: int = cores.agua if k==1 else cores.ouro
				texto(x+170,177,"PRATO "+" AB"[k]+"   /   "+str(pesos[k])+" kg",1,cor)
				barra(x,212,340,16,pesos[k],42,cores.borda,cor)
			return "Cada toque alterna entre A, B e fora da balança."
		"malho":
			return "Rebites fixados   /   "+str(usados)+" de 6"
		"viveiro":
			return str(a.size())+" de 5 mudas   /   Toque novamente para retirar."
		"enxerto":
			return "Separe A, B e C." if origem<0 else "Mova para um tubo vazio ou com a mesma letra."
		"cardume":
			return str(a.size())+" peixes   /   Saltos horizontais e verticais."
		"mergulho":
			texto(278,172,"SINO   /   "+str(a[2])+" m",1,cores.gelo)
			texto(744,172,"ALVO   /   "+str(dados.correio.profundidades[mini(usados,5)])+" m",1,cores.ouro)
			barra(118,207,320,14,a[2],8,cores.borda,cores.agua)
			barra(584,207,320,14,dados.correio.profundidades[mini(usados,5)],8,cores.borda,cores.ouro)
			texto(512,281,"CORRENTE    "+["-1","0","+1"][a[1]]+" m",2,cores.agua)
			return str(usados)+" de 6   /   Positivo desce. Negativo sobe."
		"orbita":
			return "Estrelas   /   "+str(a.size())+" de 14    ·    Próximos saltos em azul."
		"sextante":
			return "Sondas   /   "+str(a.size())+"    ·    Conte passos na horizontal e na vertical."
		"fita":
			var n: int = dados.correio.ciclos.fita.channels.size()
			for k in range(n):
				var x := 512+56*k-28*(n-1)
				disco(x,194,19,cores.ouro if usados==0 and a[1]==k else cores.agua if k<usados else cores.borda)
				texto(x,194,str(k+1),1,cores.fundo if k<usados or (usados==0 and a[1]==k) else cores.papel)
			return "O primeiro toque interrompe a reprodução." if usados==0 else "Gravando   /   "+str(usados)+" de "+str(n)
	return "Os três canais devem estar em fase."


func peca(i: int, a: Array, dados: Dictionary, origem: int, fluxo: Array, usados: int) -> void:
	var p: Array = tela.pecas[i]
	var x: int = p[0]
	var y: int = p[1]
	var cor: int = cores.ouro if cursor == i else cores.agua if i == origem else cores.borda
	if id in dados.correio.bancadas:
		postal(i,a,dados,origem,usados,cor)
		return
	var ativo := i in a
	var face: int = cores.painel
	if id == "dobre":
		moldura(p,cor,face)
		var raio := 38-8*i
		disco(x,y+13,10,cores.papel)
		caixa(x-3,y-61,6,23,2,cores.cinza)
		disco(x,y-24,raio,cores.ouro)
		caixa(x-raio,y-24,2*raio,36,5,cores.ouro)
		caixa(x-raio-8,y+7,2*raio+16,9,3,cores.papel)
		texto(x,y+51,["GRAVE","MÉDIO","AGUDO"][i],1,cores.gelo)
		return
	if id == "velas":
		moldura(p,cor,cores.escuro if a[i] else cores.painel)
		caixa(x-11,y,22,29,3,cores.papel if a[i] else cores.cinza)
		traco(x,y-8,x,y,3,cores.cinza)
		if a[i]:
			disco(x,y-18,11,cores.ouro)
			traco(x,y-17,x+4,y-34,5,cores.ouro)
			disco(x,y-15,5,cores.papel)
		return
	if id == "lacres":
		moldura(p,cor,cores.escuro if i==origem else face)
		if a[i]:
			disco(x,y,39,cores.agua if i==origem else cores.aviso)
			disco(x,y,32,cores.fundo)
			texto(x,y,str(a[i]),2,cores.papel)
		else:
			traco(x-24,y,x+24,y,3,cores.borda)
		return
	if id == "pulso":
		botao(p,"EMITIR",true)
		return
	if id == "cristais":
		var cheio := (usados & (1<<i)) != 0
		moldura(p,cor,cores.escuro if cheio else cores.painel)
		if cheio:
			for j in range(4):
				var u : int = x+[0,16,0,-16,0][j]
				var v : int = y+[-20,0,20,0,-20][j]
				traco(u,v,x+[0,16,0,-16,0][j+1],y+[-20,0,20,0,-20][j+1],4,cores.agua)
			traco(x,y-17,x,y+17,3,cores.gelo)
		else:
			disco(x,y,3,cores.borda)
		return
	if id == "mosaico":
		moldura(p,cor,cores.escuro if a[i] else cores.fundo)
		if a[i]:
			texto(x,y,str(a[i]),2,cores.gelo)
			if a[i]==i+1:
				caixa(x-16,y+29,32,4,2,cores.agua)
		return
	if id == "ecos":
		var par := (usados & (1<<i)) != 0
		moldura(p,cor,cores.agua if par else cores.escuro if ativo else cores.painel)
		if ativo or par:
			var tom: int = dados.sal.pares[i]
			var tinta: int = cores.fundo if par else cores.gelo
			for j in range(7):
				var h := 3+((j+1)*(tom+2))%11
				caixa(x-39+j*12,y-13-h,6,h*2,2,tinta)
			texto(x,y+18,str(120+40*tom)+" Hz",1,tinta)
		else:
			texto(x,y,"CH "+str(i+1),1,cores.cinza)
		return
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
	if id in dados.correio.bancadas:
		return correio(a,dados,usados,origem)
	match id:
		"dobre":
			texto(512,155,anotacao if anotacao else "Procure a carta do sineiro a oeste.",1,cores.agua)
			for j in range(4):
				texto(296+144*j,410,["GRAVE","MÉDIO","AGUDO"][a[j]] if j<a.size() else "-",1,cores.ouro)
			return "Resposta   /   "+str(a.size())+" de 4 toques"
		"velas":
			return "Sem diagonais   /   "+str(usados)+" sopros"
		"lacres":
			return "Deixe um lacre no fio." if origem<0 else "Procure um "+str(7-a[origem])+" ao lado."
		"cristais":
			for j in range(8):
				var alvo: int = dados.sal.totais[j]
				var x: int = b[0][0]-(b[0][2]>>1)-52 if j<4 else b[j-4][0]
				var y: int = b[j*4][1] if j<4 else b[0][1]-(b[0][3]>>1)-22
				var tinta: int = cores.agua if a[j]==alvo else cores.aviso if a[j]>alvo else cores.gelo
				texto(x,y,str(a[j])+"/"+str(alvo),1,tinta)
			return "Marcados / total    ·    Toque de novo para retirar."
		"mosaico":
			return "Vazio no fim    /    "+str(usados)+" movimentos"
		"ecos":
			var canais := 0
			for j in range(12):
				canais += (usados>>j)&1
			return "Pares isolados    /    "+str(canais>>1)+" de 6"
		"pulso":
			for j in range(3):
				var x := 418+j*94
				disco(x,174,20,cores.agua if j<usados else cores.borda)
				texto(x,174,str(j+1),1,cores.fundo if j<usados else cores.gelo)
			var alvo: int = dados.sal.alvos[mini(usados,2)]
			var janela: int = dados.sal.janela
			var fase := 1200-absi(1200-a[0])
			var centro := 152+int(fase*0.6)
			caixa(136,224,752,84,12,cores.painel)
			caixa(152,242,720,48,6,cores.borda)
			caixa(152+int((alvo-janela)*0.6),242,int(janela*1.2),48,6,cores.agua)
			for j in range(25):
				var h := 22 if j%4==0 else 10
				caixa(151+30*j,266-(h>>1),3,h,1,cores.fundo)
			caixa(centro-4,226,8,80,3,cores.ouro)
			disco(centro,226,9,cores.ouro)
			if absi(fase-alvo)<=janela:
				texto(512,332,"AGORA",1,cores.ouro)
			return "Pulsos enviados    /    "+str(usados)+" de 3"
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
			if anotacao:
				texto(tela.diario[0],tela.diario[1]-49,"CARTA    /    "+anotacao,1,cores.ouro)
			else:
				texto(tela.diario[0],tela.diario[1]-49,"CARTA NA MESA JUNTO À JANELA",1,cores.cinza)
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
		var dica_cofre: String = tela.instrucao
		if anotacao:
			dica_cofre = "Ajuste os três discos e escolha ABRIR."
			if id == "socorro":
				dica_cofre = "Suprimentos opcionais. A chave fica no Arquivo."
			elif id == "cofre":
				dica_cofre = "A chave abre a porta oeste para a Sala de Cartas."
			elif id == "guincho" or id == "lacre":
				dica_cofre = tela.instrucao
		texto(512,424,erro if erro else dica_cofre,1,cores.aviso if erro else cores.gelo)
		return
	texto(512,109,tela.instrucao,1,cores.gelo)
	var dica := detalhes(a,dados,usados,origem,peso,fluxo)
	for i in range(tela.pecas.size()):
		peca(i,a,dados,origem,fluxo,usados)
	if id == "otica":
		optica(feixe)
	texto(512,468,erro if erro else dica,1,cores.aviso if erro else cores.cinza)
	botao(tela.desfazer,"DESFAZER",false)
	botao(tela.reiniciar,"REINICIAR",false)
