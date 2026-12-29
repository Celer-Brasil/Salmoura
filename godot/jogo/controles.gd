extends Resource
## Regras comuns ao InputEvent do Godot e ao Input.padState do CelerOS.
@export_group("Navegação")
## Ao ultrapassar este limite, avança um item.
@export_range(0.2,0.95,0.01) var ativar := 0.48
## O analógico precisa voltar até aqui antes de avançar mais um item.
@export_range(0.0,0.9,0.01) var repouso := 0.30
@export_group("Movimento")
@export_range(0.5,1.0,0.01) var passo_digital := 0.68
@export_group("Mira por toque")
## Um toque curto alterna a mira. Segurar e soltar sempre desativa.
@export_range(0,600,10,"suffix:ms") var toque_curto := 240
@export var travar_por_toque := true


func direcao(valor: float, anterior: int) -> int:
	if absf(valor) > ativar:
		return 1 if valor > 0 else -1
	if absf(valor) <= repouso or valor * anterior < 0:
		return 0
	return anterior


func ler_pad(s: Dictionary, b: Dictionary, agora: int, cruz: int, lx: float, ly: float) -> void:
	var inicio: int = agora ^ (agora & s.get("anterior",0))
	s.anterior = agora
	s.acao = (agora & b.acao) != 0
	s.mira = (agora & b.mira) != 0
	s.agir = (inicio & b.acao) != 0
	s.itens = (inicio & b.itens) != 0
	s.mapa = (inicio & b.mapa) != 0
	s.esquiva = (inicio & b.esquiva) != 0
	s.voltar = (inicio & b.voltar) != 0
	s.sair = (inicio & b.sair) != 0
	s.digital = 0.0
	if cruz != 0:
		lx = (1 if cruz & 2 else 0) - (1 if cruz & 8 else 0)
		ly = (1 if cruz & 4 else 0) - (1 if cruz & 1 else 0)
		s.digital = 1.0 if agora & b.voltar else passo_digital
	s.lx = lx
	s.ly = ly
	var ax := direcao(lx,s.get("ax",0))
	var ay := direcao(ly,s.get("ay",0))
	s.dx = ax if ax != s.get("ax",0) else 0
	s.dy = ay if ay != s.get("ay",0) else 0
	s.ax = ax
	s.ay = ay


func apontar(s: Dictionary, ms: int, dedo: bool, atirando: bool, botao: bool, permitido: bool) -> bool:
	if not permitido:
		s.fixa = false
		s.dedo = false
		return false
	if dedo and not s.get("dedo",false):
		s.inicio = ms
		s.fixa = travar_por_toque and not s.get("fixa",false)
	if (atirando and dedo) or (not dedo and s.get("dedo",false) and ms-s.inicio > toque_curto):
		s.fixa = false
	s.dedo = dedo
	return botao or dedo or s.get("fixa",false)
