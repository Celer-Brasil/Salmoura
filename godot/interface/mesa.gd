extends Control
## A campanha hospeda a mesma cena que se testa com F6.
signal resolvido(id: String)
signal fechou
signal pulso(id: String, op: int, erro: bool)
signal recusou(dica: String)
const Desafio = preload("desafio.gd")
const Regra = preload("res://jogo/mecanismo.gd")
var prancha: Desafio
var regra: Regra


func abrir(id: String, config: Dictionary) -> void:
	if prancha:
		remove_child(prancha)
		prancha.queue_free()
	prancha = (load("res://interface/desafios/%s.tscn" % id) as PackedScene).instantiate()
	regra = Regra.new(id,config)
	prancha.regra = regra
	prancha.pulso.connect(pulso.emit)
	prancha.resolvido.connect(func(nome: String):
		hide()
		resolvido.emit(nome))
	prancha.fechou.connect(func():
		hide()
		if regra.segredo and regra.erro:
			recusou.emit("Não abriu. "+regra.instrucao)
		fechou.emit())
	add_child(prancha)
	prancha.atualizar()
	show()


func tecla(k: int) -> void:
	prancha.tecla(k)


func tocar(p: Vector2) -> void:
	prancha.tocar(p)
