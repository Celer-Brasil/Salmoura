@tool
extends Resource
## Textos e apresentacao dos objetos. O bilhete e as mares pertencem a Progressao.

@export_group("Abertura")
@export var titulo := "SALMOURA"
@export var local := "ILHÉU RASO  /  INVERNO DE 1963"
@export var subtitulo := "ESTAÇÃO DE MARÉS"
@export var autoria := "Uma história de Dalva Reis"

@export_group("Pertences")
@export var nomes: Dictionary[String,String] = {
	"sinalizador":"Sinalizador", "cartuchos":"Cartuchos", "cantil":"Cantil de água doce",
	"bilhete":"Bilhete do Anselmo", "chave":"Chave de latão", "fusivel":"Fusível de vidro",
	"cobre":"Chave de cobre", "ferro":"Chave de ferro", "vidro":"Chave verde",
	"torre":"Chave branca", "resgate":"Chave de socorro", "volante":"Volante", "farol":"Ilhéu Raso"
}
@export var descricoes: Dictionary[String,String] = {
	"sinalizador":"Pistola de sinais. Queima sal como papel.",
	"cartuchos":"Munição do sinalizador.",
	"cantil":"Lava o sal da pele. Use para recuperar vigor.",
	"resgate":"Para o baú ao lado dos beliches no alojamento.",
	"cobre":"Porta oeste do arquivo. Leva à sala de cartas.",
	"ferro":"Abre a porta das bombas, no fundo da oficina.",
	"vidro":"Abre a porta da vigia, junto ao rádio.",
	"torre":"Destranca a lanterna no alto da torre.",
	"volante":"Roda de válvula para os tanques da casa de bombas.",
	"chave":"Plaqueta gasta da casa de máquinas.",
	"fusivel":"Trinta ampères. Serve no painel do gerador.",
	"farol":"Lembrança da noite em que o farol voltou a girar."
}
## Excecoes ao nome do arquivo em objetos/.
@export var modelos: Dictionary[String,String] = {"resgate":"chave"}

@export_group("Inspecao 3D")
@export_range(0,90,1) var giro_objeto := 26.0
@export_range(0,90,1) var giro_maquete := 14.0
@export_range(0.1,3,0.05) var sensibilidade := 1.0
@export_range(150,1500,10) var espera_onda := 350
@export_range(0.8,1.6,0.01) var focal := 1.25
@export_range(0.64,1.4,0.01) var distancia_objeto := 0.79
@export_range(5,18,0.1) var distancia_maquete := 8.4


func dados() -> Dictionary:
	var resultado := {}
	for prop in get_property_list():
		if prop.usage & PROPERTY_USAGE_SCRIPT_VARIABLE and prop.usage & PROPERTY_USAGE_STORAGE:
			resultado[prop.name] = get(prop.name)
	return resultado
