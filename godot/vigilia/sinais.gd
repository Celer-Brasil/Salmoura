@tool
extends "res://addons/c3d_fixed/canvas.gd"
## Um pulso por vez. Cada mudanca acende uma embarcacao e oferece um efeito ao mixer.
var turnos := []
var s := {}
var pal := {}


func iniciar(indice: int) -> void:
	s = {"fase":"inicio","turno":indice,"passo":0,"foco":0,"luz":0,"espera":0,
		"erros":0,"resgates":0,"repeticoes":0,"som":""}


func acender(d: Dictionary) -> void:
	s.luz = d.sequencia[s.passo]
	s.espera = d.pulso
	s.fase = "pulso"
	s.som = "breve" if s.luz==1 else "longo" if s.luz==2 else "tecla"


func ouvir(d: Dictionary) -> void:
	s.passo = 0
	s.foco = 0
	acender(d)


func tempo(ms: int, d: Dictionary) -> bool:
	if s.espera<=0:
		return false
	s.espera = maxi(0,s.espera-ms)
	if s.espera>0:
		return false
	s.luz = 0
	match s.fase:
		"pulso":
			s.passo += 1
			s.espera = d.intervalo
			s.fase = "pausa"
		"pausa":
			if s.passo==d.sequencia.size():
				s.passo = 0
				s.fase = "responder"
			else:
				acender(d)
		"eco":
			s.fase = "responder"
		"erro":
			ouvir(d)
		"resgate":
			s.fase = "salvo"
	return true


func alvo(x: int, y: int) -> int:
	if x>=26 and x<166 and y>=22 and y<78:
		return -2
	if x>=45 and x<473 and y>=280 and y<343:
		return -3
	if y>=364 and y<576:
		for i in range(3):
			if x>=30+328*i and x<338+328*i:
				return i
	return -1


## -1 relogio, -2 voltar, -3 botao do radio, 0..2 sinal.
func passo(ms: int, op: int, dx: int, agir: bool) -> bool:
	s.som = ""
	var d: Dictionary = turnos[s.turno]
	if op==-2:
		s.fase = "sair"
		return true
	if s.fase=="inicio" or s.fase=="salvo" or s.fase=="fim":
		if op!=-3 and not agir:
			return false
		if s.fase=="fim":
			iniciar(0)
		elif s.fase=="salvo":
			if s.turno+1==turnos.size():
				s.fase = "fim"
				s.som = "mecanismo"
			else:
				s.turno += 1
				s.passo = 0
				s.fase = "inicio"
		else:
			ouvir(d)
		return true
	if s.fase!="responder" and s.fase!="eco":
		return tempo(ms,d)
	if op==-3:
		s.repeticoes += 1
		ouvir(d)
		return true
	var mudou := tempo(ms,d)
	if dx:
		s.foco = (s.foco+dx+3)%3
		return true
	if op<0 and not agir:
		return mudou
	if op>=0:
		s.foco = op
	s.luz = s.foco+1
	if s.luz!=d.sequencia[s.passo]:
		s.erros += 1
		s.fase = "erro"
		s.som = "recusa"
		s.espera = 1150
		return true
	s.passo += 1
	s.fase = "eco"
	s.som = "breve"
	s.espera = 210
	if s.passo==d.sequencia.size():
		s.resgates += d.pessoas
		s.som = "coleta"
		s.fase = "resgate"
		s.espera = 480
	return true


func feixe() -> int:
	return 184+328*(s.luz-1) if s.luz else -1


func barco(i: int, nome: String, cor: int) -> void:
	var x := 184+328*i
	var y := 466
	var ligado: bool = s.luz==i+1
	var tinta: int = pal.aviso if ligado and s.fase=="erro" else pal.ouro if ligado else cor
	var foco: bool = s.foco==i and (s.fase=="responder" or s.fase=="eco")
	if ligado:
		disco(x,414,49,pal.fundo)
		anel(x,414,48,tinta)
		anel(x,414,42,tinta)
		disco(x,414,29,tinta)
		disco(x,414,15,pal.papel)
	for j in range(3):
		var w := 95-j*26
		caixa(x-w,y+24+j*6,w*2,2,1,tinta if j==0 else pal.escuro)
	triangulo(x-88,y,x-60,y+21,x+63,y+21,pal.fundo)
	triangulo(x-88,y,x+63,y+21,x+90,y-6,pal.fundo)
	traco(x-87,y,x+87,y-6,5,tinta)
	traco(x,y,x,414,4,pal.fundo)
	if i==0:
		triangulo(x-5,y-57,x-5,y-9,x-61,y-9,tinta)
		triangulo(x+5,y-46,x+5,y-10,x+43,y-14,pal.papel)
	elif i==1:
		caixa(x-36,y-33,69,29,3,pal.fundo)
		caixa(x-44,y-36,85,5,2,tinta)
		for j in range(3):
			caixa(x-28+20*j,y-28,13,11,1,pal.papel)
	else:
		caixa(x-45,y-25,102,17,3,pal.fundo)
		caixa(x-32,y-43,23,26,1,tinta)
		caixa(x-34,y-46,27,7,1,pal.fundo)
		for j in range(3):
			disco(x+6+j*17,y-17,4,tinta)
	disco(x,414,9,pal.fundo)
	disco(x,414,6,pal.papel if ligado else tinta)
	caixa(x-141,514,282,56,13,tinta if ligado or foco else pal.borda)
	caixa(x-138,517,276,50,11,tinta if ligado else pal.fundo)
	texto(x,542,str(i+1)+"   /   "+nome,1,pal.fundo if ligado else tinta)


func desenhar() -> void:
	var d: Dictionary = turnos[s.turno]
	var frase: String = d.pedido
	var botao := "OUVIR CHAMADA"
	var estado := "MEMORIZE A ORDEM DAS LUZES"
	var ativo := true
	match s.fase:
		"pulso","pausa":
			frase = "Observe os barcos. Cada luz marca um sinal da sequência."
			botao = "RECEBENDO..."
			ativo = false
		"responder","eco":
			estado = "SUA VEZ"
			frase = "Toque nos barcos na mesma ordem. Ou use as setas e a ação."
			botao = "REPETIR SINAIS"
		"erro":
			estado = "SINAL TROCADO"
			frase = "Dalva, perdemos seu facho. Vamos transmitir outra vez."
			botao = "AGUARDE"
			ativo = false
		"salvo","resgate":
			estado = "RESGATE   /   +"+str(d.pessoas)
			frase = d.retorno
			botao = "FECHAR DIÁRIO" if s.turno+1==turnos.size() else "PRÓXIMA CHAMADA"
			ativo = s.fase=="salvo"
		"fim":
			estado = "AMANHECEU   /   "+str(s.resgates)+" A SALVO"
			frase = "Nenhum sinal perdido. Dalva guardou o rádio e viu o cais acender."
			if s.erros:
				frase = "O cais acendeu. Todos voltaram, mesmo com "+str(s.erros)+" sinais trocados."
			botao = "JOGAR DE NOVO"
	caixa(26,22,140,56,12,pal.painel)
	texto(96,50,"VOLTAR",1,pal.gelo)
	legenda(186,50,"VIGÍLIA DO FAROL",1,pal.papel)
	caixa(26,94,466,264,15,pal.fundo)
	caixa(45,111,7,23,2,pal.ouro)
	legenda(64,122,d.hora+"   /   "+str(s.turno+1)+" DE "+str(turnos.size()),1,pal.ouro)
	texto(393,122,str(s.resgates)+" A SALVO",1,pal.agua)
	legenda(46,159,estado,1,pal.papel)
	var partes := linhas(frase,36)
	for k in range(partes.size()):
		legenda(46,188+22*k,partes[k],1,pal.gelo)
	for j in range(d.sequencia.size()):
		var t: int = pal.agua if j<s.passo else pal.borda
		if s.fase=="pulso" and j==s.passo:
			t = pal.ouro
		caixa(46+j*53,255,46,7,3,t)
	caixa(45,280,428,63,12,pal.ouro if ativo else pal.painel)
	texto(259,312,botao,1,pal.fundo if ativo else pal.gelo)
	barco(0,"ANDORINHA",pal.agua)
	barco(1,"VENTANIA",pal.gelo)
	barco(2,"BRASA",pal.aviso)
