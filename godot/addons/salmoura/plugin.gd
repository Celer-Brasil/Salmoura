@tool
extends EditorPlugin

const MENU := "Salmoura - Navegador de salas"
var janela: AcceptDialog


func _enter_tree() -> void:
	janela = preload("salas.gd").new()
	EditorInterface.get_base_control().add_child(janela)
	add_tool_menu_item(MENU, janela.abrir)


func _exit_tree() -> void:
	remove_tool_menu_item(MENU)
	janela.queue_free()
