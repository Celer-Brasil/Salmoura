extends Node
## Toque as camadas do PC ou confira o limite de uma voz da S31 durante a partida.
const Banco = preload("res://efeitos/sons.gd")
@export var sons: Banco = preload("res://efeitos/sons.tres")
@export_range(-60,0,1,"suffix:dB") var volume_db := -8.0
@export var monitor_s31 := false
@export var barramento: StringName = &"Master"
signal tocou(id: String)
var canais: Array[AudioStreamPlayer] = []
var amostras := {}
var banco := {}
var indice := 0
var anterior := 0
var prioridade := 0
var janela := 0


func _ready() -> void:
	var erros := PackedStringArray()
	if sons:
		banco = sons.dados(erros)
	else:
		erros.append("Atribua um banco de sons")
	if erros:
		push_error("\n".join(erros))
		banco.clear()
		return
	for i in (1 if monitor_s31 else 5):
		var canal := AudioStreamPlayer.new()
		canal.bus = barramento
		canais.append(canal)
		add_child(canal)
	if AudioServer.get_driver_name() != "Dummy":
		for id in banco:
			if banco[id].enabled:
				amostras[id] = sintetizar(id)


func sintetizar(id: String) -> AudioStreamWAV:
	if id != "acerto":
		return sons.get(id).stream(monitor_s31)
	var par := Banco.Sound.new()
	for trecho in banco.acerto.tones:
		par.tones.append(Vector2i(trecho[0],trecho[1]))
	return par.stream(true)


func painel(id: String, op: int, erro: bool) -> void:
	if sons:
		tocar(sons.painel(id,op,erro))


func premio(id: String, sucesso: bool) -> void:
	if sons:
		tocar(sons.premio(id,sucesso))


func tocar(id: String) -> void:
	if not banco.has(id) or not banco[id].enabled:
		return
	if monitor_s31:
		var agora := Time.get_ticks_msec()
		var som: Dictionary = banco[id]
		if not sons.permitir(prioridade,agora-anterior,janela,som.priority):
			return
		anterior = agora
		prioridade = som.priority
		janela = som.protect
	elif id == "acerto":
		tocar("disparo")
		tocar("impacto")
		return
	tocou.emit(id)
	if not amostras.has(id):
		return
	var canal := canais[indice]
	indice = (indice+1)%canais.size()
	canal.stream = amostras[id]
	canal.volume_db = volume_db
	canal.play()
