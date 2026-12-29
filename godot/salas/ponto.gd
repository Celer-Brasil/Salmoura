@tool
extends "res://addons/c3d_fixed/target.gd"
## Ordem persistente para os itens ja recolhidos no salvamento.
@export var item: StringName
@export_range(1, 99) var quantidade := 1
@export var indice := -1

@export_group("Caderno")
## O nome do marcador e o identificador permanente no salvamento.
const Leitura = preload("res://jogo/leitura.gd")
@export var leitura: Leitura:
	set(valor):
		leitura = valor
		_changed()


func _get_configuration_warnings() -> PackedStringArray:
	var avisos := super._get_configuration_warnings()
	if leitura and (item or indice >= 0):
		avisos.append("Separe a leitura do item em dois pontos.")
	return avisos
