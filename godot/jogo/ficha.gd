@tool
class_name FichaSalmoura
extends Resource
## Texto da prancha, combinacao e premio de um desafio da torre.
@export var titulo: String
@export var instrucao: String
## Apenas fechaduras de tres digitos. O armario usa a tabua de mares.
@export var codigo: String
## Mensagem depois de resolver. Os campos entre chaves acompanham as pistas.
@export_multiline var resposta: String
## Identificador no catalogo ou vazio para um desafio sem objeto.
@export var premio: String
