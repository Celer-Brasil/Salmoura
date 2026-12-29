shader_type spatial;
render_mode cull_disabled;
uniform sampler2D tijolos : source_color, repeat_enable, filter_linear_mipmap;
void fragment() {
	ALBEDO = UV.y < -0.5 ? COLOR.rgb : texture(tijolos, vec2(UV.x, clamp(UV.y, 0.01, 0.99))).rgb;
	ROUGHNESS = 0.74;
	if (UV.y < -0.5 && COLOR.r > 0.95 && COLOR.g > 0.72) {
		EMISSION = vec3(1.0,0.68,0.31);
	}
}
