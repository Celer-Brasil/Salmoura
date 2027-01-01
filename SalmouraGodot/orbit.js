
function gdEq(a,b) {
    if(a===b) return true;
    if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length) return false;
    for(var i=0;i<a.length;i++) if(!gdEq(a[i],b[i])) return false;
    return true;
}
function gdFind(a,b) {
    for(var i=0;i<a.length;i++) if(gdEq(a[i],b)) return i;
    return -1;
}
function gdHas(a,b) {
    if(Array.isArray(a)) return gdFind(a,b)>=0;
    if(typeof a==="string") return a.indexOf(b)>=0;
    return Object.prototype.hasOwnProperty.call(a,b);
}
function gdErase(a,b) { var i=gdFind(a,b); if(i>=0) a.splice(i,1); }
function gdGet(a,k,b) { return Object.prototype.hasOwnProperty.call(a,k)?a[k]:b; }
function gdAdd(a,b) { return Array.isArray(a)?[a[0]+b[0],a[1]+b[1]]:a+b; }
function gdMul(a,b) { return Array.isArray(a)?[a[0]*b,a[1]*b]:a*b; }
function gdInside(x,y,w,h,p) { return p[0]>=x&&p[1]>=y&&p[0]<x+w&&p[1]<y+h; }
function gdInt(x) { return x<0?Math.ceil(x):Math.floor(x); }

var gdConst={};
function gd_iniciar(m,_w,_h,_foco,_angulo,_piso,_raio,_a,_b,_giro,_sensibilidade,_ms){
m.largura=Number(_w);
m.altura=Number(_h);
m.azimute=(-90.0);
m.inclinacao=_angulo;
m.alvo=_foco;
m.minimo=_piso;
m.perto=_a;
m.longe=_b;
m.distancia=_raio;
m.velocidade=_giro;
m.ganho=_sensibilidade;
m.espera=_ms;
m.anterior=[];
m.origem=[];
m.intervalo=0.0;
m.duracao=0.0;
m.arraste=false;
m.ativou=false;
}
function gd_zoom(m,_fator){
m.distancia=Math.max(m.perto,Math.min(m.longe,(m.distancia*_fator)));
}
function gd_atualizar(m,_pontos,_ms){var _d,_dx,_dy,_mesmo,_n,_segurar,_u,_v;
_segurar=false;
_n=Math.min(2,_pontos.length);
_mesmo=((m.anterior.length===_n)&&(_n>0)&&(_pontos[0][0]===m.anterior[0][0])&&((_n===1)||(_pontos[1][0]===m.anterior[1][0])));
if((_n===0)){
if((m.anterior.length===0)){
m.azimute=(m.azimute+((m.velocidade*_ms)/1000.0));
}
}else{
if((_n===2)){
m.arraste=true;
_dx=(_pontos[0][1]-_pontos[1][1]);
_dy=(_pontos[0][2]-_pontos[1][2]);
_d=Math.sqrt(((_dx*_dx)+(_dy*_dy)));
if((_mesmo&&(m.intervalo>=8.0)&&(_d>=8.0))){
gd_zoom(m,(m.intervalo/_d));
}
m.intervalo=_d;
}else{
if((!_mesmo)){
m.origem=_pontos[0];
m.arraste=(m.anterior.length>0);
m.duracao=0.0;
m.ativou=false;
}else{
m.duracao=(m.duracao+_ms);
_u=(_pontos[0][1]-m.origem[1]);
_v=(_pontos[0][2]-m.origem[2]);
if((((_u*_u)+(_v*_v))>64)){
m.arraste=true;
}
if(m.arraste){
m.azimute=(m.azimute-((((_pontos[0][1]-m.anterior[0][1])*180.0)*m.ganho)/m.largura));
m.inclinacao=(m.inclinacao+((((_pontos[0][2]-m.anterior[0][2])*120.0)*m.ganho)/m.altura));
}else{
if(((!m.ativou)&&(m.duracao>=m.espera))){
m.ativou=true;
_segurar=true;
}
}
}
}
}
m.anterior=_pontos;
m.azimute=(m.azimute-(gdInt((m.azimute/360.0))*360.0));
m.inclinacao=Math.max(m.minimo,Math.min(85.0,m.inclinacao));
return _segurar;
}
function gd_posicao(m){var _rad,_raio;
_rad=0.017453292519943295;
_raio=(m.distancia*Math.cos((m.inclinacao*_rad)));
return [(Math.cos((m.azimute*_rad))*_raio),(Math.sin((m.azimute*_rad))*_raio),(m.alvo+(Math.sin((m.inclinacao*_rad))*m.distancia))];
}
function gd_configurar(m,_c,_mar,_tela){
if(_mar){
gd_iniciar(m,_tela[2],_tela[3],1.1,10.0,3.0,_c.distancia_maquete,5.0,18.0,_c.giro_maquete,_c.sensibilidade,_c.espera_onda);
}else{
gd_iniciar(m,_tela[2],_tela[3],(-0.01),14.0,(-85.0),_c.distancia_objeto,0.64,1.4,_c.giro_objeto,_c.sensibilidade,_c.espera_onda);
}
}
module.exports = function orbit(sea,scene,onHold,catalog,b) {
    var o={}, target=[0,0,0];
    gd_configurar(o,catalog,sea,[b.x,b.y,b.w,b.h]);
    target[2]=o.alvo;
    return {update:function(points,ms) {
        var fingers=[],i,p;
        for (i=0;i<points.length && i<2;i++) {
            p=points[i]; fingers.push([p.id,p.x,p.y]);
        }
        var held=gd_atualizar(o,fingers,ms);
        scene.camera(gd_posicao(o),target,catalog.focal);
        if (held && sea) onHold(points[0].x,points[0].y);
    }};
};
