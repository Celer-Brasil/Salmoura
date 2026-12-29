@tool
extends Node2D
## Mesma fase de 16 bits, projecao e silhuetas da abertura nativa em panorama.h.
const TINTA := Color("081829")
const VOLTA := TAU / 65536.0
var relogio := 0.0
var horizonte := 309
var boia := true
var olho := Vector2.ZERO
var altura := 0.0


func atualizar(ms: float, linha: int, livre: bool) -> void:
	relogio = ms
	horizonte = linha
	boia = livre
	olho = Vector2(0.21*sin(3*ms*VOLTA),1.38+0.024*sin(6*ms*VOLTA))
	altura = 0.055*sin(ms*24*VOLTA)
	queue_redraw()


func ruido(n: int) -> int:
	var v := ((n^(n>>16))*0x7feb352d)&0xffffffff
	return v^(v>>15)


func projetar(z: float, raio := 0.0, fatia := 0) -> Vector2:
	var angulo := (19600+fatia*2731)*VOLTA
	var escala := 690.0/(4.76+raio*cos(angulo))
	return Vector2(512,horizonte)+Vector2(2.02-raio*sin(angulo)-olho.x,olho.y-z-altura)*escala


func faixa(z: float, topo: float, r: float, raio: float, sol: Color, sombra: Color) -> void:
	var a := projetar(z,r)
	var b := projetar(topo,raio)
	for i in range(1,13):
		var c := projetar(z,r,i)
		var d := projetar(topo,raio,i)
		var cor := sol.lerp(sombra,minf(1,i*i*3/256.0))
		draw_primitive(PackedVector2Array([a,b,d,c]),PackedColorArray([cor]),PackedVector2Array())
		a = c
		b = d


func _draw() -> void:
	for i in 106:
		var n := ruido(1082+i)
		var pos := Vector2(n%1024,(n>>11)%165)
		draw_rect(Rect2(pos,Vector2.ONE*(1 if i%4 else 2)),Color("6b6d82") if i%3 else Color("c6c6c6"))
	for i in 7:
		var pos := Vector2(478+i*33+50*sin((relogio*2+i*352)*VOLTA),81+ruido(i+21)%75)
		var dy := 7*sin((relogio*36+i*2150)*VOLTA)
		for lado in [-1,1]:
			draw_primitive(PackedVector2Array([pos,pos+Vector2(7*lado,-4),pos+Vector2(15*lado,dy)]),
				PackedColorArray([TINTA]),PackedVector2Array())
	if not boia:
		return
	faixa(0,0.14,0.16,0.18,Color("e65529"),Color("7b0029"))
	faixa(0.14,0.23,0.18,0.11,Color("ffefa5"),Color("94966b"))
	faixa(0.23,0.43,0.11,0.047,Color("f76921"),Color("940029"))
	var luz := projetar(0.52)
	draw_rect(Rect2(luz-Vector2(3,0),Vector2(6,16)),TINTA)
	draw_circle(luz,4,Color("fffbbe"),true,-1,true)
