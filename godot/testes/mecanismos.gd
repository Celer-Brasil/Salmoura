extends SceneTree

const Mecanismo = preload("res://jogo/mecanismo.gd")
const ROTAS := {
	"tubos": "0122333455678", "aneis": "02012102101202", "tanques": "01122012011220",
	"estrelas": "12302413", "rumo": "01210", "pedido": "000111000", "lastro": "035",
	"portao": "0011111", "recife": [1,2,3,7,11,15,14,10,9,13,12,8,4],
	"reles": "0135", "otica": "0123", "armario": "325", "guincho": "942", "socorro": "263",
	"cofre": "417", "canal": "352", "lacre": "684"
}


func _initialize() -> void:
	var dados: Dictionary = preload("res://jogo/torre.tres").dados()
	var jogo = preload("res://jogo/salmoura.tscn").instantiate()
	var erro: String = jogo.progressao.duplicate(true).configurar(dados)
	jogo.free()
	assert(erro.is_empty(),erro)
	for id in ROTAS:
		var m := Mecanismo.new(id, dados)
		var inicial := m.a.duplicate()
		var passos = ROTAS[id]
		for j in len(passos):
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
	print("OK: 17 mecanismos em GDScript, 80 combinacoes eletricas e opticas, desfazer e reiniciar")
	quit()
