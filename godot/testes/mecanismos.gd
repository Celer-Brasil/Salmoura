extends SceneTree

const Mecanismo = preload("res://jogo/mecanismo.gd")
const ROTAS := {
	"dobre":[0,1,2,0], "velas":[0,2,4,7], "lacres":[3,4,2,5,0,1],
	"ondas":[0, 0, 0, 1, 2, 2, 2, 2],
	"fita":[2, 0, 3, 1, 3, 2],
	"sextante":[0, 4, 17],
	"orbita":[6, 8, 1, 7, 9, 2, 4, 13, 11, 5, 3, 10, 12],
	"mergulho":[4, 1, 5, 1, 2, 4],
	"cardume":[5, 13, 12, 14, 3, 1, 7, 5, 1, 9, 15, 13, 13, 5],
	"enxerto":[0, 3, 1, 0, 2, 1, 2, 3, 0, 2, 0, 2, 1, 0, 1, 0, 1, 3],
	"viveiro":[0, 7, 14, 16, 23],
	"malho":[0, 5, 1, 6, 2, 7],
	"liga":[0, 1, 2, 3, 3, 4, 5, 5],
	"carga":[21, 22, 17, 12, 11, 6, 7],
	"amarras":[0, 3, 2, 5, 4, 5],
	"cristais":[1,4,5,6,8,9,10,11,13,14], "mosaico":[7,4,1,2,5,4,1,0,3,4,7,8],
	"ecos":[], "pulso":[0,0,0],
	"tubos": "0122333455678", "aneis": "02012102101202", "tanques": "01122012011220",
	"estrelas": "12302413", "rumo": "01210", "pedido": "000111000", "lastro": "035",
	"portao": "0011111", "recife": [1,2,3,7,11,15,14,10,9,13,12,8,4],
	"reles": "0135", "otica": "0123", "armario": "325", "guincho": "942", "socorro": "263",
	"cofre": "417", "canal": "352", "lacre": "684"
}


## As provas do exportador acompanham a disposicao salva pelo autor.
static func solucao(id: String, dados: Dictionary):
	if id == "fita":
		return dados.correio.ciclos.fita.channels
	if id == "malho":
		var passos := []
		for i in 6:
			passos.append((dados.correio.ciclos.malho.channels[0]+5*i)%9)
		return passos
	if id == "sextante":
		return [dados.correio.boia]
	if id == "ondas":
		var passos := []
		for i in 3:
			for j in dados.correio.fases[i]:
				passos.append(i)
		return passos
	if id == "ecos":
		var canais := []
		var pares: Array = dados.sal.pares
		for i in pares.size():
			if pares.find(pares[i]) == i:
				canais.append(i)
				canais.append(pares.rfind(pares[i]))
		return canais
	if id == "armario":
		return dados.armario
	if id in dados.locks:
		return dados.locks[id][1]
	return ROTAS[id]


func _initialize() -> void:
	var dados: Dictionary = preload("res://jogo/torre.tres").dados()
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	var erro: String = jogo.progressao.duplicate(true).configurar(dados)
	jogo.free()
	assert(erro.is_empty(),erro)
	for id in ROTAS:
		var m := Mecanismo.new(id, dados)
		var inicial := m.a.duplicate()
		var passos = solucao(id,dados)
		for j in len(passos):
			if id == "pulso":
				m.avancar(dados.sal.alvos[j])
			var antes := m.a.duplicate()
			var origem := m.origem
			var usados := m.usados
			var ganhou := m.jogar(int(passos[j]))
			assert(ganhou == (j == len(passos)-1), "%s %d" % [id, j])
			m.desfazer()
			if origem >= 0:
				m.jogar(origem)
			assert(m.a == antes and m.usados == usados and m.origem == origem)
			assert(m.jogar(int(passos[j])) == ganhou)
		m.reiniciar()
		assert(m.a == inicial and m.historico.is_empty())
	var velas := Mecanismo.new("velas",dados)
	for i in 9:
		velas.reiniciar()
		var antes := velas.a.duplicate()
		velas.jogar(i)
		for j in 9:
			var delta := Vector2i(i%3,int(i/3.0))-Vector2i(j%3,int(j/3.0))
			assert((velas.a[j]!=antes[j])==(delta.length_squared()<=1))
	var lacres := Mecanismo.new("lacres",dados)
	lacres.jogar(2)
	assert(not lacres.jogar(5) and lacres.erro and lacres.historico.is_empty())
	lacres.jogar(1)
	assert(not lacres.jogar(2) and lacres.erro and lacres.historico.is_empty())
	for id in ["reles", "otica"]:
		var m := Mecanismo.new(id, dados)
		var solucoes := []
		for bits in 1 << m.quantidade:
			m.reiniciar()
			var ok := false
			for i in m.quantidade:
				if bits & (1 << i):
					ok = m.jogar(i)
			if ok:
				solucoes.append(bits)
		assert(solucoes == ([15] if id == "otica" else [43]))
	var ciclo := preload("res://addons/c3d_fixed/cycle.gd").new()
	var erros := PackedStringArray()
	ciclo.channels.assign([1,3,0])
	ciclo.weights.assign([1,2])
	assert(ciclo.describe(4,erros).is_empty() and erros.size()==1)
	ciclo.weights.append(1)
	assert(ciclo.describe(3,erros).is_empty() and erros.size()==2)
	var trilha := ciclo.describe(4,erros)
	var malho := Mecanismo.new("malho",dados)
	assert(malho.cycle_at(trilha,-1)==0 and malho.cycle_at(trilha,800)==3 and malho.cycle_at(trilha,2399)==3)
	malho.avancar(950)
	assert(malho.a[1]==2)
	assert(not malho.jogar(0) and malho.erro and not malho.historico)
	assert(not malho.jogar(2) and malho.usados==1)
	malho.desfazer()
	assert(malho.usados==0 and malho.a==[950,2])
	var caixa := Mecanismo.new("carga",dados)
	assert(not caixa.jogar(19) and not caixa.historico)
	var teste := Mecanismo.new("pulso",dados)
	var centro: int = dados.sal.alvos[0]
	var inicio: int = centro-dados.sal.janela
	var fim: int = centro+dados.sal.janela
	for t in [inicio-1,inicio,fim,fim+1,2400-centro,2400+inicio-1]:
		teste.reiniciar()
		teste.avancar(t)
		assert(not teste.jogar(0))
		assert(teste.usados == (1 if t in [inicio,fim,2400-centro] else 0))
	var placas := Mecanismo.new("mosaico",dados)
	assert(not placas.jogar(5) and placas.erro and placas.historico.is_empty())
	var pares := Mecanismo.new("ecos",dados)
	var ordem: Array = solucao("ecos",dados)
	for i in [0,ordem[2],ordem[4]]:
		pares.jogar(i)
	assert(pares.a==[ordem[4]] and pares.usados==0)
	pares.desfazer()
	assert(pares.a==[0,ordem[2]])
	print("OK: 36 mecanismos em GDScript, 80 combinacoes eletricas e opticas, desfazer e reiniciar")
	quit()
