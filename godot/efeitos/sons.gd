@tool
extends Resource
## Banco comum da partida e dos ensaios de mecanismos.
const Sound = preload("res://addons/c3d_fixed/sfx.gd")

@export_group("Movimento")
@export var passo: Sound
@export var agua: Sound
@export var porta: Sound

@export_group("Combate")
@export var disparo: Sound
@export var impacto: Sound
@export var vazio: Sound
@export var golpe: Sound
@export var despertar: Sound
@export var pulso: Sound
@export var batidas: Sound
@export var folego: Sound
@export var rasgo: Sound

@export_group("Exploração")
@export var coleta: Sound
@export var cantil: Sound
@export var tecla: Sound
@export var recusa: Sound
@export var mecanismo: Sound

@export_group("Rádio")
@export var breve: Sound
@export var longo: Sound

const IDS := ["passo","agua","porta","disparo","impacto","vazio","golpe","despertar","pulso","batidas","coleta","cantil","tecla","recusa","mecanismo","breve","longo","folego","rasgo"]


func dados(erros: PackedStringArray) -> Dictionary:
	var banco := {}
	for id in IDS:
		var efeito := get(id) as Sound
		if not efeito:
			erros.append("Sons: falta o efeito " + id)
			continue
		banco[id] = efeito.describe(erros,id)
	# A placa tem uma voz. Evite que o impacto apague o disparo no mesmo quadro.
	if not banco.has("disparo") or not banco.has("impacto"):
		return banco
	var tiro: Dictionary = banco.disparo
	var alvo: Dictionary = banco.impacto
	if not tiro.enabled or not alvo.enabled:
		banco.acerto = tiro if tiro.enabled else alvo
	else:
		var par: Array = tiro.tones + alvo.tones
		var ms: int = tiro.ms + alvo.ms
		if par.size() > 24 or ms > 3000:
			erros.append("Sons: disparo e impacto juntos excedem 24 trechos ou 3000 ms")
		banco.acerto = {"tones":par, "ms":ms, "enabled":true,
			"priority":maxi(tiro.priority,alvo.priority),"protect":maxi(tiro.protect,tiro.ms+alvo.protect)}
	return banco


## Regras compiladas tambem para ES5.
func permitir(atual: int, decorrido: int, janela: int, proximo: int) -> bool:
	return decorrido >= janela or decorrido < 0 or proximo >= atual


func painel(id: String, op: int, erro: bool) -> String:
	if erro:
		return "recusa"
	if id=="dobre" and op>=0 and op<3:
		return ["impacto","tecla","breve"][op]
	if id=="velas" and op>=0:
		return "folego"
	if id=="lacres" and op>=0:
		return "vazio"
	if id == "pulso" and op >= 0:
		return "breve"
	if id == "pedido" and op >= 0:
		return "longo" if op == 1 else "breve"
	return "tecla"


func premio(id: String, sucesso: bool) -> String:
	if not sucesso:
		return "recusa"
	if id == "pulso":
		return "batidas"
	# No SOS o ultimo sinal ja confirma o envio.
	if id == "pedido":
		return ""
	if id == "reles" or id == "otica" or id == "luz" or id == "fim":
		return "mecanismo"
	return "coleta"
