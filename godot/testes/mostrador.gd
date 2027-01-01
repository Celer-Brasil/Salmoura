extends SceneTree
## Usa cada cena de sala e os mesmos desenhos da previa do editor.
const Painel = preload("res://interface/painel.tscn")


func _initialize() -> void:
	var arquivo := FileAccess.open(OS.get_cmdline_user_args()[0],FileAccess.WRITE)
	var hud = Painel.instantiate()
	var a = hud.arte
	a.layout = hud.exportar(hud.Author.new())
	a.pal = hud.paleta()
	# A limpeza da câmera não pode apagar o fim de TREINO SEM SALVAR.
	for nome in ["ALOJAMENTO", "TELÉGRAFO"]:
		var treino := {"treino":true,"ensaio":false,"visita":false,"resgate":false,"sala":nome,"camera":1,
			"mensagem":"teste","continuar":"","alerta":"","chegou":false,"desviou":false,"rota":""}
		a.comandos = []
		a.faixa(treino,{},true)
		var limite := 0
		for c in a.comandos:
			if c[0] == 4 and c[2] == 17:
				limite = c[1] + c[3].length()*16
			elif limite and c[0] == 3 and c[2] == 17:
				var metade: int = c[3].length()*8
				assert(c[1]-metade >= limite and c[1]+metade <= 864)
			elif limite and c[2] == 0:
				assert(c[1] >= limite)
		assert(limite > 0)
	var salas: Dictionary = preload("res://jogo/torre.tres").dados().rooms
	for nome in salas:
		hud.sala_previa = "res://salas/"+nome+".tscn"
		hud._previa()
		var sala: Dictionary = hud.dados
		for idx in sala.views.size():
			hud.camera_previa = idx+1
			for caso in 6:
				hud.situacao = caso
				hud.mostrar_teclas = caso%2==1
				a.comandos = []
				var s: Dictionary = hud._previa()
				s.ensaio = caso==5
				var radar: Array = a.comandos
				a.comandos = []
				var zona: Array = sala.views[idx].zone[0]
				var centro := [(zona[0]+zona[2])*0.5,(zona[1]+zona[3])*0.5]
				var dados := {"size":sala.size,"doors":sala.doors,"solids":sala.solids}
				a.painel(s,{},true)
				a.comandos.append_array(radar)
				var comandos: Array = a.comandos
				a.comandos = []
				if s.mensagem:
					a.leitura(s.mensagem)
				var linha := [1,dados,sala.views[idx].right,hud.rota_id,s,centro,sala.spots.values(),sala.foes,comandos,a.comandos]
				arquivo.store_line(JSON.stringify(linha,"",false,true))
			var b: Array = hud.b
			for j in 161:
				var x: float = j%23*sala.size[0]/22.0
				var y: float = floori(j/23.0)*sala.size[1]/6.0
				var v := Vector2.from_angle(j*0.13)
				var p: Array = a.manche(v.x,v.y,v.y,-v.x,b[2],b[3],j%2==0)
				arquivo.store_line(JSON.stringify([0,sala.size,sala.views[idx].right,x,y,a.projetar(b,x,y),v.x,v.y,j%2==0,p],"",false,true))
	hud.free()
	arquivo.close()
	print("OK: seis previas do painel e projecao do mapa em todas as cameras de ",salas.size()," salas")
	quit()
