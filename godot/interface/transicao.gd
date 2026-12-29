extends ColorRect
## A sessao controla o tempo. A mascara cobre apenas o quadro 3D.
signal trocar
signal concluida(tipo: String)

var estado := {"ativo":false}
var fluxo: Resource
var ativa: bool:
	get:
		return estado.ativo


func iniciar(perfil: Resource, tipo: String) -> void:
	assert(not ativa)
	fluxo = perfil
	fluxo.iniciar(estado,tipo)
	color.a = 1.0 - estado.brilho
	show()


func avancar(dt: float) -> void:
	var evento: String = fluxo.avancar(estado,dt*1000.0)
	color.a = 1.0 - estado.brilho
	if evento == "trocar":
		trocar.emit()
	elif evento == "concluir":
		hide()
		concluida.emit(estado.tipo)
