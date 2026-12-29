extends Resource
## Decisoes de sessao e relogio comum ao Godot e ao CelerOS.
@export_group("Abertura")
@export_multiline var introducao := "O farol apagou há três noites. A capitania mandou você, Dalva Reis, mecânica, descobrir por quê.\nO bote raspou em algo duro ao entrar no galpão. Não era pedra. Era sal."
@export_range(0,2000,10,"suffix:ms") var entrada := 500
@export_group("Portas")
@export_range(0,2000,10,"suffix:ms") var fechar := 260
@export_range(0,2000,10,"suffix:ms") var intervalo := 260
@export_range(0,2000,10,"suffix:ms") var abrir := 320
@export_group("Desfecho")
@export_range(0,5000,10,"suffix:ms") var queda := 2300
@export_range(0,2000,10,"suffix:ms") var derrota := 500
@export_range(0,3000,10,"suffix:ms") var resgate := 900
@export_group("Imagem")
## Suaviza o primeiro e o ultimo quadro de cada escurecimento.
@export var suavizar := true


func selecionar(indice: int, confirmar: bool, salvo: bool, invalido: bool, voltar: bool) -> String:
	if confirmar:
		if voltar or indice == 0 or indice == 4:
			return "titulo"
		return "nova" if indice == 1 else ""
	if voltar:
		return ""
	if indice == 4:
		return "sair"
	if indice == 2:
		return "visita"
	if indice == 3:
		return "treino"
	if indice == 0 and salvo:
		return "continuar"
	if indice == 0 or indice == 1:
		return "confirmar" if salvo or invalido else "nova"
	return ""


## No treino as portas voltam ao titulo, mesmo com um exercicio pendente.
func acao_treino(porta: bool, limpo: bool, reles: bool, otica: bool) -> String:
	if porta:
		return "MENU"
	if not limpo or otica:
		return ""
	return "LENTE" if reles else "RELÉS"


func dica_treino(acao: String, completo: bool) -> String:
	if acao == "MENU":
		return "Sair do treino e voltar ao menu"
	if completo:
		return "Treino concluído   /   Use Sair ou uma porta"
	if acao == "RELÉS" or acao == "LENTE":
		return "Teste o mecanismo ou use uma porta para sair"
	return "Mire e dispare   /   Portas voltam ao menu"


func apos_resultado(modo: String, venceu: bool, controle: bool, sair: bool) -> String:
	if venceu or sair or not controle or modo in ["treino","visita"]:
		return "titulo"
	return "retomar"


func persistencia(modo: String, vida: int, fim: bool) -> String:
	if modo != "campanha" or vida <= 0:
		return ""
	return "apagar" if fim else "gravar"


func anterior(tela: String, via_bolsa: bool) -> String:
	if tela == "pistas":
		return "mapa"
	if tela == "bilhete" or (tela == "mapa" and via_bolsa):
		return "itens"
	return "jogo"


func resumo(modo: String, venceu: bool, vida: int, tempo: float, salas: int, criaturas: int) -> Dictionary:
	var r := {}
	r.venceu = venceu
	r.campanha = modo == "campanha"
	r.vida = vida
	r.tempo = int(tempo)
	r.salas = salas
	r.criaturas = criaturas
	return r


func paginas() -> Array:
	var linhas := []
	for linha in introducao.split("\n"):
		if linha != "":
			linhas.append(linha)
	return linhas


func iniciar(s: Dictionary, tipo: String) -> void:
	s.tipo = tipo
	s.tempo = 0.0
	s.ativo = true
	s.trocou = false
	s.espera = queda if tipo == "morte" else 0
	s.saida = fechar if tipo == "porta" else derrota if tipo == "morte" else resgate if tipo == "fim" else 0
	s.pausa = intervalo if tipo == "porta" else 0
	s.chegada = abrir if tipo == "porta" else entrada if tipo == "entrada" else 0
	s.brilho = 0.0 if tipo == "entrada" else 1.0


func curva(t: float) -> float:
	return t*t*(3.0-2.0*t) if suavizar else t


## A troca e emitida uma unica vez, sempre no preto, mesmo com um quadro longo.
func avancar(s: Dictionary, ms: float) -> String:
	if not s.ativo:
		return ""
	s.tempo += maxf(0.0,ms)
	var t: float = s.tempo - s.espera
	if t < 0.0:
		return ""
	if t < s.saida:
		s.brilho = 1.0 - curva(t / s.saida)
		return ""
	if t < s.saida + s.pausa:
		s.brilho = 0.0
		return ""
	if s.tipo == "porta" and not s.trocou:
		s.brilho = 0.0
		s.trocou = true
		return "trocar"
	t -= s.saida + s.pausa
	if t < s.chegada:
		s.brilho = curva(maxf(t,0.0) / s.chegada) if s.chegada > 0 else 0.0
		return ""
	s.ativo = false
	s.brilho = 1.0 if s.tipo in ["entrada","porta"] else 0.0
	return "concluir"
