extends SceneTree
## Registra entradas e saidas do GDScript real, inclusive campos alterados por referencia.

var regras: Resource
var arquivo: FileAccess
var metodos := {}


func rodar(nome: String, args: Array) -> Variant:
	var antes := args.duplicate(true)
	var resultado = regras.callv(nome,args)
	arquivo.store_line(JSON.stringify([nome,antes,resultado,args], "", false, true))
	metodos[nome] = true
	return resultado


func escolher(pontos: Array, tiro: bool, angulo: float) -> int:
	var s := {"dano":-1}
	var chamadas := []
	var medir := func(i: int, q: Dictionary) -> bool:
		chamadas.append(["medir",i])
		if not pontos[i][2]:
			return false
		q.dx = pontos[i][0]
		q.dy = pontos[i][1]
		return true
	var livre := func(i: int) -> bool:
		chamadas.append(["livre",i])
		return pontos[i][3]
	var antes := [s.duplicate(),pontos.size(),tiro,angulo]
	var escolhido: int = regras.selecionar(s,pontos.size(),tiro,angulo,medir,livre)
	var linha := ["selecionar",antes,escolhido,[s,pontos.size(),tiro,angulo],pontos,chamadas]
	arquivo.store_line(JSON.stringify(linha,"",false,true))
	metodos.selecionar = true
	assert((s.dano > 0) == (tiro and escolhido >= 0))
	return escolhido


func consultas() -> void:
	for rumo in [-PI,-1.4,0.0,PI/2]:
		for lado in [-1.0,1.0]:
			for acerto in range(1,2*regras.sondas_por_lado+2):
				var f := {"side":lado}
				var antes := [f.duplicate(),rumo]
				var chamadas := []
				var testar := func(_f: Dictionary, dx: float, dy: float) -> bool:
					assert(is_equal_approx(sqrt(dx*dx+dy*dy),regras.distancia_sonda))
					chamadas.append([dx,dy])
					return chamadas.size() == acerto
				var angulo: float = regras.contornar(f,rumo,testar)
				var achou: bool = acerto <= 2*regras.sondas_por_lado
				assert(chamadas.size() == mini(acerto,2*regras.sondas_por_lado))
				assert(f.side == (-lado if achou and acerto%2 == 0 else lado))
				var esperado: float = rumo + (deg_to_rad(regras.arco_sonda)*ceili(acerto/2.0)*f.side/regras.sondas_por_lado if achou else 0.0)
				assert(is_equal_approx(angulo,esperado))
				arquivo.store_line(JSON.stringify(["contornar",antes,angulo,[f,rumo],acerto,chamadas],"",false,true))
				metodos.contornar = true
		for eixo in [[0,0],[1,0],[0,-1]]:
			for recuo in [[0,0],[0,1],[-2,-1]]:
				rodar("rumo_esquiva",[eixo[0],eixo[1],rumo,recuo[0],recuo[1]])
	var passo: float = minf(0.25,regras.alcance_mira*0.25) if regras.alcance_mira > 0 else 0.25
	var pontos := [[passo,0,false,true],[passo,0,true,false],[passo*3,0,true,true],[passo*2,0,true,true],[passo*2,0,true,true]]
	for tiro in [false,true]:
		assert(escolher([],tiro,0.0) == -1)
		assert(escolher(pontos,tiro,0.0) == 3)
		assert(escolher(pontos.slice(0,2),tiro,0.0) == -1)
		for i in 36:
			for visibilidade in 8:
				var alvos := []
				for k in 3:
					var raio := 0.2 + k*1.4
					alvos.append([raio*cos(k),raio*sin(k),true,(visibilidade & (1<<k)) != 0])
				escolher(alvos,tiro,deg_to_rad(i*10))
	assert(escolher([[-passo,0,true,true]],true,0.0) == -1)
	if regras.alcance_mira > 0:
		assert(escolher([[regras.alcance_mira,0,true,true]],true,0.0) == 0)
		assert(escolher([[regras.alcance_mira+0.01,0,true,true]],false,0.0) == -1)


func _initialize() -> void:
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	regras = jogo.acoes
	var erros := PackedStringArray()
	regras.marcas = preload("res://jogo/animacoes.gd").ler(erros)
	assert(erros.is_empty())
	arquivo = FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE)
	for ping in [true,false]:
		var rota := {"ping":ping,"points":[[1,2],[3,4],[1,2]],"rate":12.0}
		var cursor := {"fase":0.0}
		for dt in [0.0,1.0/6,0.022,0.05,0.17,0.21,2.0]:
			rodar("ronda",[cursor,rota,dt])
	var s := {}
	for ms in [16,22,33,50,73,100]:
		rodar("soltar",[s])
		for i in 72:
			var angulo := i*0.095
			var base := 1.8 if i >= 15 and i < 54 else -1.0
			var raio: float = rodar("intensidade",[cos(angulo)*(i%17)/12.0,sin(angulo)*(i%17)/12.0,0.0])
			if i == 33:
				rodar("chegar",[s,0.6,0.8,0.45])
			rodar("orientar",[s,cos(angulo),sin(angulo),raio,cos(base),sin(base),ms])
			rodar("velocidade",[raio,s.correndo,i%3 == 0,15 if i%5 == 0 else 90])
			rodar("postura",[i%2 == 0,raio>0,s.correndo,angulo-PI])
			rodar("girar",[angulo,-angulo,regras.giro,ms*0.001])
		var apoio := {"clipe":"", "fase":-1}
		for clipe in regras.marcas.passos:
			var ciclo: Dictionary = regras.marcas.passos[clipe]
			var vezes := 0
			for instante in range(0,ceili(ciclo.duration*3.0),ms):
				var fase := roundi(fmod(instante,ciclo.duration))
				var contato: Array = rodar("contato",[apoio,clipe,fase,true])
				if contato:
					vezes += 1
				assert(rodar("contato",[apoio,clipe,fase,true]).is_empty())
			assert(vezes in [5,6])
			rodar("contato",[apoio,"parada",0,false])
			assert(rodar("contato",[apoio,clipe,ciclo.times.peD,false]).is_empty())
		var salto := {}
		rodar("preparar_esquiva",[salto])
		assert(rodar("esquivar",[salto,1000.0,0.72]))
		var total := 0.0
		for t in range(0,regras.duracao_esquiva+ms,ms):
			total += rodar("deslizar",[salto,ms])
			rodar("protegido",[salto])
			rodar("carga",[salto,1000+t])
		assert(absf(total - regras.distancia_esquiva) < 0.00001)
		rodar("esquivar",[salto,1000+regras.recarga-1,0.0])
		rodar("esquivar",[salto,1000+regras.recarga,0.0])
		for arraia in [false,true]:
			var f := {}
			rodar("nascer",[f,arraia,1,0.0])
			assert(f.raio == regras.percepcao)
			for i in 42:
				rodar("perseguir",[f,ms*0.001,2.9,0.0,i%5 != 1,0,false])
			for dist in [0.55,0.8,1.0,2.2]:
				for lado in [0.0,1.23]:
					for livre in [false,true]:
						rodar("perseguir",[f,ms*0.001,0.78,0.0,true,0,false])
						var base: Dictionary = f.duplicate()
						base.does = "ataca"
						base.hit = false
						for marca in [-1,0,10,11,319,320,389,390,800]:
							var quadro := base.duplicate()
							rodar("perseguir",[quadro,ms*0.001,dist,lado,livre,regras.marcas.golpes["arraia" if arraia else "crosta"].avanco+marca,marca == 800])
			rodar("ferir",[f,1])
			rodar("perseguir",[f,ms*0.001,0.8,0,true,200,true])
			rodar("ferir",[f,100])
			rodar("perseguir",[f,ms*0.001,0.8,0,true,200,true])
	for alvo in [false,true]:
		var arma := {"ate":-1.0,"pronto":0.0}
		for t in [0, regras.intervalo_tiro-regras.antecipar_tiro-1, regras.intervalo_tiro, regras.intervalo_tiro+1]:
			rodar("gatilho",[arma,maxi(t,0),t != regras.intervalo_tiro,alvo,8])
		rodar("gatilho",[arma,5000.0,true,alvo,0])
	for d in [-0.1,0.0,regras.queima_roupa-0.001,regras.queima_roupa,4.0]:
		for lateral in [-1.0,-0.2,0.0,0.35,0.82]:
			rodar("dano_tiro",[d,lateral])
	for vida in [0,15,100]:
		for imune in [false,true]:
			for ocupado in [false,true]:
				rodar("ferimento",[vida,imune,ocupado])
	consultas()
	var guarda := {}
	rodar("nascer",[guarda,false,0,1.25])
	for distancia in [1.26,1.25,1.24]:
		rodar("perseguir",[guarda,0.5,distancia,0.0,true,0.0,false])
		assert(guarda.does == ("anda" if distancia < 1.25 else "espera"))
	assert(metodos.size()==23)
	regras = jogo.entrada.Perfil
	var pad := {}
	var b: Dictionary = jogo.entrada.botoes
	for bits in [0,1,2,4,8,16,32,64,128,256,512,1024,2048,4096,8191]:
		for cruz in 16:
			for repeticao in 2:
				rodar("ler_pad",[pad,b,bits,cruz,0.0,0.0])
	for v in [-1.0,-0.63,-0.47,-0.49,-0.29,0.0,0.23,0.55,0.31,0.29,1.0]:
		for h in [0.0,0.2,0.49,0.35,-0.6,-0.1]:
			rodar("ler_pad",[pad,b,0,0,h,v])
	for atraso in [0,1,regras.toque_curto,regras.toque_curto+1,5000]:
		for disparar in [true,false]:
			for pressionado in [true,false]:
				var mira := {}
				for passo in [0,1,2,3,4]:
					rodar("apontar",[mira,1000+atraso*passo,passo in [0,2],disparar,pressionado,passo<4])
	arquivo.close()
	jogo.free()
	assert(metodos.size()==25)
	print("OK: ",metodos.size()," metodos de controles, movimento e combate executados no Godot")
	quit()
