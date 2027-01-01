shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
uniform vec3 tinta;
uniform float raio;

void vertex() {
	vec4 p = MODELVIEW_MATRIX[3];
	p.z += 0.32;
	POSITION = PROJECTION_MATRIX * p;
	POSITION.xy += VERTEX.xy * 4.0 * raio / VIEWPORT_SIZE * POSITION.w;
}

void fragment() {
	vec2 uv = 2.0 * UV - 1.0;
	float luz = max(0.0,1.0 - dot(uv,uv));
	ALBEDO = tinta;
	ALPHA = luz*luz;
}
