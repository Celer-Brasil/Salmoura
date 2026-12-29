@tool
extends "res://addons/c3d_fixed/cue_track.gd"
## Uma transmissao do comboio. Cada pulso identifica uma embarcacao da esquerda para a direita.
@export var hora := "20h00":
	set(value):
		hora = value
		emit_changed()
@export_multiline var pedido := "":
	set(value):
		pedido = value
		emit_changed()
@export_multiline var retorno := "":
	set(value):
		retorno = value
		emit_changed()
@export_range(1,30,1) var pessoas := 1:
	set(value):
		pessoas = value
		emit_changed()


func dados(erros: PackedStringArray) -> Dictionary:
	var d := describe(3,8,erros)
	if hora.length()>6 or hora.is_empty() or pessoas<1 or pessoas>30:
		erros.append(resource_name+": confira horario e numero de pessoas")
	for texto in [pedido,retorno]:
		if texto.is_empty() or texto.length()>77 or texto.contains("\n"):
			erros.append(resource_name+": use uma frase de ate 77 letras por mensagem")
		for i in texto.length():
			if texto.unicode_at(i)<32 or texto.unicode_at(i)>255:
				erros.append(resource_name+": use apenas letras Latin-1 no radio")
				break
	d.hora = hora
	d.pedido = pedido
	d.retorno = retorno
	d.pessoas = pessoas
	return d
