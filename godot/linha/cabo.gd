@tool
extends "res://addons/c3d_fixed/ballistics.gd"
## A mesma simulacao dirige a previa da mira e o voo nos dois destinos.
var resgate := false
var rotas := []
var s := {}
var pal := {}


func iniciar(i: int) -> void:
	s = {"i":i,"vidas":0,"selos":0,"tiros":0,"cartas":[],"folha":0}
	preparar()


func origem() -> Dictionary:
	var d: Dictionary = rotas[s.i]
	return {"px":d.cais[0]*100,"py":d.cais[1]*100,"vx":s.forca,"vy":-s.altura}


func preparar() -> void:
	s.forca = 425 if resgate else 500
	s.altura = 500
	s.fase = "mira"
	s.resto = 0
	s.tempo = 0
	s.som = ""
	s.marca = false
	s.trilha = []
	s.saltos = 0
	s.p = origem()


func alvo(x: int, y: int) -> int:
	if x>=18 and x<=147 and y>=12 and y<72:
		return -2
	if y<518 or y>588:
		return 0
	if x>=730 and x<=1004:
		return 5
	if not resgate and s.fase=="salvo" and not s.marca and x>=22 and x<=320:
		return 1
	if s.fase=="fim":
		return 1 if x>=22 and x<=102 else 2 if x>=566 and x<=646 else 0
	for i in range(2):
		var u := x-i*350
		if u>=22 and u<100:
			return 1+2*i
		if u>=262 and u<340:
			return 2+2*i
	return 0


func terminar(acertou: bool) -> void:
	if acertou:
		s.vidas += rotas[s.i].pessoas
		if s.marca:
			s.selos += 1
			s.cartas.append(s.i)
		s.fase = "salvo"
		s.som = "mecanismo"
	else:
		s.fase = "erro"
		s.som = "recusa"


func voar() -> void:
	var d: Dictionary = rotas[s.i]
	var p: Dictionary = s.p
	var batida := integrar(p,d.vento,d.gravidade,d.corpos)
	s.tempo += 1
	if s.tempo%5==0:
		s.trilha.append([int(p.px*0.01),int(p.py*0.01)])
		if s.trilha.size()>10:
			s.trilha.pop_front()
	if batida<0 or p.py<8200 or p.py>=45000 or p.px>101000 or p.px<1400 or s.tempo>=350:
		terminar(false)
		return
	if batida:
		s.saltos += 1
		s.som = "tecla"
	if not resgate and not s.marca and circular(p,d.selo):
		s.marca = true
		s.som = "coleta"
	if circular(p,d.barco):
		terminar(true)


func passo(ms: int, op: int) -> bool:
	s.som = ""
	if s.fase=="voo":
		s.resto += mini(ms,100)
		while s.resto>=10 and s.fase=="voo":
			s.resto -= 10
			voar()
		return true
	if op<1:
		return false
	if not resgate and s.fase=="salvo" and not s.marca and op==1:
		s.vidas -= rotas[s.i].pessoas
		preparar()
		return true
	if s.fase=="fim" and s.selos and (op==1 or op==2):
		s.folha = (s.folha+s.selos+(1 if op==2 else -1))%s.selos
		s.som = "tecla"
		return true
	if s.fase=="salvo" or s.fase=="fim":
		if op!=5:
			return false
		if s.fase=="fim":
			iniciar(0)
		elif s.i+1==rotas.size():
			s.fase = "fim"
		else:
			s.i += 1
			preparar()
		return true
	s.fase = "mira"
	s.marca = false
	s.saltos = 0
	s.tempo = 0
	s.resto = 0
	s.trilha.clear()
	s.forca = maxi(300,mini(800,s.forca+25*(int(op==2)-int(op==1))))
	s.altura = maxi(250,mini(700,s.altura+25*(int(op==4)-int(op==3))))
	s.p = origem()
	s.som = "tecla"
	if op==5:
		s.tiros += 1
		s.fase = "voo"
		s.som = "breve"
	return true


func mistura(a: int, b: int, peso: int) -> int:
	var r := ((a>>11)*(32-peso)+(b>>11)*peso)>>5
	var g := (((a>>5)&63)*(32-peso)+((b>>5)&63)*peso)>>5
	var v := ((a&31)*(32-peso)+(b&31)*peso)>>5
	return (r<<11)|(g<<5)|v


func costa(d: Dictionary, px: int, py: int) -> void:
	var topo: int = [0x08e8,0x0864,0x20e9][d.turno]
	var orla: int = [0x2bd2,0x1a0c,0xe3af][d.turno]
	for i in range(16):
		caixa(0,80+i*22,1024,22,0,mistura(topo,orla,i*2))
	if s.fase=="voo" and py<380:
		var fundo := mistura(topo,orla,maxi(0,mini(30,int((py-80)/11.0))))
		for i in range(4):
			disco(px,py,int(d.raio*(0.48-i*0.105)),mistura(fundo,d.cor,int(d.energia*(18+i*22))))
	for i in range(28):
		caixa((i*383+37)%1023,92+(i*67)%159,2+i%2,2+i%2,0,pal.gelo)
	var sol: int = [0xff50,0xb71b,0xff53][d.turno]
	disco(855,174,64,mistura(topo,sol,7))
	disco(855,174,50,mistura(topo,sol,13))
	disco(855,174,41,sol)
	for i in range(5):
		caixa(733+i*24,186+i*14,158-i*21,3,1,mistura(topo,orla,13+i))
	for i in range(11):
		var x := i*104
		triangulo(x-95,429,x,327+(i*37)%53+i*13%32,x+160,428,mistura(topo,orla,11+i%3))
		triangulo(x-42,430,x+43,361+(i*31)%59,x+127,430,topo)
	caixa(0,428,1024,42,0,0x0948)
	for i in range(22):
		caixa(i*149%975,430+(i*17)%34,15+i%5*8,2,1,orla)
	for i in range(4):
		caixa(815+i*6,431+i*8,85-i*15,3,1,sol)
	if py>255:
		for i in range(4):
			caixa(px-27+i*4,431+i*7,54-i*8,2,1,mistura(topo,d.cor,27-i*5))
	for b in d.corpos:
		var l := int(b[0]*0.01)
		var t := int(b[1]*0.01)
		var w := int(b[2]*0.01)-l
		var h := int(b[3]*0.01)-t
		var dist := absi(px-maxi(l,mini(l+w,px)))+absi(py-maxi(t,mini(t+h,py)))
		var brilho := maxi(0,int((d.raio-dist)*d.energia))
		caixa(l,t,w,h,0,mistura(pal.fundo,d.cor,brilho))
		triangulo(l,t,l+w,t,l,t+h,mistura(pal.painel,d.cor,brilho))
		var borda: int = pal.ouro if b[4] else pal.cinza
		caixa(l,t,w,5,0,borda)
		caixa(l,t+h-5,w,5,0,borda)
		if b[4]:
			for j in range(7):
				var u := l+int(w*(j+0.2)/7.0)
				traco(u,t+18,u+6,t+9,3,borda)


func posto(d: Dictionary) -> void:
	var x: int = d.cais[0]
	var y: int = d.cais[1]
	caixa(0,y+21,x+51,442-y,2,pal.fundo)
	caixa(0,y+16,x+53,8,1,pal.cinza)
	for i in range(4):
		caixa(9+i*38,y+28,7,435-y,2,pal.borda)
	caixa(x-42,y-55,28,71,2,pal.papel)
	caixa(x-42,y-37,28,24,0,pal.aviso)
	caixa(x-47,y-75,38,22,3,pal.fundo)
	caixa(x-43,y-71,30,12,1,pal.ouro)
	triangulo(x-51,y-75,x-28,y-94,x-5,y-75,pal.aviso)
	traco(x-12,y+14,x+12,y+14,7,pal.ouro)
	traco(x,y+14,x,y,9,pal.papel)
	x = d.barco[0]
	y = d.barco[1]
	var r: int = d.barco[2]
	var mastro := y
	y = 384
	var tinta: int = pal.ouro if s.fase=="salvo" else 0x67f5
	caixa(x-28,y+19,56,21,2,pal.papel)
	caixa(x-36,y+14,72,7,2,pal.fundo)
	for i in range(3):
		caixa(x-22+16*i,y+24,12,9,1,pal.ouro)
	triangulo(x-68,y+36,x-47,y+58,x+47,y+58,pal.fundo)
	triangulo(x-68,y+36,x+47,y+58,x+65,y+36,pal.fundo)
	caixa(x-65,y+36,130,5,1,tinta)
	traco(x+40,y+35,x+40,mastro-33,4,pal.fundo)
	traco(x+40,mastro,x,mastro,3,pal.fundo)
	triangulo(x+40,mastro-32,x+68,mastro-23,x+40,mastro-14,pal.aviso)
	for i in range(3):
		caixa(x-50+i*10,y+61+i*5,104-20*i,2,1,pal.agua)
	y = mastro
	anel(x,y,r,tinta)
	anel(x,y,r-3,tinta)
	disco(x,y,7,tinta)
	if not resgate and not s.marca:
		x = d.selo[0]
		y = d.selo[1]
		anel(x,y,d.selo[2],pal.ouro)
		caixa(x-15,y-10,30,20,3,pal.ouro)
		traco(x-14,y-9,x,y+2,2,pal.fundo)
		traco(x,y+2,x+14,y-9,2,pal.fundo)


func guia(d: Dictionary) -> void:
	var p := origem()
	for i in range(72):
		if integrar(p,d.vento,d.gravidade,d.corpos)<0 or p.py<8200 or p.py>45000 or circular(p,d.barco):
			break
		if i%6==5:
			disco(int(p.px*0.01),int(p.py*0.01),3,pal.papel)


func botao(x: int, y: int, w: int, frase: String, aceso: bool) -> void:
	caixa(x,y,w,58,12,pal.ouro if aceso else pal.borda)
	caixa(x+2,y+2,w-4,54,10,pal.ouro if aceso else pal.painel)
	texto(x+(w>>1),y+29,frase,1,pal.fundo if aceso else pal.gelo)


func painel(d: Dictionary) -> void:
	caixa(0,0,1024,80,0,pal.fundo)
	botao(18,12,129,"VOLTAR",false)
	legenda(175,25,"RECIFE DO ILHÉU" if resgate else "LINHA DE VIDA   /   "+str(s.i+1)+" DE "+str(rotas.size()),1,pal.ouro)
	legenda(175,55,"Anselmo e Lia" if resgate else d.titulo,1,pal.papel)
	var vento := "Calmaria"
	if d.vento:
		vento = "Vento "+str(absi(d.vento))+("  >" if d.vento>0 else "  <")
	legenda(587,40,vento,1,pal.gelo)
	texto(892,40,str(s.vidas)+" a salvo",1,pal.agua)
	caixa(0,470,1024,130,0,pal.fundo)
	var frase: String = "Prenda o cabo no mastro. Aumente a força para alcançar o aro." if resgate else d.pedido
	var bot := "LANÇAR"
	if s.fase=="voo":
		frase = "Carta recolhida! Acerte o barco para guardá-la." if s.marca else "Cabo em voo"
		bot = "EM VOO"
	elif s.fase=="erro":
		frase = "Cabo perdido. Ajuste a força e a altura para tentar de novo."
		bot = "REPETIR"
	elif s.fase=="salvo":
		frase = "Anselmo prendeu a corda. Lia já está de colete!" if resgate else d.carta if s.marca else "O bote chegou! A carta ficou no mar."
		bot = "REBOCAR" if resgate else "DIÁRIO" if s.i+1==rotas.size() else "PRÓXIMO"
	texto(512,493,frase,1,pal.aviso if s.fase=="erro" else pal.papel)
	for i in range(2):
		var x := 22+i*350
		var ativo: bool = s.fase=="mira" or s.fase=="erro"
		if ativo:
			botao(x,524,78,"-",false)
			botao(x+240,524,78,"+",false)
			texto(x+159,552,("Força " if i==0 else "Altura ")+str(s.forca if i==0 else s.altura),1,pal.gelo)
	if not resgate and s.fase=="salvo" and not s.marca:
		botao(22,524,298,"BUSCAR CARTA",false)
	elif resgate and s.fase=="salvo":
		legenda(45,553,"Cabo firme. Acione o guincho do bote.",1,pal.agua)
	elif s.fase=="salvo" or s.fase=="voo":
		legenda(45,553,str(d.pessoas)+" no bote   /   "+str(s.selos)+" cartas   /   "+str(s.tiros)+" lançamentos",1,pal.gelo)
	botao(730,524,274,bot,s.fase!="voo")
	if s.fase=="fim":
		caixa(182,137,660,267,18,pal.fundo)
		texto(512,195,"PORTO SEGURO",2,pal.ouro)
		texto(512,266,str(s.vidas)+" pessoas a salvo em "+str(s.tiros)+" lançamentos",1,pal.papel)
		texto(512,322,"Cartas recuperadas   /   "+str(s.selos)+" de "+str(rotas.size()),1,pal.gelo)
		texto(512,368,"Amanheceu. O farol ainda está aceso.",1,pal.agua)
		caixa(0,470,1024,130,0,pal.fundo)
		botao(730,524,274,"REJOGAR",true)
		if s.selos:
			var folha: Dictionary = rotas[s.cartas[s.folha]]
			texto(512,491,folha.carta,1,pal.papel)
			botao(22,524,80,"<",false)
			botao(566,524,80,">",false)
			texto(334,553,str(s.folha+1)+"   /   "+folha.titulo,1,pal.gelo)
		else:
			legenda(32,553,"Ilhéu Raso   /   Caderno da guarda",1,pal.papel)


func desenhar() -> void:
	var d: Dictionary = rotas[s.i]
	var px := int(s.p.px*0.01)
	var py := int(s.p.py*0.01)
	costa(d,px,py)
	posto(d)
	if s.fase=="mira" or s.fase=="erro":
		guia(d)
	for i in range(s.trilha.size()):
		var q: Array = s.trilha[i]
		disco(q[0],q[1],2+(i>>2),mistura(0x19ed,d.cor,9+2*i))
	if s.fase!="erro":
		anel(px,py,17,d.cor)
		disco(px,py,10,d.cor)
		disco(px,py,5,0xffff)
	else:
		traco(px-7,py-7,px+7,py+7,4,pal.aviso)
		traco(px-7,py+7,px+7,py-7,4,pal.aviso)
	painel(d)
