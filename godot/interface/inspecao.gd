extends "res://addons/c3d_fixed/orbit.gd"


func configurar(c: Dictionary, mar: bool, tela: Array) -> void:
	if mar:
		iniciar(tela[2],tela[3],1.1,10.0,3.0,c.distancia_maquete,5.0,18.0,c.giro_maquete,c.sensibilidade,c.espera_onda)
	else:
		iniciar(tela[2],tela[3],-0.01,14.0,-85.0,c.distancia_objeto,0.64,1.4,c.giro_objeto,c.sensibilidade,c.espera_onda)
