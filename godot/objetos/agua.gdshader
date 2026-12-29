shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never;
uniform vec2 foco = vec2(0.0);
uniform float idade = 10.0;
varying vec2 ponto;

void vertex() {
	ponto = VERTEX.xz;
}

void fragment() {
	float d = distance(foco, ponto);
	float onda = cos((d - idade * 1.6) * 24.0) * exp(-abs(d - idade * 1.6) * 3.5 - idade * 0.65);
	float a = sin(20.0*ponto.y + sin(ponto.x*5.0+TIME) + TIME*1.7);
	float b = sin(28.0*ponto.y + ponto.x*2.0 - TIME*0.83);
	float brilho = smoothstep(1.35, 2.2, a+b+onda);
	float raio = length(ponto * vec2(0.75,1.0));
	float borda = 1.0 - smoothstep(2.0,3.1,raio);
	ALBEDO = mix(vec3(0.04,0.25,0.32), vec3(0.14,0.52,0.56), (a+b+2.0)*0.22);
	ALBEDO += vec3(0.63,0.84,0.78) * (brilho*0.45 + max(onda,0.0));
	ALPHA = borda * (0.74 + brilho*0.17);
}
