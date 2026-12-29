@tool
extends "res://addons/c3d_fixed/canvas.gd"
## Desenho e entrada das telas 2D. Mesma fonte para o editor, a partida e a placa.
var r: Dictionary
var c: Dictionary
var pal := preload("instrumentos.gd").CORES


func dentro(b: Array, x: int, y: int) -> bool:
	return x >= b[0] and y >= b[1] and x < b[0]+b[2] and y < b[1]+b[3]


func fundo(titulo: String) -> void:
	caixa(0,0,1024,600,0,pal.fundo)
	caixa(0,0,1024,82,0,pal.painel)
	caixa(0,82,1024,2,0,pal.borda)
	for j in range(3):
		caixa(48+j*16,29+j*4,7,26-j*8,2,pal.agua)
		caixa(969-j*16,29+j*4,7,26-j*8,2,pal.agua)
	texto(512,42,titulo,2,pal.gelo)


func botao(b: Array, rotulo: String, ativo: bool) -> void:
	var cor: int = pal.fundo if ativo else pal.gelo
	var base: int = pal.ouro if ativo else pal.escuro
	caixa(b[0],b[1],b[2],b[3],12,0xff38 if ativo else pal.borda)
	caixa(b[0]+2,b[1]+2,b[2]-4,b[3]-4,10,base)
	var x: int = b[0]+mini(30,b[2]>>3)
	var y: int = b[1]+(b[3]>>1)
	var centro: int = b[0]+(b[2]>>1)
	if rotulo=="CONTINUAR":
		triangulo(x-5,y-11,x-5,y+11,x+10,y,cor)
		centro += 12
	elif rotulo=="NOVO JOGO" and b[3]>=96:
		# Barco no horizonte. O casco aponta para o farol da abertura.
		x = centro
		y -= 22
		traco(x-60,y+10,x-36,y+10,2,cor)
		traco(x+36,y+10,x+60,y+10,2,cor)
		triangulo(x-23,y-4,x+24,y-4,x+11,y+9,cor)
		triangulo(x-23,y-4,x-14,y+9,x+11,y+9,cor)
		caixa(x-11,y-16,20,12,2,cor)
		caixa(x-7,y-13,5,5,0,base)
		caixa(x+1,y-13,5,5,0,base)
		traco(x-6,y-16,x-6,y-25,2,cor)
		triangulo(x-6,y-25,x-6,y-19,x-17,y-22,cor)
		for j in range(5):
			traco(x-26+j*11,y+15,x-21+j*11,y+13,2,cor)
			traco(x-21+j*11,y+13,x-15+j*11,y+15,2,cor)
		y += 46
	elif rotulo=="VISITAR TORRE":
		traco(x-8,y+12,x+8,y+12,3,cor)
		caixa(x-5,y-4,11,16,1,cor)
		caixa(x-4,y-10,9,4,0,cor)
		triangulo(x-7,y-12,x+7,y-12,x,y-17,cor)
		traco(x-5,y+3,x+5,y,3,base)
		traco(x-14,y-7,x-9,y-8,2,cor)
		traco(x+9,y-8,x+14,y-7,2,cor)
		centro += 16
	elif rotulo=="NOVO JOGO":
		traco(x-9,y,x+9,y,4,cor)
		traco(x,y-9,x,y+9,4,cor)
		centro += 12
	elif rotulo=="TREINO":
		x += 7
		disco(x,y,16,cor)
		disco(x,y,13,base)
		disco(x,y,3,cor)
		for lado in [-1,1]:
			traco(x+lado*10,y,x+lado*21,y,3,cor)
			traco(x,y+lado*10,x,y+lado*21,3,cor)
		centro += 16
	elif rotulo=="VOLTAR" or rotulo=="SAIR":
		traco(x-4,y,x+6,y-9,3,cor)
		traco(x-4,y,x+6,y+9,3,cor)
		centro += 9
	texto(centro,y,rotulo,1,cor)


func sombra(x: int, y: int, s: String, tam: int, cor: int) -> void:
	legenda(x+tam+1,y+tam+1,s,tam,pal.fundo)
	legenda(x,y,s,tam,cor)


# Respeitar um menu reorganizado no editor. Unir so os dois botoes
# empilhados da mesma coluna, quando nao existe uma partida para retomar.
func campanha(s: Dictionary) -> Array:
	var a: Array = r.Jogar
	var b: Array = r.Novo
	var distancia: int = b[1]-a[1]-a[3]
	if not s.salvo and a[0]==b[0] and a[2]==b[2] and distancia>=0 and distancia<=24:
		return [a[0],a[1],a[2],b[1]+b[3]-a[1]]
	return a


func capa(s: Dictionary) -> void:
	var x: int = r.Marca[0]
	var y: int = r.Marca[1]
	sombra(x,y+16,c.local,1,pal.gelo)
	sombra(x-3,y+77,c.titulo,3,0xff98)
	caixa(x,y+132,64,5,1,pal.ouro)
	sombra(x+76,y+134,c.subtitulo,1,pal.papel)
	botao(r.Sair,"SAIR",s.indice==4)
	if s.confirmar:
		var b: Dictionary = s.caixa
		caixa(b.Pergunta[0],b.Pergunta[1],b.Pergunta[2],b.Pergunta[3],12,pal.fundo)
		texto(b.Pergunta[0]+(b.Pergunta[2]>>1),b.Pergunta[1]+(b.Pergunta[3]>>1),"Substituir a partida salva?",1,pal.papel)
		botao(b.Cancelar,"VOLTAR",s.indice==0)
		botao(b.Substituir,"RECOMEÇAR",s.indice==1)
		return
	botao(campanha(s),"CONTINUAR" if s.salvo else "NOVO JOGO",s.indice==0)
	if s.salvo:
		botao(r.Novo,"NOVO JOGO",s.indice==1)
	botao(r.Visita,"VISITAR TORRE",s.indice==2)
	botao(r.Treino,"TREINO",s.indice==3)
	var rodape: String = c.autoria
	if s.indice==2:
		rodape = "Explore a torre sem alterar a campanha."
	elif s.indice==3:
		rodape = "Pratique a mira e a esquiva sem salvar."
	elif s.salvo and s.indice==1:
		rodape = "Recomece a história de Dalva."
	elif s.salvo:
		rodape = s.sala+"   /   Vigor "+str(int(s.vida))+"%"
	sombra(r.Rodape[0],r.Rodape[1]+(r.Rodape[3]>>1),s.aviso if s.aviso else rodape,1,pal.papel)


func alvo_menu(s: Dictionary, x: int, y: int) -> int:
	if dentro(r.Sair,x,y):
		return 4
	if s.confirmar:
		if dentro(s.caixa.Cancelar,x,y):
			return 0
		return 1 if dentro(s.caixa.Substituir,x,y) else -1
	if dentro(campanha(s),x,y):
		return 0
	if s.salvo and dentro(r.Novo,x,y):
		return 1
	if dentro(r.Visita,x,y):
		return 2
	return 3 if dentro(r.Treino,x,y) else -1


func navegar(s: Dictionary, dx: int, dy: int) -> int:
	var i: int = s.indice
	if not dx and not dy:
		return i
	if s.confirmar:
		return 1-i
	if i==4:
		return 0 if dy>0 or dx<0 else 3
	if dx:
		if i==3 and not s.salvo:
			return 0
		return (i+2)%4
	if dy<0:
		return 4 if i==0 else 0 if i==2 else i-1
	if i==0:
		return 1 if s.salvo else 2
	return 3 if i==2 else 4


func icone(item: String, x: int, y: int, tinta: int, base: int) -> void:
	if item == "cantil":
		traco(x,y-11,x,y+2,7,tinta)
		disco(x,y+3,8,tinta)
	elif item == "sinalizador":
		caixa(x-14,y-8,28,8,2,tinta)
		traco(x-7,y,x-11,y+10,7,tinta)
		traco(x,y,x,y+4,3,tinta)
	elif item == "cartuchos":
		for i in range(3):
			caixa(x-11+i*9,y-10,6,20,3,tinta)
	elif item == "volante":
		disco(x,y,12,tinta)
		disco(x,y,9,base)
		traco(x-10,y,x+10,y,3,tinta)
		traco(x,y-10,x,y+10,3,tinta)
	elif item in ["chave","resgate","cobre","ferro","vidro","torre"]:
		disco(x-7,y,8,tinta)
		disco(x-7,y,5,base)
		traco(x+1,y,x+13,y,4,tinta)
		caixa(x+9,y,4,7,0,tinta)
	elif item == "farol":
		caixa(x-5,y-5,10,17,2,tinta)
		disco(x,y-9,4,tinta)
		traco(x-13,y-7,x-7,y-9,3,tinta)
		traco(x+13,y-7,x+7,y-9,3,tinta)
	else:
		caixa(x-9,y-11,18,22,3,tinta)
		caixa(x-7,y-9,14,18,1,base)
		for i in range(3):
			caixa(x-4,y-6+i*5,8,2,0,tinta)


func carta(b: Array, bilhete: String, tamanho: int) -> void:
	var a := linhas(bilhete,25)
	var x: int = b[0]
	var y: int = b[1]
	var w: int = b[2]
	var h: int = b[3]
	var recuo := 29 if tamanho==1 else 56
	var passo := 38 if tamanho==1 else 54
	caixa(x+4,y+4,w,h,8,0x4983)
	caixa(x,y,w,h,8,0xff13)
	caixa(x+recuo-12,y+12,2,h-24,0,0xcaa7)
	for i in range(a.size()):
		var v: int = y+14+passo*i
		caixa(x+recuo-8,v+passo-1,w-recuo-10,1,0,0xb551)
		legenda(x+recuo,v+(passo>>1),a[i],tamanho,pal.fundo)
	texto(x+w-98,y+h-25,"Anselmo",1,0x7265)


func passo(n: int) -> int:
	return mini(56,int(float(r.Lista[3])/maxi(n,1)))


func linha(i: int, n: int) -> Array:
	var h := passo(n)
	return [r.Lista[0],r.Lista[1]+h*i,r.Lista[2],h-8]


func miniatura() -> Array:
	return [r.Vitrine[0]+10,r.Vitrine[1]+10,384,288]


func acao_item(s: Dictionary, x: int, y: int, confirmar: bool) -> int:
	if dentro(r.Voltar,x,y):
		return -1
	if not s.treino and dentro(r.Mapa,x,y):
		return -2
	if s.itens.size()==0:
		return -3
	var atual: String = s.itens[s.indice]
	if atual=="bilhete" and (confirmar or dentro(r.Usar,x,y) or dentro(r.Vitrine,x,y) or dentro(linha(s.indice,s.itens.size()),x,y)):
		return -4
	if atual=="cantil" and s.vida<100 and (confirmar or dentro(r.Usar,x,y)):
		return -5
	for i in range(s.itens.size()):
		if dentro(linha(i,s.itens.size()),x,y):
			return i
	return -3


func pertences(s: Dictionary) -> void:
	fundo("PERTENCES")
	var n: int = s.itens.size()
	var atual := ""
	for i in range(n):
		var item: String = s.itens[i]
		var b := linha(i,n)
		var v: int = b[1]+(b[3]>>1)
		var tinta: int = pal.ouro if i==s.indice else pal.agua
		var base: int = 0x2a49 if i==s.indice else pal.painel
		caixa(b[0],b[1],b[2],b[3],6,base)
		icone(item,b[0]+32,v,tinta,base)
		var nome: String = c.nomes[item]
		var quant := 0
		for chave in s.mochila:
			if chave==item:
				quant += 1
		if item=="cartuchos":
			quant = s.municao
		if quant>1 or item=="cartuchos":
			nome += " x"+str(int(quant))
		legenda(b[0]+65,v,nome,1,pal.ouro if i==s.indice else pal.papel)
		if i==s.indice:
			atual = item
	if not n:
		legenda(r.Lista[0]+12,r.Lista[1]+26,"Bolsos vazios.",1,pal.cinza)
	elif atual=="bilhete":
		carta(r.Vitrine,s.bilhete,1)
		botao(r.Usar,"LER",true)
	else:
		var rect := miniatura()
		caixa(rect[0]-4,rect[1]-4,392,296,6,pal.borda)
		caixa(rect[0],rect[1],384,288,0,0x10e5)
		var trechos := linhas(c.descricoes[atual],25)
		for k in range(trechos.size()):
			legenda(r.Vitrine[0]+10,r.Vitrine[1]+324+k*27,trechos[k],1,pal.papel)
		var centro: int = r.Gestos[0]+(r.Gestos[2]>>1)
		texto(centro,r.Gestos[1]+13,"Arraste para girar",1,pal.gelo)
		texto(centro,r.Gestos[1]+43,"Segure no mar" if atual=="farol" else "Pinça para zoom",1,pal.cinza)
		if atual=="cantil":
			if s.vida<100:
				botao(r.Usar,"USAR",true)
			else:
				texto(r.Usar[0]+(r.Usar[2]>>1),r.Usar[1]+(r.Usar[3]>>1),"Vigor cheio",1,pal.gelo)
	botao(r.Voltar,"VOLTAR",atual!="bilhete" and atual!="cantil")
	if not s.treino:
		botao(r.Mapa,"MAPA",false)


func leitura(s: Dictionary) -> void:
	fundo("BILHETE DO ANSELMO")
	carta(r.Folha,s.bilhete,2)
	botao(r.Voltar,"VOLTAR",true)


func pistas(s: Dictionary) -> void:
	fundo("PISTAS   /   "+str(s.indice+1)+" DE "+str(s.total))
	var folha: Array = r.Folha
	var x: int = folha[0]+36
	var y: int = folha[1]+37
	caixa(folha[0],folha[1],folha[2],folha[3],9,pal.painel)
	caixa(x-18,y-17,4,34,2,pal.ouro)
	legenda(x,y,s.nota[0],1,pal.ouro)
	y += 50
	for j in range(1,s.nota.size()):
		var partes := linhas(s.nota[j],48)
		for parte in partes:
			legenda(x,y,parte,1,pal.papel)
			y += 34
		y += 10
	botao(r.Voltar,"VOLTAR",false)
	botao(r.Anterior,"ANTERIOR",false)
	botao(r.Proxima,"PRÓXIMA",true)


func quadro(mares: Array) -> void:
	fundo("QUADRO DE MARÉS")
	var b: Array = r.Tabela
	var x: int = b[0]
	var y: int = b[1]
	var passo_y := int(float(b[3])/5.0)
	var dias := ["SEGUNDA","TERÇA","QUARTA","QUINTA","SEXTA"]
	for i in range(5):
		legenda(x+20,y+(passo_y>>1),dias[i],2,pal.papel)
		texto(x+b[2]-92,y+(passo_y>>1),mares[i]+" m",2,pal.ouro)
		caixa(x,y+passo_y-1,b[2],2,0,pal.borda)
		y += passo_y
	texto(512,460,"Preamar da semana. Medido por Anselmo.",1,pal.cinza)
	botao(r.Voltar,"VOLTAR",true)


func resultado(s: Dictionary) -> void:
	caixa(0,0,1024,600,0,pal.fundo)
	var b: Array = r.Luz
	var y: int = b[1]+(b[3]>>1)
	var x: int = b[0]+(b[2]>>1)
	var cor: int = pal.ouro if s.venceu else pal.aviso
	for i in range(5):
		var w: int = (b[2]>>1)-i*24
		caixa(x-w,y-18+i*8,w*2,4,1,pal.borda)
	disco(x,y,44,pal.borda)
	disco(x,y,39,pal.fundo)
	disco(x,y,27,cor)
	disco(x-6,y-7,12,pal.papel)
	var centro: int = r.Resumo[0]+(r.Resumo[2]>>1)
	var topo: int = r.Resumo[1]
	texto(centro,topo+48,"A LUZ VOLTOU" if s.venceu else "O SAL VENCEU",3,cor)
	if s.venceu:
		texto(centro,topo+133,"Dois sobreviventes a salvo   /   Vigor "+str(int(s.vida)),1,pal.gelo)
	else:
		texto(centro,topo+133,"Você volta ao último ponto salvo." if s.campanha else "A partida salva está intacta.",1,pal.gelo)
	texto(centro,topo+176,str(s.salas)+" salas visitadas    /    "+str(s.criaturas)+" criaturas vencidas",1,pal.papel)
	var t := int(s.tempo)
	texto(centro,topo+217,"Tempo de exploração    "+str(int(t/60.0))+" min "+str(t%60)+" s",1,pal.cinza)
	botao(r.Voltar,"CONTINUAR",true)


func mapa(s: Dictionary) -> void:
	fundo("MAPA DO ILHÉU")
	caixa(42,111,328,132,14,pal.painel)
	var nomes := ["Você está aqui","Caminho marcado","Sala visitada"]
	for i in range(3):
		caixa(64,130+i*38,18,18,4,[pal.ouro,pal.agua,pal.escuro][i])
		legenda(100,139+i*38,nomes[i],1,pal.gelo)
	texto(810,124,"TRAÇAR ROTA",1,pal.agua)
	texto(810,164,"Toque na sala ou use A",1,pal.gelo)
	texto(810,198,"Repita para limpar",1,pal.cinza)
	texto(810,231,"X abre as pistas",1,pal.cinza)
	var a: Array = []
	var b: Array = []
	for par in r.linhas:
		a = r.botoes[par[0]]
		b = r.botoes[par[1]]
		traco(a[0],a[1],b[0],b[1],6,pal.borda)
	var anterior: String = s.sala
	for passo_id in s.rota:
		a = r.botoes[anterior]
		b = r.botoes[passo_id]
		traco(a[0],a[1],b[0],b[1],6,pal.agua)
		anterior = passo_id
	for chave in r.ordem:
		b = r.botoes[chave]
		var marcado: bool = chave in s.rota
		var viu: bool = chave in s.visitados
		var cor: int = pal.ouro if chave==s.sala else pal.agua if chave==s.destino else pal.escuro if viu else pal.painel
		if s.cursor==chave:
			caixa(b[2],b[3]+2,b[4],b[5]-4,11,pal.papel)
			caixa(b[2]+2,b[3]+4,b[4]-4,b[5]-8,10,pal.fundo)
		if marcado:
			caixa(b[2]+3,b[3]+4,b[4]-6,b[5]-8,9,pal.agua)
		caixa(b[2]+5,b[3]+6,b[4]-10,b[5]-12,8,cor)
		texto(b[0],b[1],s.nomes[chave],1,pal.fundo if cor==pal.ouro or cor==pal.agua else pal.gelo if viu or marcado else pal.cinza)
	if s.rota.size():
		texto(512,462,"Destino   "+s.nomes[s.destino]+"     /     Próxima   "+s.nomes[s.rota[0]],1,pal.agua)
	else:
		texto(512,462,s.objetivo,1,pal.ouro)
	texto(309,542,s.placas[0]+"    "+s.placas[1]+"    "+s.placas[2],1,pal.gelo)
	botao(r.Pistas,"PISTAS",false)
	botao(r.Voltar,"VOLTAR",false)


func exibir(nome: String, estado: Dictionary) -> void:
	comandos.clear()
	match nome:
		"Menu":
			capa(estado)
		"Pertences":
			pertences(estado)
		"Leitura":
			leitura(estado)
		"Pistas":
			pistas(estado)
		"Quadro":
			quadro(estado.mares)
		"Resultado":
			resultado(estado)
		"Mapa":
			mapa(estado)
