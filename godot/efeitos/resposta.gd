@tool
extends Resource
## Curvas em milissegundos compartilhadas pelo Godot e pelo jogo na S31.
const Agua = preload("res://addons/c3d_fixed/water.gd")
@export_group("Sinalizador")
@export_range(20,500,1,"suffix:ms") var duracao_clarao := 90
@export_range(20,800,1,"suffix:ms") var duracao_impacto := 140
@export_color_no_alpha var impacto := Color("a05018")
@export_group("Lanterna do capacete")
@export_range(0,1,0.01) var forca_lanterna := 1.0
@export_range(4,40,1,"suffix:°") var cone_interno := 13
@export_range(6,50,1,"suffix:°") var cone_externo := 31
@export_range(2,25,0.5,"suffix:m") var alcance_lanterna := 11.0
@export_range(-40,20,1,"suffix:°") var inclinacao_lanterna := -15
## Distância do osso cabeca até a lente, para a frente e para cima.
@export var lente_lanterna := Vector2(0.16,0.14)
@export_range(0,1,0.01) var brilho_proximo := 0.27
@export_range(0,6,0.05,"suffix:m") var raio_proximo := 1.3
## Quanto o disparo clareia a sala inteira.
@export_range(0,1,0.01) var clarao_sala := 0.8
@export_group("Luz ambiente")
@export_range(700,8000,50,"suffix:ms") var periodo_farol := 3200
@export_range(0,1,0.01) var piso_farol := 0.38
@export_range(700,4000,50,"suffix:ms") var periodo_agua := 1450
@export_group("Ondas")
@export var agua: Agua
@export_range(0.001,1,0.001,"suffix:m") var nivel := 0.068
@export_range(100,2000,1,"suffix:ms") var duracao_onda := 650
@export_range(0.05,3,0.01) var escala_inicial := 0.43
@export_range(0.05,3,0.01) var escala_final := 1.6
@export_range(0.05,3,0.01) var escala_repouso := 0.75


func lanterna() -> Dictionary:
	return {"bone":"cabeca","power":forca_lanterna,"inner":cone_interno,"outer":cone_externo,"reach":alcance_lanterna,
		"pitch":inclinacao_lanterna,"ahead":lente_lanterna.x,"up":lente_lanterna.y,"glow":brilho_proximo,"radius":raio_proximo}


## Raio em pixels do reflexo na lente. Frente é 1 quando Dalva encara a câmera.
func ofuscar(frente: float) -> int:
	return 0 if frente < 0.25 else 8+int(28.0*(frente-0.25)/0.75)


## A sala inteira muda de tom no disparo. Um degrau so evita refazer a tela a cada quadro.
func estrobo(ms: float) -> float:
	return clarao_sala if ms < 0.6*duracao_clarao else 0.0


func pulso(ms: float) -> float:
	var t := clampf(ms / duracao_clarao,0.0,1.0)
	return 1.0-t*t


func pulsar(ms: float, agua_viva: bool) -> float:
	var periodo := periodo_agua if agua_viva else periodo_farol
	var t := 0.5+0.5*cos(ms*2.0*PI/periodo)
	if agua_viva:
		return 0.54+0.46*t
	return piso_farol+(1.0-piso_farol)*t*t*t


func progresso(ms: float) -> float:
	return clampf(ms / duracao_onda,0.0,1.0)


func escala(ms: float) -> float:
	return escala_inicial + (escala_final-escala_inicial)*progresso(ms)


func dados(erros: PackedStringArray) -> Dictionary:
	if not agua:
		erros.append("Sinalizador: falta o recurso Agua")
		return {}
	if duracao_clarao < 20 or duracao_clarao > 500 or duracao_impacto < 20 or duracao_impacto > 800:
		erros.append("Sinalizador: confira a duracao do clarao e do impacto")
	if duracao_onda < 100 or duracao_onda > 2000 or not (nivel >= 0.001 and nivel <= 1):
		erros.append("Agua: nivel ou duracao fora da faixa")
	if not (0.05 <= escala_inicial and escala_inicial <= escala_final and escala_final <= 3 and escala_repouso >= 0.05 and escala_repouso <= 3):
		erros.append("Agua: confira a ordem e o tamanho das ondas")
	if not (700<=periodo_farol and periodo_farol<=8000 and 700<=periodo_agua and periodo_agua<=4000 and 0<=piso_farol and piso_farol<=1):
		erros.append("Luz ambiente: confira os periodos e a energia minima")
	if not (cone_interno < cone_externo and cone_externo <= 50 and alcance_lanterna >= 2 and lente_lanterna.abs().x <= 1 and lente_lanterna.abs().y <= 1):
		erros.append("Lanterna: confira os cones, o alcance e a posicao da lente")
	return {"lanterna":lanterna(),"clarao_sala":clarao_sala,"periodo_farol":periodo_farol,"periodo_agua":periodo_agua,"piso_farol":piso_farol,
		"duracao_clarao":duracao_clarao,"duracao_impacto":duracao_impacto,"impacto":impacto.to_rgba32() >> 8,
		"duracao_onda":duracao_onda,"nivel":nivel,"escala_inicial":escala_inicial,"escala_final":escala_final,
		"escala_repouso":escala_repouso,"agua":agua.uniforms(erros),"impulso":agua.impulse}
