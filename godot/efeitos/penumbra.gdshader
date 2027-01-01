shader_type spatial;
render_mode unshaded, cull_disabled, fog_disabled, shadows_disabled;

// A placa usa a mesma curva na exportacao, antes da paleta RGB565.
uniform sampler2D plate : source_color, filter_linear, repeat_disable;
uniform sampler2D distance_map : filter_nearest, repeat_disable;
uniform float penumbra : hint_range(0.0, 1.0) = 0.85;
uniform float energia = 1.0;
uniform float clarao = 0.0;
uniform float forca = 0.0;
uniform vec3 origem;
uniform vec3 frente = vec3(1.0, 0.0, 0.0);
uniform vec2 cone = vec2(0.23, 0.60);
uniform float queda = 0.0;
uniform float perda = 0.01;
uniform vec2 proximo;
// Retangulos no plano x, -z e altura estimada. Corpos guardam centro, raio e altura.
uniform int total_moveis = 0;
uniform vec4 moveis[32];
uniform float alturas[32];
uniform int total_corpos = 0;
uniform vec4 corpos[6];

float aberto(float inclinacao, float frente_m, float entrada, float altura) {
	if (entrada < 0.12 || entrada >= frente_m - 0.10) {
		return 1.0;
	}
	float coberto = ((altura - origem.y) / entrada - inclinacao) * frente_m;
	return clamp(1.0 - 4.0 * coberto, 0.0, 1.0);
}

float lanterna(vec3 p, vec3 n) {
	vec3 d = p - origem;
	float quadrado = dot(d, d);
	float face = max(0.0, -dot(d, n) / sqrt(quadrado + 0.01));
	float perto = max(0.0, 1.0 - quadrado / max(0.0001, proximo.y * proximo.y));
	float luz = proximo.x * perto * perto * (0.35 + 0.65 * face);
	luz += clarao * max(0.0, 1.0 - quadrado / 5.76) * (0.35 + 0.65 * face);
	vec2 f = vec2(frente.x, -frente.z);
	vec2 chao = vec2(d.x, -d.z);
	float ao_longo = dot(chao, f);
	if (forca <= 0.0 || ao_longo <= 0.05) {
		return min(1.0, luz);
	}
	float u = (chao.x * f.y - chao.y * f.x) / ao_longo;
	float v = d.y / ao_longo;
	float raio = u * u + (v - queda) * (v - queda);
	float k = clamp((cone.y * cone.y - raio) / (cone.y * cone.y - cone.x * cone.x), 0.0, 1.0);
	if (k <= 0.0) {
		return min(1.0, luz);
	}
	k *= forca * (0.30 + 0.70 * face) / (1.0 + quadrado * perda);
	vec2 o = vec2(origem.x, -origem.z);
	vec2 dir = f + vec2(f.y, -f.x) * u;
	vec2 inv = 1.0 / (dir + vec2(lessThan(abs(dir), vec2(0.00001))) * 0.00001);
	for (int i = 0; i < total_moveis; i++) {
		if (alturas[i] < 0.25) {
			continue;
		}
		vec2 a = (moveis[i].xy - o) * inv;
		vec2 b = (moveis[i].zw - o) * inv;
		float entra = max(min(a.x, b.x), min(a.y, b.y));
		float sai = min(max(a.x, b.x), max(a.y, b.y));
		if (entra < sai) {
			k *= aberto(v, ao_longo, entra, alturas[i]);
		}
	}
	for (int i = 0; i < total_corpos; i++) {
		vec2 c = corpos[i].xy - o;
		float t = dot(c, dir) / (1.0 + u * u);
		float fora = length(c - dir * t);
		if (t > 0.0) {
			k *= mix(aberto(v, ao_longo, t, corpos[i].w), 1.0, smoothstep(corpos[i].z * 0.8, corpos[i].z * 1.2, fora));
		}
	}
	return min(1.0, luz + k);
}

void vertex() {
	POSITION = vec4(VERTEX.xy, 1.0, 1.0);
}

void fragment() {
	// Preservar a profundidade da C3D para oclusao de personagens e objetos.
	float z = texture(distance_map, SCREEN_UV).r;
	vec4 clip = PROJECTION_MATRIX * vec4(0.0, 0.0, -max(z, 0.4), 1.0);
	float depth = clip.z / clip.w;
	if (CLIP_SPACE_FAR < 0.0) {
		depth = depth * 0.5 + 0.5;
	}
	DEPTH = clamp(depth, 0.000001, 1.0);
	// No Compatibility a placa ja chega e sai nos valores do painel, como na C3D.
	vec3 cor = texture(plate, SCREEN_UV).rgb;
	vec2 uv = 2.0 * SCREEN_UV - 1.0;
	float borda = smoothstep(0.12, 1.72, dot(uv, uv));
	float lampada = smoothstep(0.48, 0.97, max(max(cor.r, cor.g), cor.b));
	float cinza = dot(cor, vec3(0.26, 0.62, 0.12));
	vec3 frio = mix(cor, vec3(cinza), 0.33) * vec3(0.44, 0.63, 0.82);
	vec3 sombra = frio * (1.0 - 0.58 * borda) + vec3(0.0, 0.012, 0.025);
	vec3 noite = mix(cor, sombra, penumbra * (1.0 - lampada));
	noite *= mix(energia, 1.0, 0.55 * lampada);
	vec3 facho = cor * 1.12 / sqrt(cinza + 0.05) * vec3(1.16, 1.05, 0.86) + vec3(0.050, 0.043, 0.030);
	// O Compatibility inverte Y na projecao de alguns alvos. O modulo vale nos dois casos.
	vec3 vista = vec3(uv.x / abs(PROJECTION_MATRIX[0][0]), -uv.y / abs(PROJECTION_MATRIX[1][1]), -1.0) * z;
	vec3 mundo = (INV_VIEW_MATRIX * vec4(vista, 1.0)).xyz;
	vec3 normal = normalize(cross(dFdx(mundo), dFdy(mundo)));
	normal *= sign(dot(normal, CAMERA_POSITION_WORLD - mundo));
	vec3 final = mix(noite, min(vec3(1.0), max(noite, facho)), lanterna(mundo, normal));
	ALBEDO = final;
}
