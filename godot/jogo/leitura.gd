@tool
class_name LeituraSalmoura
extends Resource
## Cada paragrafo vira uma tela ao ler. O caderno reune todos na mesma folha.
@export var titulo: String
@export_multiline var texto: String
## Uma colecao completa acrescenta o epilogo da torre ao resgate.
@export var postal := false


func paginas() -> Array:
	var lista := [titulo.strip_edges()]
	for linha in texto.split("\n",false):
		if not linha.strip_edges().is_empty():
			lista.append(linha.strip_edges())
	return lista
