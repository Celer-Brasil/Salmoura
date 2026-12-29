@tool
extends Resource
## Regras de movimento e combate. O mesmo recurso alimenta o Godot e o exportador C3D.
## Distancias em metros, tempos em milissegundos, angulos em radianos durante o jogo.

@export_group("Direcional e câmera")
@export_range(0.0,0.5,0.01) var zona_morta := 0.16
@export_range(0.5,1.0,0.01) var inicio_corrida := 0.87
@export_range(0.4,1.0,0.01) var fim_corrida := 0.77
## Abaixo deste cosseno, o gesto já mudou o suficiente para seguir a nova câmera.
@export_range(0.0,1.0,0.01) var troca_rumo := 0.75
@export_range(10,500,1,"suffix:ms") var tempo_corte := 120

@export_group("Dalva")
@export_range(0.1,8,0.01,"suffix:m/s") var corrida := 2.75
@export_range(0.1,4,0.01,"suffix:m/s") var passo_minimo := 0.46
@export_range(0.1,4,0.01,"suffix:m/s") var ganho_passo := 1.36
@export_range(0.1,4,0.01,"suffix:m/s") var passo_mira := 1.18
@export_range(1,2160,1,"suffix:°/s") var giro := 1080
@export_range(0,100) var vigor_baixo := 25
@export_range(0.1,1,0.01) var fator_ferida := 0.72

@export_group("Esquiva")
@export_range(0.1,3,0.01,"suffix:m") var distancia_esquiva := 1.32
@export_range(50,1200,1,"suffix:ms") var duracao_esquiva := 300
@export_range(0,1200,1,"suffix:ms") var protecao := 200
@export_range(100,6000,1,"suffix:ms") var recarga := 1800

@export_group("Sinalizador")
## Distancia maxima para mirar e acertar uma criatura. Zero cobre toda a sala.
@export_range(0,30,0.1,"suffix:m") var alcance_mira := 0.0
@export_range(50,2000,1,"suffix:ms") var intervalo_tiro := 420
@export_range(0,300,1,"suffix:ms") var antecipar_tiro := 145
@export_range(0.1,5,0.01,"suffix:m") var queima_roupa := 1.6
@export_range(1,10) var dano_perto := 2
@export_range(1,10) var dano_longe := 1
@export_range(0.05,1,0.01,"suffix:m") var largura_tiro := 0.34
@export_range(0,0.2,0.001) var abertura_tiro := 0.045

@export_group("Perseguição")
@export_range(1,12) var vida_crosta := 3
@export_range(1,12) var vida_arraia := 2
@export_range(0.1,6,0.01,"suffix:m/s") var passo_crosta := 0.62
@export_range(0.1,6,0.01,"suffix:m/s") var passo_arraia := 1.12
@export_range(0.1,20,0.1,"suffix:m") var percepcao := 4.2
@export_range(10,720,1,"suffix:°/s") var giro_criatura := 110
@export_range(0.5,4,0.01,"suffix:m") var inicio_golpe := 0.98
@export_range(0.5,6,0.01,"suffix:m") var inicio_bote := 2.1

@export_group("Contorno de obstáculos")
## Comprimento de cada consulta de visibilidade. A busca testa os dois lados.
@export_range(0.25,3,0.05,"suffix:m") var distancia_sonda := 1.1
## A abertura total de cada lado e dividida pelo numero de sondas.
@export_range(10,175,1,"suffix:°") var arco_sonda := 150
@export_range(1,8) var sondas_por_lado := 5

@export_group("Ataque")
## Ângulo para cada lado da frente da criatura.
@export_range(5,120,1,"suffix:°") var angulo_ataque := 35
@export_range(5,120,1,"suffix:°") var angulo_impacto := 60
## Edite avanco, impacto e recuperacao em ataca, no AnimationPlayer de cada criatura.
var marcas := {}
@export_range(0.1,12,0.01,"suffix:m/s") var velocidade_bote := 4.8
@export_range(0.1,4,0.01,"suffix:m") var alcance_bote := 0.86
@export_range(0.1,4,0.01,"suffix:m") var alcance_golpe := 1.25
@export_range(1,100) var dano_golpe := 22
@export_range(0,1,0.01,"suffix:m") var recuo := 0.25


func soltar(s: Dictionary) -> void:
	s.base = false
	s.virando = false
	s.correndo = false
	s.guiado = false
	s.wx = 0.0
	s.wy = 0.0


func intensidade(x: float, y: float, digital: float) -> float:
	var comprimento := sqrt(x*x + y*y)
	if comprimento <= zona_morta:
		return 0.0
	return digital if digital > 0.0 else minf(1.0, comprimento)


func chegar(s: Dictionary, x: float, y: float, angulo: float) -> void:
	soltar(s)
	if intensidade(x,y,0.0) == 0.0:
		return
	var comprimento := sqrt(x*x + y*y)
	s.ux = x / comprimento
	s.uy = y / comprimento
	var eixo := angulo + atan2(y,x)
	s.base = true
	s.rx = cos(eixo)
	s.ry = sin(eixo)
	s.wx = cos(angulo)
	s.wy = sin(angulo)


func orientar(s: Dictionary, x: float, y: float, raio: float, rx: float, ry: float, ms: float) -> void:
	if raio <= 0.0:
		soltar(s)
		return
	var comprimento := sqrt(rx*rx + ry*ry)
	if comprimento < 0.00001:
		soltar(s)
		return
	rx /= comprimento
	ry /= comprimento
	var mudou: bool = s.base and (absf(s.rx-rx) > 0.00001 or absf(s.ry-ry) > 0.00001)
	if mudou and x*s.ux + y*s.uy < troca_rumo:
		mudou = false
		s.virando = true
	if not mudou:
		s.rx = rx
		s.ry = ry
		s.ux = x
		s.uy = y
		s.base = true
	var tx: float = s.rx*x + s.ry*y
	var ty: float = s.ry*x - s.rx*y
	if s.virando:
		var angulo := atan2(s.wx*ty - s.wy*tx, s.wx*tx + s.wy*ty)
		var limite := PI * ms / tempo_corte
		if absf(angulo) <= limite:
			s.virando = false
		else:
			var passo := -limite if angulo < 0.0 else limite
			tx = s.wx*cos(passo) - s.wy*sin(passo)
			ty = s.wx*sin(passo) + s.wy*cos(passo)
	s.wx = tx
	s.wy = ty
	s.guiado = mudou or s.virando
	s.correndo = raio >= (fim_corrida if s.correndo else inicio_corrida)


func velocidade(raio: float, correndo: bool, mira: bool, vida: int) -> float:
	if raio <= 0:
		return 0.0
	var v := passo_mira if mira else (corrida if correndo else passo_minimo + ganho_passo*raio)
	return v * fator_ferida if vida <= vigor_baixo else v


func girar(atual: float, alvo: float, graus: float, dt: float) -> float:
	var delta := atan2(sin(alvo-atual),cos(alvo-atual))
	var maximo := deg_to_rad(graus) * dt
	return atual + clampf(delta,-maximo,maximo)


func postura(mira: bool, andando: bool, correndo: bool, relativo: float) -> String:
	if not andando:
		return "mira" if mira else "parada"
	if not mira:
		return "corre" if correndo else "anda"
	if absf(relativo) < PI*0.25:
		return "avanca"
	if absf(relativo) > PI*0.75:
		return "cobertura"
	return "ladoE" if relativo > 0 else "ladoD"


## A fase vem do clipe ativo. O intervalo aberto a esquerda evita repetir o mesmo apoio.
func contato(s: Dictionary, clipe: String, fase: int, moveu: bool) -> Array:
	var antes: int = s.fase if s.clipe == clipe else -1
	s.fase = fase
	s.clipe = clipe
	if not moveu or not marcas.passos.has(clipe):
		return []
	var ciclo: Dictionary = marcas.passos[clipe]
	for pe in ["peD","peE"]:
		var t: int = ciclo.times[pe]
		if (t > antes and t <= fase) or (fase < antes and (t > antes or t <= fase)):
			return ciclo.anchors[pe]
	return []


func preparar_esquiva(s: Dictionary) -> void:
	s.tempo = duracao_esquiva
	s.pronta = 0.0


## Sem direcional, recue da ameaca visivel ou para tras se a sala estiver vazia.
func rumo_esquiva(x: float, y: float, angulo: float, recuo_x: float, recuo_y: float) -> float:
	if x*x + y*y > 0.0000000001:
		return atan2(y,x)
	if recuo_x*recuo_x + recuo_y*recuo_y > 0.0000000001:
		return atan2(recuo_y,recuo_x)
	return angulo + PI


func esquivar(s: Dictionary, agora: float, angulo: float) -> bool:
	if agora < s.pronta or s.tempo < duracao_esquiva:
		return false
	s.dx = cos(angulo)
	s.dy = sin(angulo)
	s.tempo = 0.0
	s.pronta = agora + recarga
	return true


func deslizar(s: Dictionary, ms: float) -> float:
	if s.tempo >= duracao_esquiva:
		return 0.0
	var antes: float = 1.0 - float(s.tempo)/duracao_esquiva
	s.tempo = minf(duracao_esquiva, s.tempo + ms)
	var depois: float = 1.0 - float(s.tempo)/duracao_esquiva
	return distancia_esquiva * (antes*antes - depois*depois)


func protegido(s: Dictionary) -> bool:
	return s.tempo < duracao_esquiva and s.tempo <= protecao


func carga(s: Dictionary, agora: float) -> int:
	return 12 - ceili(maxf(0.0,s.pronta-agora)*12.0/recarga)


## Guarda um toque ligeiramente antecipado. Perder a mira cancela a intencao.
func gatilho(s: Dictionary, agora: float, pressionou: bool, alvo: bool, municao: int) -> bool:
	if not alvo:
		s.ate = -1.0
		return false
	if pressionou:
		s.ate = agora + antecipar_tiro
	if agora > s.ate or agora < s.pronto:
		return false
	s.ate = -1.0
	if municao > 0:
		s.pronto = agora + intervalo_tiro
	return true


func dano_tiro(frente: float, lateral: float) -> int:
	if frente < 0 or absf(lateral) > largura_tiro + frente*abertura_tiro:
		return 0
	return dano_perto if frente < queima_roupa else dano_longe


## Medir preenche dx e dy no plano da sala. Consulte a fisica apenas para
## candidatos que ainda podem vencer. Empates seguem a ordem de Encontros.
func selecionar(s: Dictionary, total: int, tiro: bool, angulo: float, medir: Callable, livre: Callable) -> int:
	var melhor := -1
	var limite := 0.0
	var c := cos(angulo) if tiro else 0.0
	var sen := sin(angulo) if tiro else 0.0
	s.dano = 0
	for i in range(total):
		if not medir.call(i,s):
			continue
		var d: float = s.dx*s.dx + s.dy*s.dy
		if alcance_mira > 0.0 and d > alcance_mira*alcance_mira:
			continue
		var dano := 0
		if tiro:
			d = s.dx*c + s.dy*sen
			dano = dano_tiro(d,c*s.dy - sen*s.dx)
			if dano == 0:
				continue
		if (melhor < 0 or d < limite) and livre.call(i):
			melhor = i
			limite = d
			s.dano = dano
	return melhor


## Quando a linha ate Dalva fecha, mantenha o lado do ultimo desvio livre.
func contornar(f: Dictionary, alvo: float, livre: Callable) -> float:
	var passo: float = deg_to_rad(arco_sonda) * f.side / sondas_por_lado
	for i in range(1,sondas_por_lado+1):
		var a := alvo + i*passo
		if livre.call(f,cos(a)*distancia_sonda,sin(a)*distancia_sonda):
			return a
		a = alvo - i*passo
		if livre.call(f,cos(a)*distancia_sonda,sin(a)*distancia_sonda):
			f.side *= -1
			return a
	return alvo


func ferimento(vida: int, protegido_agora: bool, ocupado: bool) -> int:
	if protegido_agora or ocupado:
		return vida
	return maxi(0,vida-dano_golpe)


func nascer(f: Dictionary, arraia: bool, ordem: int, raio: float) -> void:
	f.raio = raio if raio > 0 else percepcao
	f.ray = arraia
	f.life = vida_arraia if arraia else vida_crosta
	f.does = "espera"
	f.wait = 400.0 + ordem * 300.0
	f.hit = false
	f.wake = false
	f.side = 1.0


# Interpolacao do percurso exportado entre duas amostras consecutivas.
func ronda(f: Dictionary, rota: Dictionary, dt: float) -> void:
	var n: int = rota.points.size()-1
	var ciclo := n*2 if rota.ping else n
	var fase: float = f.fase + dt*rota.rate
	f.fase = fase - int(fase/ciclo)*ciclo
	var t: float = ciclo-f.fase if f.fase > n else f.fase
	var i := mini(int(t),n-1)
	var a: Array = rota.points[i]
	var b: Array = rota.points[i+1]
	f.rx = a[0] + (b[0]-a[0])*(t-i)
	f.ry = a[1] + (b[1]-a[1])*(t-i)


func ferir(f: Dictionary, dano: int) -> void:
	f.alerta = false
	f.life = maxi(0,f.life-dano)
	f.does = "dor" if f.life > 0 else "morta"


func perseguir(f: Dictionary, dt: float, distancia: float, angulo: float, livre: bool, ms: float, fim: bool) -> void:
	f.alerta = false
	f.acertou = false
	f.passo = 0.0
	f.andar = false
	if f.does == "morta":
		return
	if f.does == "dor":
		if fim:
			f.does = "anda"
		return
	if f.does == "ataca":
		var golpe: Dictionary = marcas.golpes.arraia if f.ray else marcas.golpes.crosta
		f.alerta = ms < golpe.avanco
		if f.ray and ms >= golpe.avanco and ms < golpe.recolher and distancia > 0.56:
			f.passo = minf(distancia-0.56, velocidade_bote*dt)
		if not f.hit and ms >= golpe.impacto and (not f.ray or ms < golpe.fim):
			f.acertou = distancia < (alcance_bote if f.ray else alcance_golpe) and absf(angulo) < deg_to_rad(angulo_impacto) and livre
			f.hit = f.acertou or not f.ray
		if fim:
			f.does = "anda"
			f.wait = 900.0 if f.ray else 350.0
		return
	if f.does == "espera":
		if f.wake or (distancia < f.raio and livre):
			f.wait -= dt*1000.0
			if f.wait < 0:
				f.does = "anda"
				f.wait = 0.0
		return
	f.wait = maxf(0.0,f.wait-dt*1000.0)
	if distancia < (inicio_bote if f.ray else inicio_golpe) and f.wait == 0 and absf(angulo) < deg_to_rad(angulo_ataque) and livre:
		f.does = "ataca"
		f.alerta = true
		f.hit = false
		return
	if livre:
		f.side = 1.0
	f.andar = true
	if distancia > 0.8:
		f.passo = (passo_arraia if f.ray else passo_crosta) * dt
