extends SceneTree
## Percorre a campanha de sinais, os tempos exatos das pausas e os limites de toque.
var arquivo: FileAccess
var radio
var n := 0


func registrar(linha: Array) -> void:
	if arquivo:
		arquivo.store_line(JSON.stringify(linha,"",false,true))


func enviar(ms: int, op := -1, dx := 0, agir := false) -> void:
	var pintar: bool = radio.passo(ms,op,dx,agir)
	var comandos := []
	if pintar:
		radio.comandos = []
		radio.desenhar()
		comandos = radio.comandos
	registrar([1,ms,op,dx,agir,radio.s,radio.feixe(),comandos])
	n += 1


func escutar(t: Dictionary) -> void:
	for i in t.sequencia.size():
		assert(radio.s.fase=="pulso" and radio.s.luz==t.sequencia[i])
		enviar(t.pulso-1,2)
		assert(radio.s.luz==t.sequencia[i])
		enviar(1)
		assert(radio.s.fase=="pausa" and radio.s.luz==0)
		enviar(t.intervalo)
	assert(radio.s.fase=="responder")


func _initialize() -> void:
	executar.call_deferred()


func executar() -> void:
	var args := OS.get_cmdline_user_args()
	if args:
		arquivo = FileAccess.open(args[0],FileAccess.WRITE)
	var cena = preload("res://vigilia/vigilia.tscn").instantiate()
	root.add_child(cena)
	radio = cena.radio
	assert(radio.turnos.size()>=1)
	var erros := PackedStringArray()
	var falsa = cena.chamadas[0].duplicate(true)
	falsa.sequencia.assign([0,4])
	falsa.pulso = 10
	falsa.dados(erros)
	assert(erros.size()>=3)
	for x in range(0,1024,11):
		for y in range(0,600,11):
			registrar([0,x,y,radio.alvo(x,y)])
	assert(radio.alvo(30,364)==0 and radio.alvo(337,575)==0 and radio.alvo(338,576)==-1)
	var soma := 0
	for t in radio.turnos:
		enviar(5,-1,0,true)
		escutar(t)
		enviar(0,-3)
		escutar(t)
		enviar(0,t.sequencia[0]%3)
		assert(radio.s.fase=="erro" and radio.s.resgates==soma)
		enviar(1150)
		escutar(t)
		for i in t.sequencia.size():
			var op: int = t.sequencia[i]-1
			if i%2==0:
				enviar(0,op)
			else:
				for j in (op-radio.s.foco+3)%3:
					enviar(0,-1,1)
				enviar(0,-1,0,true)
		soma += t.pessoas
		assert(radio.s.resgates==soma)
		enviar(480)
		assert(radio.s.fase=="salvo")
		enviar(0,-3)
	assert(radio.s.fase=="fim" and radio.s.erros==radio.turnos.size() and radio.s.repeticoes==radio.turnos.size())
	enviar(0,-3)
	assert(radio.s.fase=="inicio" and not radio.s.resgates and not radio.s.erros)
	if arquivo:
		arquivo.close()
	cena.free()
	var titulo = preload("res://interface/abertura.tscn").instantiate()
	titulo.arquivo = "user://vigilia-teste-%d.json"%OS.get_process_id()
	root.add_child(titulo)
	await process_frame
	var costa = titulo.get_node("Panorama/Costa")
	assert(costa.boia)
	costa.atualizar(0,309,true)
	assert(costa.projetar(0.52).distance_to(Vector2(805,434))<1.0)
	var cam: Camera3D = titulo.get_node("Panorama/Ilheu/Cena/Camera")
	var farol = titulo.get_node("Panorama/Ilheu/Cena/Farol")
	var centro: Vector3 = farol.to_global(farol.get_node("Esqueleto").get_bone_global_rest(1).origin)
	var p: Vector2 = cam.unproject_position(centro)+titulo.get_node("Panorama/Ilheu").position
	assert(p.distance_to(titulo.get_node("Panorama").lente)<0.05)
	assert(titulo.menu.arte.alvo_menu(titulo.estado(),164,316)==-1)
	assert(titulo.menu.visible and not FileAccess.file_exists(titulo.arquivo))
	titulo.queue_free()
	await process_frame
	print("OK: Vigilia, ",n," entradas, ",soma," pessoas, erros, repeticao, projecao e retorno sem gravar")
	quit()
