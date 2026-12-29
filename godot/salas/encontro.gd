@tool
extends "res://addons/c3d_fixed/encounter.gd"
## O setor dourado indica o início do ataque e o vermelho marca a área de impacto.
@export_enum("crosta", "arraia") var especie := "crosta":
	set(value):
		especie = value
		refresh()
@export var apos_item := -1
@export var mare_alta := false
@export_group("Último turno")
## O identificador salvo usa a sala e o nome deste marcador.
@export var cracha := ""
@export_multiline var recado := ""
@export_range(0,4) var cartuchos := 1


func c3d_encounter() -> Dictionary:
	# Ler o perfil atribuido na raiz salva sem instanciar o jogo no editor.
	var scene := load(ProjectSettings.get_setting("c3d_fixed/preview")) as PackedScene
	var state := scene.get_state()
	for i in state.get_node_property_count(0):
		if state.get_node_property_name(0,i) == &"acoes":
			var a = state.get_node_property_value(0,i)
			var ray := especie == "arraia"
			return {
				"radius": perception if perception > 0 else a.percepcao,
				"start": Vector2(a.inicio_bote if ray else a.inicio_golpe,a.angulo_ataque),
				"hit": Vector2(a.alcance_bote if ray else a.alcance_golpe,a.angulo_impacto),
			}
	return super.c3d_encounter()
