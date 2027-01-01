extends SceneTree
## O mesmo roteiro alimenta o adaptador ES5 e a voz do firmware no PC.
const Audio = preload("res://jogo/audio.gd")


func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var out := FileAccess.open(args[0],FileAccess.WRITE)
	var cena = preload("res://jogo/salmoura.tscn").instantiate()
	var sons = cena.get_node("Efeitos").sons
	var erros := PackedStringArray()
	var banco: Dictionary = sons.dados(erros)
	assert(erros.is_empty() and banco.size()==20)
	var total := 0
	for primeiro in banco:
		var a: Dictionary = banco[primeiro]
		for segundo in banco:
			var b: Dictionary = banco[segundo]
			for habilitado in [true,false]:
				for t in [-10,0,maxi(0,a.protect-1),a.protect,a.protect+1,3000]:
					var livre: bool = not a.enabled or not habilitado or sons.permitir(a.priority,t,a.protect,b.priority)
					for op in [-3,0,1]:
						var id := "pedido" if t != 0 else ("reles" if op == 0 else "tanques")
						if t>0 and t<3000:
							id = ["dobre","velas","lacres"][t%3]
						if t==3000:
							id = "pulso"
						var toque: String = sons.painel(id,op,t<0)
						out.store_line(JSON.stringify([primeiro,segundo,t,habilitado,a.tones if a.enabled else [],
							b.tones if b.enabled and livre else [],id,op,toque,sons.premio(id,habilitado)]))
						total += 1
	out.close()
	if args.size()>1:
		var pcm := FileAccess.open(args[1], FileAccess.WRITE)
		pcm.store_32(banco.size())
		for id in banco:
			var cue := Audio.Banco.Sound.new()
			for t in banco[id].tones:
				cue.tones.append(Vector2i(t[0],t[1]))
			for rate in [16000,44100]:
				var data := cue.samples(rate)
				pcm.store_32(rate)
				pcm.store_32(cue.tones.size())
				for t in cue.tones:
					pcm.store_16(t.x)
					pcm.store_16(t.y)
				pcm.store_32(data.size())
				pcm.store_buffer(data)
		pcm.close()
	cena.free()
	print("OK: ",total," pares de sons, prioridade, recusa, radio e recompensas")
	quit()
