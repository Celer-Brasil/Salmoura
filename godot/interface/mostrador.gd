@tool
extends "res://addons/c3d_fixed/canvas.gd"
## Componentes da moldura e projecao do minimapa, compartilhados pelos dois destinos.
var layout := {}
var pal := {}
var fundo_pronto := false


func _init() -> void:
	altura_fonte = 16


func placa(x: int, y: int, w: int, h: int, cor: int, base: int) -> void:
	caixa(x-(w>>1),y-(h>>1),w,h,15,cor)
	caixa(x-(w>>1)+2,y-(h>>1)+2,w-4,h-4,13,base)


func icone(id: String, x: int, y: int, cor: int, fundo: int) -> void:
	match id:
		"Mira", "Sem":
			anel(x,y,14,cor)
			anel(x,y,15,cor)
			disco(x,y,3,cor)
			for lado in [-1,1]:
				traco(x+10*lado,y,x+20*lado,y,3,cor)
				traco(x,y+10*lado,x,y+20*lado,3,cor)
			if id=="Sem":
				traco(x-19,y+19,x+19,y-19,8,fundo)
				traco(x-19,y+19,x+19,y-19,3,cor)
		"Itens":
			caixa(x-11,y-22,22,16,5,cor)
			caixa(x-7,y-18,14,9,3,fundo)
			caixa(x-23,y-13,46,32,5,cor)
			caixa(x-23,y-1,46,4,0,fundo)
			caixa(x-5,y-5,10,11,2,fundo)
			caixa(x-2,y-3,4,7,0,cor)
		"Sair":
			caixa(x-6,y-20,25,40,4,cor)
			caixa(x-7,y-16,21,32,0,fundo)
			traco(x+7,y,x-21,y,4,cor)
			traco(x-21,y,x-11,y-10,4,cor)
			traco(x-21,y,x-11,y+10,4,cor)
		"Tiro":
			caixa(x-20,y-13,41,12,3,cor)
			traco(x-11,y,x-17,y+14,10,cor)
			caixa(x-7,y+4,12,3,0,cor)
			caixa(x+3,y-1,3,6,0,cor)
			caixa(x+13,y-13,4,12,0,fundo)
		"Ler":
			caixa(x-14,y-17,28,34,3,cor)
			for i in range(3):
				caixa(x-9,y-9+i*7,13 if i==2 else 18,3,0,fundo)
		"Porta":
			caixa(x-16,y-18,32,36,2,cor)
			caixa(x-12,y-14,24,33,0,fundo)
			caixa(x-9,y-11,16,29,0,cor)
			disco(x+3,y+4,2,fundo)
		"Acao":
			var dedos := [11,17,15,8]
			for i in range(4):
				traco(x-9+i*7,y+1,x-9+i*7,y-dedos[i],5,cor)
			caixa(x-11,y,26,18,8,cor)
			traco(x-9,y+11,x-19,y,7,cor)


func atalho(id: String, nome: String, tecla: String) -> void:
	var x: int = layout[id]["x"]
	var y: int = layout[id]["y"]
	placa(x,y,118,96,pal.linha,pal.base)
	icone(id,x,y-12,pal.espuma,pal.base)
	texto(x,y+24,nome,1,pal.papel)
	if tecla!="":
		var curto := "Esc" if tecla=="Escape" else tecla
		texto(x-36,y-28,curto,1,pal.papel)


func tecla_circular(id: String, nome: String, tecla: String, ativo: bool) -> void:
	var x: int = layout[id]["x"]
	var y: int = layout[id]["y"]
	var r: int = layout[id].r
	var destaque := id=="Acao" and nome!="AÇÃO" and nome!="SEM ALVO" and nome!="VAZIO"
	var tom: int = pal.metal if destaque or ativo else pal.espuma
	var fundo: int = tom if ativo else pal.base
	var cor: int = pal.noite if ativo else tom
	var simbolo := id
	if nome=="SEM ALVO" or nome=="VAZIO":
		simbolo = "Sem"
		cor = pal.perigo if nome=="VAZIO" else pal.apagado
		tom = pal.linha
	elif nome=="ATIRAR":
		simbolo = "Tiro"
	elif nome=="LER":
		simbolo = "Ler"
	elif nome=="ABRIR" or nome=="MENU" or nome=="SUBIR":
		simbolo = "Porta"
	disco(x,y,r,tom)
	disco(x,y,r-2,pal.noite)
	disco(x,y,r-6,fundo)
	icone(simbolo,x,y-7,cor,fundo)
	texto(x,y+21,nome,1,pal.noite if ativo else pal.papel)
	if tecla!="":
		caixa(x-18,y-r,36,19,7,tom)
		texto(x,y-r+9,tecla,1,pal.noite)


func vigor(vida: int) -> void:
	var x: int = layout.Vigor["x"]
	var y: int = layout.Vigor["y"]
	var cor: int = pal.espuma if vida>60 else pal.metal if vida>25 else pal.perigo
	caixa(x-67,y-29,134,58,0,pal.noite)
	disco(x-44,y-12,7,cor)
	disco(x-32,y-12,7,cor)
	triangulo(x-51,y-10,x-25,y-10,x-38,y+5,cor)
	texto(x+18,y-8,str(vida),1,pal.papel)
	for i in range(10):
		caixa(x-59+12*i,y+12,10,8,2,cor if i*10<vida else pal.linha)


func municao(n: int, cartuchos: bool) -> void:
	var x: int = layout.Municao["x"]
	var y: int = layout.Municao["y"]
	if cartuchos:
		caixa(x-71,y-29,142,49,0,pal.noite)
		for i in range(3):
			var cor: int = pal.metal if n>i else pal.linha
			caixa(x-55+i*13,y-16,10,23,4,cor)
			caixa(x-55+i*13,y+9,10,4,0,cor)
	else:
		caixa(x-6,y-29,77,49,0,pal.noite)
	var numero := "-" if n<0 else ("0" if n<10 else "")+str(n)
	texto(x+28,y,numero,2,pal.perigo if n==0 else pal.papel)


func esquiva(n: int, tecla: String) -> void:
	var x: int = layout.Esquiva["x"]
	var y: int = layout.Esquiva["y"]
	var cor: int = pal.espuma if n==12 else pal.apagado
	placa(x,y,126,84,cor if n==12 else pal.linha,pal.base)
	for i in [-1,0,1]:
		var a: int = x+i*12
		traco(a-4,y-29,a+4,y-21,3,cor)
		traco(a+4,y-21,a-4,y-13,3,cor)
	if tecla!="":
		texto(x-40,y-20,tecla,1,cor)
	texto(x,y+6,"ESQUIVA",1,pal.papel)
	caixa(x-49,y+25,98,5,2,pal.linha)
	if n>0:
		caixa(x-49,y+25,int(98*n/12.0+0.5),5,2,pal.espuma)


func cadencia(n: int, pendente: bool) -> void:
	var x: int = layout.Municao["x"]
	var y: int = layout.Municao["y"]+21
	caixa(x-49,y,98,6,2,pal.linha if n>=0 else pal.noite)
	if n>0:
		caixa(x-49,y,int(98*n/12.0+0.5),6,2,pal.espuma if n==12 else pal.metal)
	if pendente and n>=0:
		caixa(x+41,y,8,6,2,pal.papel)


func arredondar(valor: float) -> int:
	return int(valor+0.5) if valor>=0 else -int(0.5-valor)


func manche(dx: float, dy: float, wx: float, wy: float, rx: float, ry: float, guiado: bool) -> Array:
	var u := arredondar(10*(wx*rx+wy*ry)) if guiado else 0
	var v := arredondar(10*(wx*ry-wy*rx)) if guiado else 0
	return [arredondar(dx*6)*6,arredondar(dy*6)*6,u,v]


func base_direcional(ativo: bool) -> void:
	var x: int = layout.Direcional["x"]
	var y: int = layout.Direcional["y"]
	disco(x,y,68,pal.espuma if ativo else pal.linha)
	disco(x,y,66,pal.noite)
	anel(x,y,59,pal.linha)
	for lado in [-1,1]:
		triangulo(x-7,y+45*lado,x+7,y+45*lado,x,y+55*lado,pal.papel)
		triangulo(x+45*lado,y-7,x+45*lado,y+7,x+55*lado,y,pal.papel)


func direcional(p: Array, ativo: bool, nome: String) -> void:
	var x: int = layout.Direcional["x"]
	var y: int = layout.Direcional["y"]
	var cor: int = pal.metal if ativo else pal.espuma
	if not fundo_pronto:
		base_direcional(ativo)
	disco(x+p[0],y+p[1],26,cor)
	disco(x+p[0],y+p[1],21,pal.base)
	disco(x+p[0],y+p[1],5,cor)
	var u: int = p[2]
	var v: int = p[3]
	if u!=0 or v!=0:
		var a := x+u*5
		var b := y+v*5
		triangulo(a+u,b+v,a-v,b+u,a+v,b-u,pal.metal)
	if not fundo_pronto:
		caixa(x-72,y+77,144,36,0,pal.noite)
		texto(x,y+95,nome,1,cor if ativo else pal.papel)


## Prepara o piso uma vez por corte. A geometria vem das caixas da sala.
func base(largura: float, altura: float, rx: float, ry: float) -> Array:
	var span := maxf(absf(rx)*largura+absf(ry)*altura,absf(ry)*largura+absf(rx)*altura)
	return [largura*0.5,altura*0.5,rx,ry,110.0/maxf(span,0.001)]


func projetar(b: Array, px: float, py: float) -> Array:
	var u: float = px-b[0]
	var v: float = py-b[1]
	return [layout.Mapa["x"]+arredondar((u*b[2]+v*b[3])*b[4]),layout.Mapa["y"]+arredondar((u*b[3]-v*b[2])*b[4])]


func piso(b: Array, caixas: Array) -> Array:
	var planta := []
	for bloco in caixas:
		var u: float = clampf(bloco[0],0,b[0]*2)
		var v: float = clampf(bloco[1],0,b[1]*2)
		var w: float = clampf(bloco[2],0,b[0]*2)-u
		var h: float = clampf(bloco[3],0,b[1]*2)-v
		var r := minf(w,h)*0.5
		var inicio := projetar(b,u+r,v+r)
		var fim := projetar(b,u+w-r,v+h-r)
		planta.append([inicio[0],inicio[1],fim[0],fim[1],maxi(2,arredondar(2*r*b[4]))])
	return planta


func marca(b: Array, px: float, py: float, tipo: int) -> Array:
	var p := projetar(b,px,py)
	return [p[0],p[1],tipo]


func jogador(b: Array, px: float, py: float, graus: float) -> Array:
	return marca(b,px,py,arredondar(graus/12.0))


func radar(b: Array, planta: Array, portas: Array, pontos: Array, ameacas: Array, heroina: Array) -> void:
	radar_base(planta,portas,pontos)
	radar_movel(b,ameacas,heroina)


func radar_base(planta: Array, portas: Array, pontos: Array) -> void:
	var x: int = layout.Mapa["x"]
	var y: int = layout.Mapa["y"]
	placa(x,y,140,138,pal.linha,pal.base)
	anel(x,y,54,pal.linha)
	traco(x-62,y,x+62,y,1,pal.linha)
	traco(x,y-60,x,y+60,1,pal.linha)
	for z in planta:
		if z[0]==z[2] and z[1]==z[3]:
			disco(z[0],z[1],maxi(1,z[4]>>1),pal.apagado)
		else:
			traco(z[0],z[1],z[2],z[3],z[4],pal.apagado)
	for p in pontos:
		caixa(p[0]-3,p[1]-1,7,3,0,pal.espuma)
		caixa(p[0]-1,p[1]-3,3,7,0,pal.espuma)
	for d in portas:
		caixa(d[0]-5,d[1]-5,11,11,0,pal.noite)
		caixa(d[0]-3,d[1]-3,7,7,0,pal.espuma if d[2] else pal.metal)
		if d[2]:
			anel(d[0],d[1],9,pal.espuma)


func radar_movel(b: Array, ameacas: Array, heroina: Array) -> void:
	for f in ameacas:
		disco(f[0],f[1],4,pal.perigo)
		if f[2]:
			anel(f[0],f[1],8,pal.perigo)
	var angulo := deg_to_rad(heroina[2]*12.0)
	var u: float = cos(angulo)*b[2]+sin(angulo)*b[3]
	var v: float = cos(angulo)*b[3]-sin(angulo)*b[2]
	var a: int = heroina[0]
	var c: int = heroina[1]
	disco(a,c,6,pal.noite)
	triangulo(a+arredondar(9*u),c+arredondar(9*v),a-arredondar(5*(u+v)),c+arredondar(5*(u-v)),a-arredondar(5*(u-v)),c-arredondar(5*(u+v)),pal.papel)


func recado(s: Dictionary) -> String:
	if s.mensagem!="":
		return "Toque para continuar" if s.continuar=="" else s.continuar+"   /   CONTINUAR"
	if s.alerta!="":
		return s.alerta
	if s.falha!="":
		return s.falha
	if s.desviou:
		return "Esquiva no tempo certo!"
	if s.chegou:
		return "Você chegou   /   "+s.sala
	if s.mira:
		if s.municao==0:
			return "Sem cartuchos"
		return "Na mira   /   Mova-se para desviar" if s.alvo else "Sem alvo   /   Mude de posição"
	if s.porta!="":
		return s.porta+("    |    Rota > "+s.rota if s.outra else "")
	if s.rota!="":
		return "Rota   /   "+s.rota+("   >   "+s.destino if s.destino!="" else "")
	return s.objetivo


func faixa(s: Dictionary, anterior: Dictionary, tudo: bool) -> void:
	var ato := "ENSAIO SEM SAVE" if s.ensaio else "TREINO SEM SALVAR" if s.treino else "VISITA SEM SAVE" if s.visita else "RESGATE" if s.resgate else "ILHÉU RASO"
	if tudo or anterior.ato!=ato:
		caixa(160,0,340,34,0,pal.noite)
		for i in range(3):
			caixa(174+i*10,11+i*3,5,16-i*3,1,pal.metal)
		legenda(215,17,ato,1,pal.espuma)
	if tudo or anterior.camera!=s.camera or anterior.sala!=s.sala:
		caixa(500,0,364,34,0,pal.noite)
		texto(682,17,s.sala+"  /  CÂM. "+("0" if s.camera<10 else "")+str(s.camera),1,pal.papel)
	var dica := recado(s)
	var tom: int = pal.metal if s.alerta!="" else pal.espuma if s.chegou or s.desviou or s.rota!="" else pal.papel
	if tudo or anterior.dica!=dica or anterior.tom!=tom or anterior.alerta!=s.alerta:
		caixa(160,566,704,34,0,pal.noite)
		triangulo(176,576,187,583,176,590,pal.perigo if s.alerta!="" else pal.metal)
		legenda(202,583,dica,1,tom)
	s.ato = ato
	s.dica = dica
	s.tom = tom


func painel(s: Dictionary, anterior: Dictionary, tudo: bool) -> void:
	if tudo:
		caixa(0,0,160,600,0,pal.noite)
		caixa(864,0,160,600,0,pal.noite)
		caixa(158,34,708,2,0,pal.linha)
		caixa(158,564,708,2,0,pal.linha)
		caixa(158,36,2,528,0,pal.linha)
		caixa(864,36,2,528,0,pal.linha)
		atalho("Sair","SAIR",s.sair)
		atalho("Itens","ITENS",s.itens)
	faixa(s,anterior,tudo)
	if tudo or anterior.vida!=s.vida:
		vigor(s.vida)
	if tudo or anterior.municao!=s.municao:
		municao(s.municao,tudo or anterior.municao<3 or s.municao<3)
	if tudo or anterior.carga!=s.carga:
		esquiva(s.carga,s.esquiva)
	var nome: String = "LER" if s.mensagem!="" else ("VAZIO" if s.municao==0 else "ATIRAR" if s.alvo else "SEM ALVO") if s.mira else s.acao if s.acao!="" else "AÇÃO"
	# Dois sinais ao lado da arma confirmam o toque sem repintar três discos.
	var atirar := nome=="ATIRAR"
	var normal := not atirar and nome!="SEM ALVO" and nome!="VAZIO"
	var mudou: bool = tudo or anterior.nome!=nome
	if mudou or (normal and anterior.toque!=s.toque):
		tecla_circular("Acao",nome,s.continuar,normal and s.toque)
	if atirar and (mudou or anterior.toque!=s.toque):
		var tinta: int = pal.metal if s.toque else pal.linha
		for lado in [-1,1]:
			caixa(layout.Acao["x"]+lado*32-3,layout.Acao["y"]-15,6,14,2,tinta)
	var nivel: int = s.tiro if nome=="ATIRAR" else -1
	if tudo or anterior.nivel!=nivel or anterior.pendente!=s.pendente:
		cadencia(nivel,s.pendente)
	s.nivel = nivel
	s.nome = nome
	if tudo or anterior.mira!=s.mira:
		tecla_circular("Mira","MIRA",s.apontar,s.mira)
	var movimento: String = "MIRA" if s.mira else "CORRER" if s.correndo else "ANDAR"
	var guia: String = movimento if s.ativo else s.mover
	var p: Array = s.vetor
	if tudo or guia!=anterior.guia or s.ativo!=anterior.ativo or p[0]!=anterior.vetor[0] or p[1]!=anterior.vetor[1] or p[2]!=anterior.vetor[2] or p[3]!=anterior.vetor[3]:
		direcional(p,s.ativo,guia)
	s.guia = guia
	var legenda_mapa: String = "TREINO" if s.treino else "ROTA" if s.rota!="" else "MAPA"
	if tudo or anterior.mapa!=legenda_mapa:
		var x: int = layout.Mapa["x"]
		var y: int = layout.Mapa["y"]
		caixa(x-60,y+73,120,34,10,pal.base)
		texto(x,y+90,legenda_mapa if s.atalho=="" else s.atalho+" / "+legenda_mapa,1,pal.espuma)
	s.mapa = legenda_mapa


func leitura(frase: String) -> void:
	caixa(160,438,704,126,0,pal.base)
	caixa(160,438,704,3,0,pal.espuma)
	var partes := linhas(frase,43)
	for j in range(mini(4,partes.size())):
		legenda(182,457+j*29,partes[j],1,pal.papel)
