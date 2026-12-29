shader_type canvas_item;
uniform vec2 toque = vec2(-1.0);
uniform float idade = 99.0;
uniform vec2 lente = vec2(0.73,0.25);
uniform float horizonte = 0.515;
uniform vec2 sol = vec2(0.568,0.433);
uniform float alvo = -1.;
uniform bool turno = false;
uniform float segundos = 0.;
uniform float giro = 1.0;
uniform vec4 ceu : source_color;
uniform vec4 poente : source_color;
uniform vec4 mar : source_color;
uniform vec4 fundo : source_color;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.545);
}

float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f*f*(3.0-2.0*f);
	return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.0),f.x), f.y);
}

void fragment(){
	vec2 p = UV;
	vec2 ratio = vec2(1.707,1.0);
	float h = p.y-horizonte;
	vec2 sun = sol;
	float d = length((p-sun)*ratio);
	float mist = noise(vec2(5.0*p.x+0.025*segundos, p.y*25.0)) + 0.32*noise(vec2(p.x*12.0+0.06*segundos, p.y*71.0));
	vec3 sky = mix(ceu.rgb,poente.rgb,smoothstep(0.0,horizonte,p.y));
	sky += vec3(0.55,0.299,0.13)*exp(-d*6.0);
	sky = mix(sky,vec3(1.0,0.848,0.526),1.0-smoothstep(0.098,0.102,d));
	sky = mix(sky,vec3(0.175,0.23,0.31),smoothstep(0.61,1.24,mist)*0.66);
	float ridge = 0.012 + 0.062*noise(vec2(p.x*9.,6.))+0.018*noise(vec2(p.x*57.,3.));
	sky = mix(sky,vec3(0.246,0.276,0.339),smoothstep(-ridge,-ridge+0.003,h));
	vec2 ray = (p-lente)*ratio;
	float r = length(ray);
	float sweep = giro;
	float beam = 1.0-smoothstep(0.01,0.018+r*0.18,abs(ray.y+0.049*abs(ray.x)));
	if (!turno) sky += vec3(1.0,0.72,0.34)*(beam*0.56*smoothstep(0.0,0.3,ray.x*sweep*7.0)*exp(-r*2.4)+exp(-r*22.0)*0.77);
	if (h>0.) {
		float dist = length((p-toque)*ratio);
		float wave = sin(143.0*(dist-idade*0.27))*exp(-18.0*abs(dist-idade*0.27)-idade*1.45);
		vec2 sea = vec2((p.x-0.5)*5.0, 2.1)/(h+0.083);
		float rough = noise(sea + segundos*vec2(0.19,0.47)) + 0.52*noise(sea*3.5+segundos*vec2(0.2,1.3));
		float shine = smoothstep(0.75,1.34,rough+wave*0.4);
		sky = mix(mar.rgb,fundo.rgb,smoothstep(0.0,0.46,h));
		sky += vec3(0.15,0.29,0.274)*(shine+0.26*wave);
		sky += vec3(1.0,0.615,0.31)*exp(-abs(p.x-sun.x)*23.0)*(0.08+shine)*exp(-h*2.85);
	}
	if (alvo>=0.) {
		vec2 eixo = (vec2(alvo,414./600.)-lente)*ratio;
		float u = clamp(dot(ray,eixo)/dot(eixo,eixo),0.,1.);
		float dist = length(ray-eixo*u);
		sky += vec3(1.,0.77,0.35)*(1.-smoothstep(.003,.012+.052*u,dist))*.86;
	}
	float shade = 1.0-smoothstep(0.10,0.61,p.x);
	sky = mix(sky,vec3(0.018,0.049,0.07),0.88*shade);
	sky += (hash(FRAGCOORD.xy)-0.5)*0.018;
	COLOR = vec4(sky,1.0);
}
