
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
function gd_soltar(m,_s){
_s.base=false;
_s.virando=false;
_s.correndo=false;
_s.guiado=false;
_s.wx=0.0;
_s.wy=0.0;
}
function gd_intensidade(m,_x,_y,_digital){var _comprimento;
_comprimento=Math.sqrt(((_x*_x)+(_y*_y)));
if((_comprimento<=m.zona_morta)){
return 0.0;
}
return ((_digital>0.0)?_digital:Math.min(1.0,_comprimento));
}
function gd_chegar(m,_s,_x,_y,_angulo){var _comprimento,_eixo;
gd_soltar(m,_s);
if((gd_intensidade(m,_x,_y,0.0)===0.0)){
return;
}
_comprimento=Math.sqrt(((_x*_x)+(_y*_y)));
_s.ux=(_x/_comprimento);
_s.uy=(_y/_comprimento);
_eixo=(_angulo+Math.atan2(_y,_x));
_s.base=true;
_s.rx=Math.cos(_eixo);
_s.ry=Math.sin(_eixo);
_s.wx=Math.cos(_angulo);
_s.wy=Math.sin(_angulo);
}
function gd_orientar(m,_s,_x,_y,_raio,_rx,_ry,_ms){var _angulo,_comprimento,_limite,_mudou,_passo,_tx,_ty;
if((_raio<=0.0)){
gd_soltar(m,_s);
return;
}
_comprimento=Math.sqrt(((_rx*_rx)+(_ry*_ry)));
if((_comprimento<1e-05)){
gd_soltar(m,_s);
return;
}
_rx=(_rx/_comprimento);
_ry=(_ry/_comprimento);
_mudou=(_s.base&&((Math.abs((_s.rx-_rx))>1e-05)||(Math.abs((_s.ry-_ry))>1e-05)));
if((_mudou&&(((_x*_s.ux)+(_y*_s.uy))<m.troca_rumo))){
_mudou=false;
_s.virando=true;
}
if((!_mudou)){
_s.rx=_rx;
_s.ry=_ry;
_s.ux=_x;
_s.uy=_y;
_s.base=true;
}
_tx=((_s.rx*_x)+(_s.ry*_y));
_ty=((_s.ry*_x)-(_s.rx*_y));
if(_s.virando){
_angulo=Math.atan2(((_s.wx*_ty)-(_s.wy*_tx)),((_s.wx*_tx)+(_s.wy*_ty)));
_limite=((Math.PI*_ms)/m.tempo_corte);
if((Math.abs(_angulo)<=_limite)){
_s.virando=false;
}else{
_passo=((_angulo<0.0)?(-_limite):_limite);
_tx=((_s.wx*Math.cos(_passo))-(_s.wy*Math.sin(_passo)));
_ty=((_s.wx*Math.sin(_passo))+(_s.wy*Math.cos(_passo)));
}
}
_s.wx=_tx;
_s.wy=_ty;
_s.guiado=(_mudou||_s.virando);
_s.correndo=(_raio>=(_s.correndo?m.fim_corrida:m.inicio_corrida));
}
function gd_velocidade(m,_raio,_correndo,_mira,_vida){var _v;
if((_raio<=0)){
return 0.0;
}
_v=(_mira?m.passo_mira:(_correndo?m.corrida:(m.passo_minimo+(m.ganho_passo*_raio))));
return ((_vida<=m.vigor_baixo)?(_v*m.fator_ferida):_v);
}
function gd_girar(m,_atual,_alvo,_graus,_dt){var _delta,_maximo;
_delta=Math.atan2(Math.sin((_alvo-_atual)),Math.cos((_alvo-_atual)));
_maximo=((_graus*(Math.PI/180))*_dt);
return (_atual+Math.max((-_maximo),Math.min(_delta,_maximo)));
}
function gd_postura(m,_mira,_andando,_correndo,_relativo){
if((!_andando)){
return (_mira?"mira":"parada");
}
if((!_mira)){
return (_correndo?"corre":"anda");
}
if((Math.abs(_relativo)<(Math.PI*0.25))){
return "avanca";
}
if((Math.abs(_relativo)>(Math.PI*0.75))){
return "cobertura";
}
return ((_relativo>0)?"ladoE":"ladoD");
}
function gd_contato(m,_s,_clipe,_fase,_moveu){var _antes,_ciclo,_pe,_t;
_antes=((_s.clipe===_clipe)?_s.fase:(-1));
_s.fase=_fase;
_s.clipe=_clipe;
if(((!_moveu)||(!gdHas(m.marcas.passos,_clipe)))){
return [];
}
_ciclo=m.marcas.passos[_clipe];
for(var idx1=0;idx1<["peD","peE"].length;idx1++){_pe=["peD","peE"][idx1];{
_t=_ciclo.times[_pe];
if((((_t>_antes)&&(_t<=_fase))||((_fase<_antes)&&((_t>_antes)||(_t<=_fase))))){
return _ciclo.anchors[_pe];
}
}}
return [];
}
function gd_preparar_esquiva(m,_s){
_s.tempo=m.duracao_esquiva;
_s.pronta=0.0;
}
function gd_rumo_esquiva(m,_x,_y,_angulo,_recuo_x,_recuo_y){
if((((_x*_x)+(_y*_y))>1e-10)){
return Math.atan2(_y,_x);
}
if((((_recuo_x*_recuo_x)+(_recuo_y*_recuo_y))>1e-10)){
return Math.atan2(_recuo_y,_recuo_x);
}
return (_angulo+Math.PI);
}
function gd_esquivar(m,_s,_agora,_angulo){
if(((_agora<_s.pronta)||(_s.tempo<m.duracao_esquiva))){
return false;
}
_s.dx=Math.cos(_angulo);
_s.dy=Math.sin(_angulo);
_s.tempo=0.0;
_s.pronta=(_agora+m.recarga);
return true;
}
function gd_deslizar(m,_s,_ms){var _antes,_depois;
if((_s.tempo>=m.duracao_esquiva)){
return 0.0;
}
_antes=(1.0-(Number(_s.tempo)/m.duracao_esquiva));
_s.tempo=Math.min(m.duracao_esquiva,(_s.tempo+_ms));
_depois=(1.0-(Number(_s.tempo)/m.duracao_esquiva));
return (m.distancia_esquiva*((_antes*_antes)-(_depois*_depois)));
}
function gd_protegido(m,_s){
return ((_s.tempo<m.duracao_esquiva)&&(_s.tempo<=m.protecao));
}
function gd_carga(m,_s,_agora){
return (12-Math.ceil(((Math.max(0.0,(_s.pronta-_agora))*12.0)/m.recarga)));
}
function gd_gatilho(m,_s,_agora,_pressionou,_alvo,_municao){
if((!_alvo)){
_s.ate=(-1.0);
return false;
}
if(_pressionou){
_s.ate=(_agora+m.antecipar_tiro);
}
if(((_agora>_s.ate)||(_agora<_s.pronto))){
return false;
}
_s.ate=(-1.0);
if((_municao>0)){
_s.pronto=(_agora+m.intervalo_tiro);
}
return true;
}
function gd_dano_tiro(m,_frente,_lateral){
if(((_frente<0)||(Math.abs(_lateral)>(m.largura_tiro+(_frente*m.abertura_tiro))))){
return 0;
}
return ((_frente<m.queima_roupa)?m.dano_perto:m.dano_longe);
}
function gd_selecionar(m,_s,_total,_tiro,_angulo,_medir,_livre){var _c,_d,_dano,_i,_limite,_melhor,_sen;
_melhor=(-1);
_limite=0.0;
_c=(_tiro?Math.cos(_angulo):0.0);
_sen=(_tiro?Math.sin(_angulo):0.0);
_s.dano=0;
for(_i=0;_i<_total;_i++){
if((!_medir(_i,_s))){
continue;
}
_d=((_s.dx*_s.dx)+(_s.dy*_s.dy));
if(((m.alcance_mira>0.0)&&(_d>(m.alcance_mira*m.alcance_mira)))){
continue;
}
_dano=0;
if(_tiro){
_d=((_s.dx*_c)+(_s.dy*_sen));
_dano=gd_dano_tiro(m,_d,((_c*_s.dy)-(_sen*_s.dx)));
if((_dano===0)){
continue;
}
}
if((((_melhor<0)||(_d<_limite))&&_livre(_i))){
_melhor=_i;
_limite=_d;
_s.dano=_dano;
}
}
return _melhor;
}
function gd_contornar(m,_f,_alvo,_livre){var _a,_i,_passo;
_passo=(((m.arco_sonda*(Math.PI/180))*_f.side)/m.sondas_por_lado);
for(_i=1;_i<(m.sondas_por_lado+1);_i++){
_a=(_alvo+(_i*_passo));
if(_livre(_f,(Math.cos(_a)*m.distancia_sonda),(Math.sin(_a)*m.distancia_sonda))){
return _a;
}
_a=(_alvo-(_i*_passo));
if(_livre(_f,(Math.cos(_a)*m.distancia_sonda),(Math.sin(_a)*m.distancia_sonda))){
_f.side=(_f.side*(-1));
return _a;
}
}
return _alvo;
}
function gd_ferimento(m,_vida,_protegido_agora,_ocupado){
if((_protegido_agora||_ocupado)){
return _vida;
}
return Math.max(0,(_vida-m.dano_golpe));
}
function gd_nascer(m,_f,_arraia,_ordem,_raio){
_f.raio=((_raio>0)?_raio:m.percepcao);
_f.ray=_arraia;
_f.life=(_arraia?m.vida_arraia:m.vida_crosta);
_f.does="espera";
_f.wait=(400.0+(_ordem*300.0));
_f.hit=false;
_f.wake=false;
_f.side=1.0;
}
function gd_ronda(m,_f,_rota,_dt){var _a,_b,_ciclo,_fase,_i,_n,_t;
_n=(_rota.points.length-1);
_ciclo=(_rota.ping?(_n*2):_n);
_fase=(_f.fase+(_dt*_rota.rate));
_f.fase=(_fase-(gdInt((_fase/_ciclo))*_ciclo));
_t=((_f.fase>_n)?(_ciclo-_f.fase):_f.fase);
_i=Math.min(gdInt(_t),(_n-1));
_a=_rota.points[_i];
_b=_rota.points[(_i+1)];
_f.rx=(_a[0]+((_b[0]-_a[0])*(_t-_i)));
_f.ry=(_a[1]+((_b[1]-_a[1])*(_t-_i)));
}
function gd_ferir(m,_f,_dano){
_f.alerta=false;
_f.life=Math.max(0,(_f.life-_dano));
_f.does=((_f.life>0)?"dor":"morta");
}
function gd_perseguir(m,_f,_dt,_distancia,_angulo,_livre,_ms,_fim){var _golpe;
_f.alerta=false;
_f.acertou=false;
_f.passo=0.0;
_f.andar=false;
if((_f.does==="morta")){
return;
}
if((_f.does==="dor")){
if(_fim){
_f.does="anda";
}
return;
}
if((_f.does==="ataca")){
_golpe=(_f.ray?m.marcas.golpes.arraia:m.marcas.golpes.crosta);
_f.alerta=(_ms<_golpe.avanco);
if((_f.ray&&(_ms>=_golpe.avanco)&&(_ms<_golpe.recolher)&&(_distancia>0.56))){
_f.passo=Math.min((_distancia-0.56),(m.velocidade_bote*_dt));
}
if(((!_f.hit)&&(_ms>=_golpe.impacto)&&((!_f.ray)||(_ms<_golpe.fim)))){
_f.acertou=((_distancia<(_f.ray?m.alcance_bote:m.alcance_golpe))&&(Math.abs(_angulo)<(m.angulo_impacto*(Math.PI/180)))&&_livre);
_f.hit=(_f.acertou||(!_f.ray));
}
if(_fim){
_f.does="anda";
_f.wait=(_f.ray?900.0:350.0);
}
return;
}
if((_f.does==="espera")){
if((_f.wake||((_distancia<_f.raio)&&_livre))){
_f.wait=(_f.wait-(_dt*1000.0));
if((_f.wait<0)){
_f.does="anda";
_f.wait=0.0;
}
}
return;
}
_f.wait=Math.max(0.0,(_f.wait-(_dt*1000.0)));
if(((_distancia<(_f.ray?m.inicio_bote:m.inicio_golpe))&&(_f.wait===0)&&(Math.abs(_angulo)<(m.angulo_ataque*(Math.PI/180)))&&_livre)){
_f.does="ataca";
_f.alerta=true;
_f.hit=false;
return;
}
if(_livre){
_f.side=1.0;
}
_f.andar=true;
if((_distancia>0.8)){
_f.passo=((_f.ray?m.passo_arraia:m.passo_crosta)*_dt);
}
}
var perfil={"zona_morta":0.16,"inicio_corrida":0.87,"fim_corrida":0.77,"troca_rumo":0.75,"tempo_corte":120,"corrida":2.75,"passo_minimo":0.46,"ganho_passo":1.36,"passo_mira":1.18,"giro":1080,"vigor_baixo":25,"fator_ferida":0.72,"distancia_esquiva":1.32,"duracao_esquiva":300,"protecao":200,"recarga":1800,"alcance_mira":0.0,"intervalo_tiro":420,"antecipar_tiro":145,"queima_roupa":1.6,"dano_perto":2,"dano_longe":1,"largura_tiro":0.34,"abertura_tiro":0.045,"vida_crosta":3,"vida_arraia":2,"passo_crosta":0.62,"passo_arraia":1.12,"percepcao":4.2,"giro_criatura":110,"inicio_golpe":0.98,"inicio_bote":2.1,"distancia_sonda":1.1,"arco_sonda":150,"sondas_por_lado":5,"angulo_ataque":35,"angulo_impacto":60,"velocidade_bote":4.8,"alcance_bote":0.86,"alcance_golpe":1.25,"dano_golpe":22,"recuo":0.25,"marcas":{"passos":{"anda":{"duration":1000.0,"loop":true,"times":{"peE":400,"peD":900},"anchors":{"peE":[0.179,0.121],"peD":[0.17500000000000002,-0.12]}},"corre":{"duration":666.6666666666666,"loop":true,"times":{"peE":267,"peD":600},"anchors":{"peE":[0.195,0.121],"peD":[0.195,-0.121]}},"avanca":{"duration":933.3333333333334,"loop":true,"times":{"peE":400,"peD":867},"anchors":{"peE":[0.12,0.133],"peD":[0.17300000000000001,-0.049]}},"cobertura":{"duration":933.3333333333334,"loop":true,"times":{"peE":333,"peD":800},"anchors":{"peE":[-0.211,0.038],"peD":[-0.159,-0.14400000000000002]}},"ladoD":{"duration":866.6666666666667,"loop":true,"times":{"peD":400,"peE":833},"anchors":{"peD":[0.081,-0.29],"peE":[-0.082,0.28800000000000003]}},"ladoE":{"duration":866.6666666666667,"loop":true,"times":{"peE":400,"peD":833},"anchors":{"peE":[-0.082,0.29],"peD":[0.081,-0.289]}},"recua":{"duration":1066.6666666666667,"loop":true,"times":{"peE":267,"peD":800},"anchors":{"peE":[-0.176,0.082],"peD":[-0.176,-0.082]}}},"golpes":{"crosta":{"avanco":550,"impacto":561},"arraia":{"avanco":550,"impacto":561,"recolher":870,"fim":940}}}};
module.exports={perfil:perfil,soltar:gd_soltar,intensidade:gd_intensidade,chegar:gd_chegar,orientar:gd_orientar,velocidade:gd_velocidade,girar:gd_girar,postura:gd_postura,contato:gd_contato,preparar_esquiva:gd_preparar_esquiva,rumo_esquiva:gd_rumo_esquiva,esquivar:gd_esquivar,deslizar:gd_deslizar,protegido:gd_protegido,carga:gd_carga,gatilho:gd_gatilho,dano_tiro:gd_dano_tiro,selecionar:gd_selecionar,contornar:gd_contornar,ferimento:gd_ferimento,nascer:gd_nascer,ronda:gd_ronda,ferir:gd_ferir,perseguir:gd_perseguir};
function gd_direcao(m,_valor,_anterior){
if((Math.abs(_valor)>m.ativar)){
return ((_valor>0)?1:(-1));
}
if(((Math.abs(_valor)<=m.repouso)||((_valor*_anterior)<0))){
return 0;
}
return _anterior;
}
function gd_ler_pad(m,_s,_b,_agora,_cruz,_lx,_ly){var _ax,_ay,_inicio;
_inicio=(_agora^(_agora&gdGet(_s,"anterior",0)));
_s.anterior=_agora;
_s.acao=((_agora&_b.acao)!==0);
_s.mira=((_agora&_b.mira)!==0);
_s.agir=((_inicio&_b.acao)!==0);
_s.itens=((_inicio&_b.itens)!==0);
_s.mapa=((_inicio&_b.mapa)!==0);
_s.esquiva=((_inicio&_b.esquiva)!==0);
_s.voltar=((_inicio&_b.voltar)!==0);
_s.sair=((_inicio&_b.sair)!==0);
_s.digital=0.0;
if((_cruz!==0)){
_lx=(((_cruz&2)?1:0)-((_cruz&8)?1:0));
_ly=(((_cruz&4)?1:0)-((_cruz&1)?1:0));
_s.digital=((_agora&_b.voltar)?1.0:m.passo_digital);
}
_s.lx=_lx;
_s.ly=_ly;
_ax=gd_direcao(m,_lx,gdGet(_s,"ax",0));
_ay=gd_direcao(m,_ly,gdGet(_s,"ay",0));
_s.dx=((_ax!==gdGet(_s,"ax",0))?_ax:0);
_s.dy=((_ay!==gdGet(_s,"ay",0))?_ay:0);
_s.ax=_ax;
_s.ay=_ay;
}
function gd_apontar(m,_s,_ms,_dedo,_atirando,_botao,_permitido){
if((!_permitido)){
_s.fixa=false;
_s.dedo=false;
return false;
}
if((_dedo&&(!gdGet(_s,"dedo",false)))){
_s.inicio=_ms;
_s.fixa=(m.travar_por_toque&&(!gdGet(_s,"fixa",false)));
}
if(((_atirando&&_dedo)||((!_dedo)&&gdGet(_s,"dedo",false)&&((_ms-_s.inicio)>m.toque_curto)))){
_s.fixa=false;
}
_s.dedo=_dedo;
return (_botao||_dedo||gdGet(_s,"fixa",false));
}
module.exports.entrada={perfil:{"ativar":0.48,"repouso":0.3,"passo_digital":0.68,"toque_curto":240,"travar_por_toque":true},botoes:{"acao":1,"mira":160,"esquiva":16,"itens":520,"mapa":4,"voltar":2,"sair":256},ler_pad:gd_ler_pad,apontar:gd_apontar};
// Conversao de unidades e entradas da C3D. As decisoes vem de acoes.gd.
function create() {
    var s = {};
    function reset() { gd_soltar(perfil,s); }
    reset();
    function read(pad,x,y,digital) {
        var radius = gd_intensidade(perfil,x,y,digital || 0);
        if (!radius) return;
        var length = Math.sqrt(x*x+y*y);
        pad.x = x*radius/length; pad.y = y*radius/length;
        pad.radius = radius; pad.on = true;
    }
    function arrive(pad,yaw) {
        gd_chegar(perfil,s,pad.on ? pad.x : 0,pad.on ? pad.y : 0,yaw);
    }
    function update(pad,view,ms) {
        if (!pad.on) { reset(); return; }
        gd_orientar(perfil,s,pad.x/pad.radius,pad.y/pad.radius,pad.radius,view.right[0],view.right[1],ms);
        pad.wx = s.wx; pad.wy = s.wy; pad.guided = s.guiado; pad.run = s.correndo;
    }
    return {read:read,update:update,reset:reset,arrive:arrive};
}

function createDodge() {
    var s = {};
    gd_preparar_esquiva(perfil,s);
    function move(ms,advance) {
        var d = gd_deslizar(perfil,s,ms);
        if (d <= 0) return false;
        var n = Math.ceil(d/.18);
        for (var i=0;i<n;i++) advance(s.dx*d/n,s.dy*d/n);
        return true;
    }
    return {start:function(now,angle) {return gd_esquivar(perfil,s,now,angle);}, move:move,
        safe:function() {return gd_protegido(perfil,s);},
        active:function() {return s.tempo < perfil.duracao_esquiva;},
        charge:function(now) {return gd_carga(perfil,s,now);}
    };
}
module.exports.create = create;
module.exports.createDodge = createDodge;
