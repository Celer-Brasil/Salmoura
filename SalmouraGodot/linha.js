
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
function gd_caixa(m,_x,_y,_w,_h,_raio,_cor){
m.comandos.push([0,_x,_y,_w,_h,_raio,_cor]);
}
function gd_disco(m,_x,_y,_r,_cor){
m.comandos.push([1,_x,_y,_r,_cor]);
}
function gd_anel(m,_x,_y,_r,_cor){
m.comandos.push([6,_x,_y,_r,_cor]);
}
function gd_traco(m,_x,_y,_u,_v,_esp,_cor){
m.comandos.push([2,_x,_y,_u,_v,_esp,_cor]);
}
function gd_texto(m,_x,_y,_s,_tamanho,_cor){
m.comandos.push([3,_x,_y,_s,_tamanho,_cor]);
}
function gd_legenda(m,_x,_y,_s,_tamanho,_cor){
m.comandos.push([4,_x,_y,_s,_tamanho,_cor]);
}
function gd_triangulo(m,_x,_y,_u,_v,_a,_b,_cor){
m.comandos.push([5,_x,_y,_u,_v,_a,_b,_cor]);
}
function gd_circular(m,_p,_zona){var _dx,_dy;
_dx=(_p.px-(_zona[0]*100));
_dy=(_p.py-(_zona[1]*100));
return (((_dx*_dx)+(_dy*_dy))<=((_zona[2]*_zona[2])*10000));
}
function gd_integrar(m,_p,_vento,_gravidade,_corpos){var _b,_ox,_oy;
_p.vx=Math.max((-950),Math.min(950,(_p.vx+_vento)));
_p.vy=Math.min(950,(_p.vy+_gravidade));
_ox=_p.px;
_oy=_p.py;
_p.px=(_p.px+_p.vx);
_p.py=(_p.py+_p.vy);
for(var idx1=0;idx1<_corpos.length;idx1++){_b=_corpos[idx1];{
if(((_p.px<_b[0])||(_p.px>_b[2])||(_p.py<_b[1])||(_p.py>_b[3]))){
continue;
}
if((!_b[4])){
return (-1);
}
if(((_oy<_b[1])||(_oy>_b[3]))){
_p.py=((_oy<_b[1])?(_b[1]-1):(_b[3]+1));
_p.vy=gdInt((((-_p.vy)*_b[4])*0.01));
}else{
if(((_ox<_b[0])||(_ox>_b[2]))){
_p.px=((_ox<_b[0])?(_b[0]-1):(_b[2]+1));
_p.vx=gdInt((((-_p.vx)*_b[4])*0.01));
}else{
return (-1);
}
}
return 1;
}}
return 0;
}
function gd_iniciar(m,_i){
m.s={"i":_i,"vidas":0,"selos":0,"tiros":0,"cartas":[],"folha":0};
gd_preparar(m);
}
function gd_origem(m){var _d;
_d=m.rotas[m.s.i];
return {"px":(_d.cais[0]*100),"py":(_d.cais[1]*100),"vx":m.s.forca,"vy":(-m.s.altura)};
}
function gd_preparar(m){
m.s.forca=(m.resgate?425:500);
m.s.altura=500;
m.s.fase="mira";
m.s.resto=0;
m.s.tempo=0;
m.s.som="";
m.s.marca=false;
m.s.trilha=[];
m.s.saltos=0;
m.s.p=gd_origem(m);
}
function gd_alvo(m,_x,_y){var _i,_u;
if(((_x>=18)&&(_x<=147)&&(_y>=12)&&(_y<72))){
return (-2);
}
if(((_y<518)||(_y>588))){
return 0;
}
if(((_x>=730)&&(_x<=1004))){
return 5;
}
if(((!m.resgate)&&(m.s.fase==="salvo")&&(!m.s.marca)&&(_x>=22)&&(_x<=320))){
return 1;
}
if((m.s.fase==="fim")){
return (((_x>=22)&&(_x<=102))?1:(((_x>=566)&&(_x<=646))?2:0));
}
for(_i=0;_i<2;_i++){
_u=(_x-(_i*350));
if(((_u>=22)&&(_u<100))){
return (1+(2*_i));
}
if(((_u>=262)&&(_u<340))){
return (2+(2*_i));
}
}
return 0;
}
function gd_terminar(m,_acertou){
if(_acertou){
m.s.vidas=(m.s.vidas+m.rotas[m.s.i].pessoas);
if(m.s.marca){
m.s.selos=(m.s.selos+1);
m.s.cartas.push(m.s.i);
}
m.s.fase="salvo";
m.s.som="mecanismo";
}else{
m.s.fase="erro";
m.s.som="recusa";
}
}
function gd_voar(m){var _batida,_d,_p;
_d=m.rotas[m.s.i];
_p=m.s.p;
_batida=gd_integrar(m,_p,_d.vento,_d.gravidade,_d.corpos);
m.s.tempo=(m.s.tempo+1);
if(((m.s.tempo%5)===0)){
m.s.trilha.push([gdInt((_p.px*0.01)),gdInt((_p.py*0.01))]);
if((m.s.trilha.length>10)){
m.s.trilha.shift();
}
}
if(((_batida<0)||(_p.py<8200)||(_p.py>=45000)||(_p.px>101000)||(_p.px<1400)||(m.s.tempo>=350))){
gd_terminar(m,false);
return;
}
if(_batida){
m.s.saltos=(m.s.saltos+1);
m.s.som="tecla";
}
if(((!m.resgate)&&(!m.s.marca)&&gd_circular(m,_p,_d.selo))){
m.s.marca=true;
m.s.som="coleta";
}
if(gd_circular(m,_p,_d.barco)){
gd_terminar(m,true);
}
}
function gd_passo(m,_ms,_op){
m.s.som="";
if((m.s.fase==="voo")){
m.s.resto=(m.s.resto+Math.min(_ms,100));
while(((m.s.resto>=10)&&(m.s.fase==="voo"))){
m.s.resto=(m.s.resto-10);
gd_voar(m);
}
return true;
}
if((_op<1)){
return false;
}
if(((!m.resgate)&&(m.s.fase==="salvo")&&(!m.s.marca)&&(_op===1))){
m.s.vidas=(m.s.vidas-m.rotas[m.s.i].pessoas);
gd_preparar(m);
return true;
}
if(((m.s.fase==="fim")&&m.s.selos&&((_op===1)||(_op===2)))){
m.s.folha=(((m.s.folha+m.s.selos)+((_op===2)?1:(-1)))%m.s.selos);
m.s.som="tecla";
return true;
}
if(((m.s.fase==="salvo")||(m.s.fase==="fim"))){
if((_op!==5)){
return false;
}
if((m.s.fase==="fim")){
gd_iniciar(m,0);
}else{
if(((m.s.i+1)===m.rotas.length)){
m.s.fase="fim";
}else{
m.s.i=(m.s.i+1);
gd_preparar(m);
}
}
return true;
}
m.s.fase="mira";
m.s.marca=false;
m.s.saltos=0;
m.s.tempo=0;
m.s.resto=0;
(m.s.trilha.length=0);
m.s.forca=Math.max(300,Math.min(800,(m.s.forca+(25*(gdInt((_op===2))-gdInt((_op===1)))))));
m.s.altura=Math.max(250,Math.min(700,(m.s.altura+(25*(gdInt((_op===4))-gdInt((_op===3)))))));
m.s.p=gd_origem(m);
m.s.som="tecla";
if((_op===5)){
m.s.tiros=(m.s.tiros+1);
m.s.fase="voo";
m.s.som="breve";
}
return true;
}
function gd_mistura(m,_a,_b,_peso){var _g,_r,_v;
_r=((((_a>>11)*(32-_peso))+((_b>>11)*_peso))>>5);
_g=(((((_a>>5)&63)*(32-_peso))+(((_b>>5)&63)*_peso))>>5);
_v=((((_a&31)*(32-_peso))+((_b&31)*_peso))>>5);
return (((_r<<11)|(_g<<5))|_v);
}
function gd_costa(m,_d,_px,_py){var _b,_borda,_brilho,_dist,_fundo,_h,_i,_j,_l,_orla,_sol,_t,_topo,_u,_w,_x;
_topo=[2280,2148,8425][_d.turno];
_orla=[11218,6668,58287][_d.turno];
for(_i=0;_i<16;_i++){
gd_caixa(m,0,(80+(_i*22)),1024,22,0,gd_mistura(m,_topo,_orla,(_i*2)));
}
if(((m.s.fase==="voo")&&(_py<380))){
_fundo=gd_mistura(m,_topo,_orla,Math.max(0,Math.min(30,gdInt(((_py-80)/11.0)))));
for(_i=0;_i<4;_i++){
gd_disco(m,_px,_py,gdInt((_d.raio*(0.48-(_i*0.105)))),gd_mistura(m,_fundo,_d.cor,gdInt((_d.energia*(18+(_i*22))))));
}
}
for(_i=0;_i<28;_i++){
gd_caixa(m,(((_i*383)+37)%1023),(92+((_i*67)%159)),(2+(_i%2)),(2+(_i%2)),0,m.pal.gelo);
}
_sol=[65360,46875,65363][_d.turno];
gd_disco(m,855,174,64,gd_mistura(m,_topo,_sol,7));
gd_disco(m,855,174,50,gd_mistura(m,_topo,_sol,13));
gd_disco(m,855,174,41,_sol);
for(_i=0;_i<5;_i++){
gd_caixa(m,(733+(_i*24)),(186+(_i*14)),(158-(_i*21)),3,1,gd_mistura(m,_topo,_orla,(13+_i)));
}
for(_i=0;_i<11;_i++){
_x=(_i*104);
gd_triangulo(m,(_x-95),429,_x,((327+((_i*37)%53))+((_i*13)%32)),(_x+160),428,gd_mistura(m,_topo,_orla,(11+(_i%3))));
gd_triangulo(m,(_x-42),430,(_x+43),(361+((_i*31)%59)),(_x+127),430,_topo);
}
gd_caixa(m,0,428,1024,42,0,2376);
for(_i=0;_i<22;_i++){
gd_caixa(m,((_i*149)%975),(430+((_i*17)%34)),(15+((_i%5)*8)),2,1,_orla);
}
for(_i=0;_i<4;_i++){
gd_caixa(m,(815+(_i*6)),(431+(_i*8)),(85-(_i*15)),3,1,_sol);
}
if((_py>255)){
for(_i=0;_i<4;_i++){
gd_caixa(m,((_px-27)+(_i*4)),(431+(_i*7)),(54-(_i*8)),2,1,gd_mistura(m,_topo,_d.cor,(27-(_i*5))));
}
}
for(var idx2=0;idx2<_d.corpos.length;idx2++){_b=_d.corpos[idx2];{
_l=gdInt((_b[0]*0.01));
_t=gdInt((_b[1]*0.01));
_w=(gdInt((_b[2]*0.01))-_l);
_h=(gdInt((_b[3]*0.01))-_t);
_dist=(Math.abs((_px-Math.max(_l,Math.min((_l+_w),_px))))+Math.abs((_py-Math.max(_t,Math.min((_t+_h),_py)))));
_brilho=Math.max(0,gdInt(((_d.raio-_dist)*_d.energia)));
gd_caixa(m,_l,_t,_w,_h,0,gd_mistura(m,m.pal.fundo,_d.cor,_brilho));
gd_triangulo(m,_l,_t,(_l+_w),_t,_l,(_t+_h),gd_mistura(m,m.pal.painel,_d.cor,_brilho));
_borda=(_b[4]?m.pal.ouro:m.pal.cinza);
gd_caixa(m,_l,_t,_w,5,0,_borda);
gd_caixa(m,_l,((_t+_h)-5),_w,5,0,_borda);
if(_b[4]){
for(_j=0;_j<7;_j++){
_u=(_l+gdInt(((_w*(_j+0.2))/7.0)));
gd_traco(m,_u,(_t+18),(_u+6),(_t+9),3,_borda);
}
}
}}
}
function gd_posto(m,_d){var _i,_mastro,_r,_tinta,_x,_y;
_x=_d.cais[0];
_y=_d.cais[1];
gd_caixa(m,0,(_y+21),(_x+51),(442-_y),2,m.pal.fundo);
gd_caixa(m,0,(_y+16),(_x+53),8,1,m.pal.cinza);
for(_i=0;_i<4;_i++){
gd_caixa(m,(9+(_i*38)),(_y+28),7,(435-_y),2,m.pal.borda);
}
gd_caixa(m,(_x-42),(_y-55),28,71,2,m.pal.papel);
gd_caixa(m,(_x-42),(_y-37),28,24,0,m.pal.aviso);
gd_caixa(m,(_x-47),(_y-75),38,22,3,m.pal.fundo);
gd_caixa(m,(_x-43),(_y-71),30,12,1,m.pal.ouro);
gd_triangulo(m,(_x-51),(_y-75),(_x-28),(_y-94),(_x-5),(_y-75),m.pal.aviso);
gd_traco(m,(_x-12),(_y+14),(_x+12),(_y+14),7,m.pal.ouro);
gd_traco(m,_x,(_y+14),_x,_y,9,m.pal.papel);
_x=_d.barco[0];
_y=_d.barco[1];
_r=_d.barco[2];
_mastro=_y;
_y=384;
_tinta=((m.s.fase==="salvo")?m.pal.ouro:26613);
gd_caixa(m,(_x-28),(_y+19),56,21,2,m.pal.papel);
gd_caixa(m,(_x-36),(_y+14),72,7,2,m.pal.fundo);
for(_i=0;_i<3;_i++){
gd_caixa(m,((_x-22)+(16*_i)),(_y+24),12,9,1,m.pal.ouro);
}
gd_triangulo(m,(_x-68),(_y+36),(_x-47),(_y+58),(_x+47),(_y+58),m.pal.fundo);
gd_triangulo(m,(_x-68),(_y+36),(_x+47),(_y+58),(_x+65),(_y+36),m.pal.fundo);
gd_caixa(m,(_x-65),(_y+36),130,5,1,_tinta);
gd_traco(m,(_x+40),(_y+35),(_x+40),(_mastro-33),4,m.pal.fundo);
gd_traco(m,(_x+40),_mastro,_x,_mastro,3,m.pal.fundo);
gd_triangulo(m,(_x+40),(_mastro-32),(_x+68),(_mastro-23),(_x+40),(_mastro-14),m.pal.aviso);
for(_i=0;_i<3;_i++){
gd_caixa(m,((_x-50)+(_i*10)),((_y+61)+(_i*5)),(104-(20*_i)),2,1,m.pal.agua);
}
_y=_mastro;
gd_anel(m,_x,_y,_r,_tinta);
gd_anel(m,_x,_y,(_r-3),_tinta);
gd_disco(m,_x,_y,7,_tinta);
if(((!m.resgate)&&(!m.s.marca))){
_x=_d.selo[0];
_y=_d.selo[1];
gd_anel(m,_x,_y,_d.selo[2],m.pal.ouro);
gd_caixa(m,(_x-15),(_y-10),30,20,3,m.pal.ouro);
gd_traco(m,(_x-14),(_y-9),_x,(_y+2),2,m.pal.fundo);
gd_traco(m,_x,(_y+2),(_x+14),(_y-9),2,m.pal.fundo);
}
}
function gd_guia(m,_d){var _i,_p;
_p=gd_origem(m);
for(_i=0;_i<72;_i++){
if(((gd_integrar(m,_p,_d.vento,_d.gravidade,_d.corpos)<0)||(_p.py<8200)||(_p.py>45000)||gd_circular(m,_p,_d.barco))){
break;
}
if(((_i%6)===5)){
gd_disco(m,gdInt((_p.px*0.01)),gdInt((_p.py*0.01)),3,m.pal.papel);
}
}
}
function gd_botao(m,_x,_y,_w,_frase,_aceso){
gd_caixa(m,_x,_y,_w,58,12,(_aceso?m.pal.ouro:m.pal.borda));
gd_caixa(m,(_x+2),(_y+2),(_w-4),54,10,(_aceso?m.pal.ouro:m.pal.painel));
gd_texto(m,(_x+(_w>>1)),(_y+29),_frase,1,(_aceso?m.pal.fundo:m.pal.gelo));
}
function gd_painel(m,_d){var _ativo,_bot,_folha,_frase,_i,_vento,_x;
gd_caixa(m,0,0,1024,80,0,m.pal.fundo);
gd_botao(m,18,12,129,"VOLTAR",false);
gd_legenda(m,175,25,(m.resgate?"RECIFE DO ILHÉU":((("LINHA DE VIDA   /   "+String((m.s.i+1)))+" DE ")+String(m.rotas.length))),1,m.pal.ouro);
gd_legenda(m,175,55,(m.resgate?"Anselmo e Lia":_d.titulo),1,m.pal.papel);
_vento="Calmaria";
if(_d.vento){
_vento=(("Vento "+String(Math.abs(_d.vento)))+((_d.vento>0)?"  >":"  <"));
}
gd_legenda(m,587,40,_vento,1,m.pal.gelo);
gd_texto(m,892,40,(String(m.s.vidas)+" a salvo"),1,m.pal.agua);
gd_caixa(m,0,470,1024,130,0,m.pal.fundo);
_frase=(m.resgate?"Prenda o cabo no mastro. Aumente a força para alcançar o aro.":_d.pedido);
_bot="LANÇAR";
if((m.s.fase==="voo")){
_frase=(m.s.marca?"Carta recolhida! Acerte o barco para guardá-la.":"Cabo em voo");
_bot="EM VOO";
}else{
if((m.s.fase==="erro")){
_frase="Cabo perdido. Ajuste a força e a altura para tentar de novo.";
_bot="REPETIR";
}else{
if((m.s.fase==="salvo")){
_frase=(m.resgate?"Anselmo prendeu a corda. Lia já está de colete!":(m.s.marca?_d.carta:"O bote chegou! A carta ficou no mar."));
_bot=(m.resgate?"REBOCAR":(((m.s.i+1)===m.rotas.length)?"DIÁRIO":"PRÓXIMO"));
}
}
}
gd_texto(m,512,493,_frase,1,((m.s.fase==="erro")?m.pal.aviso:m.pal.papel));
for(_i=0;_i<2;_i++){
_x=(22+(_i*350));
_ativo=((m.s.fase==="mira")||(m.s.fase==="erro"));
if(_ativo){
gd_botao(m,_x,524,78,"-",false);
gd_botao(m,(_x+240),524,78,"+",false);
gd_texto(m,(_x+159),552,(((_i===0)?"Força ":"Altura ")+String(((_i===0)?m.s.forca:m.s.altura))),1,m.pal.gelo);
}
}
if(((!m.resgate)&&(m.s.fase==="salvo")&&(!m.s.marca))){
gd_botao(m,22,524,298,"BUSCAR CARTA",false);
}else{
if((m.resgate&&(m.s.fase==="salvo"))){
gd_legenda(m,45,553,"Cabo firme. Acione o guincho do bote.",1,m.pal.agua);
}else{
if(((m.s.fase==="salvo")||(m.s.fase==="voo"))){
gd_legenda(m,45,553,(((((String(_d.pessoas)+" no bote   /   ")+String(m.s.selos))+" cartas   /   ")+String(m.s.tiros))+" lançamentos"),1,m.pal.gelo);
}
}
}
gd_botao(m,730,524,274,_bot,(m.s.fase!=="voo"));
if((m.s.fase==="fim")){
gd_caixa(m,182,137,660,267,18,m.pal.fundo);
gd_texto(m,512,195,"PORTO SEGURO",2,m.pal.ouro);
gd_texto(m,512,266,(((String(m.s.vidas)+" pessoas a salvo em ")+String(m.s.tiros))+" lançamentos"),1,m.pal.papel);
gd_texto(m,512,322,((("Cartas recuperadas   /   "+String(m.s.selos))+" de ")+String(m.rotas.length)),1,m.pal.gelo);
gd_texto(m,512,368,"Amanheceu. O farol ainda está aceso.",1,m.pal.agua);
gd_caixa(m,0,470,1024,130,0,m.pal.fundo);
gd_botao(m,730,524,274,"REJOGAR",true);
if(m.s.selos){
_folha=m.rotas[m.s.cartas[m.s.folha]];
gd_texto(m,512,491,_folha.carta,1,m.pal.papel);
gd_botao(m,22,524,80,"<",false);
gd_botao(m,566,524,80,">",false);
gd_texto(m,334,553,((String((m.s.folha+1))+"   /   ")+_folha.titulo),1,m.pal.gelo);
}else{
gd_legenda(m,32,553,"Ilhéu Raso   /   Caderno da guarda",1,m.pal.papel);
}
}
}
function gd_desenhar(m){var _d,_i,_px,_py,_q;
_d=m.rotas[m.s.i];
_px=gdInt((m.s.p.px*0.01));
_py=gdInt((m.s.p.py*0.01));
gd_costa(m,_d,_px,_py);
gd_posto(m,_d);
if(((m.s.fase==="mira")||(m.s.fase==="erro"))){
gd_guia(m,_d);
}
for(_i=0;_i<m.s.trilha.length;_i++){
_q=m.s.trilha[_i];
gd_disco(m,_q[0],_q[1],(2+(_i>>2)),gd_mistura(m,6637,_d.cor,(9+(2*_i))));
}
if((m.s.fase!=="erro")){
gd_anel(m,_px,_py,17,_d.cor);
gd_disco(m,_px,_py,10,_d.cor);
gd_disco(m,_px,_py,5,65535);
}else{
gd_traco(m,(_px-7),(_py-7),(_px+7),(_py+7),4,m.pal.aviso);
gd_traco(m,(_px-7),(_py+7),(_px+7),(_py-7),4,m.pal.aviso);
}
gd_painel(m,_d);
}
var routes=[{"titulo":"Cais da sardinha","pedido":"Mire no aro verde. O anel dourado guarda uma carta.","carta":"Pai, o cais ainda cheira a café. Guardei seu lugar.","pessoas":2,"turno":0,"vento":0,"gravidade":8,"cais":[96,385],"barco":[730,380,34],"selo":[391,231,24],"corpos":[],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Laje da viúva","pedido":"Suba o cabo acima da pedra. A maré já cobre o convés.","carta":"Uma rede vazia. Dentro dela, a chave da nossa casa.","pessoas":3,"turno":0,"vento":0,"gravidade":8,"cais":[96,385],"barco":[831,375,34],"selo":[452,125,24],"corpos":[[42000,27000,50000,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Ponta do sal","pedido":"O vento empurra para leste. Diminua a força.","carta":"Não era espuma no cabo. Eram flores de sal.","pessoas":2,"turno":0,"vento":2,"gravidade":8,"cais":[96,385],"barco":[820,352,34],"selo":[414,217,24],"corpos":[[43000,31200,52600,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Arco de pedra","pedido":"Passe por baixo da ponte. A luz verde está na popa.","carta":"Passamos em silêncio. O sino tocou debaixo do casco.","pessoas":4,"turno":0,"vento":0,"gravidade":9,"cais":[96,385],"barco":[692,385,34],"selo":[374,235,24],"corpos":[[35500,8700,46400,22500,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Rede de cerco","pedido":"O vento virou. O bote está preso do outro lado da rede.","carta":"O nó é de marinheiro. Quem amarrou isso por baixo?","pessoas":3,"turno":1,"vento":-2,"gravidade":8,"cais":[96,385],"barco":[825,350,34],"selo":[497,124,24],"corpos":[[61000,30400,68600,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Sino de bronze","pedido":"O bronze devolve o gancho. Bata no convés baixo.","carta":"A badalada voltou duas vezes. A segunda veio da ilha.","pessoas":2,"turno":1,"vento":0,"gravidade":10,"cais":[96,385],"barco":[897,300,34],"selo":[395,236,24],"corpos":[[46000,34400,70200,45000,85],[32100,8600,42900,21600,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Doca de ferro","pedido":"Cruze a abertura entre as duas comportas.","carta":"A água baixou e vimos pegadas no teto da doca.","pessoas":5,"turno":1,"vento":1,"gravidade":9,"cais":[96,385],"barco":[896,369,34],"selo":[452,172,24],"corpos":[[46000,8600,51100,16500,0],[46000,23600,51100,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Gruta das vozes","pedido":"Use a placa de bronze para desviar da gruta.","carta":"O rádio chamou pelo nome de Dalva. Estava desligado.","pessoas":2,"turno":1,"vento":0,"gravidade":9,"cais":[96,385],"barco":[895,305,34],"selo":[400,263,24],"corpos":[[32800,8800,46000,22400,0],[48000,36500,68500,45000,95],[71000,38000,77400,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Balsa de cal","pedido":"Lance contra o vento. Evite as vigas da balsa.","carta":"A cal se soltou. Era o nome do barco de meu irmão.","pessoas":6,"turno":2,"vento":-2,"gravidade":7,"cais":[96,385],"barco":[810,360,34],"selo":[489,153,24],"corpos":[[30000,29500,35000,45000,0],[53800,8600,61000,13900,0],[64200,28000,70600,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Fenda azul","pedido":"A corrente de ar acelera o gancho na passagem.","carta":"Havia um lampião aceso lá embaixo. Sem ar. Sem óleo.","pessoas":1,"turno":2,"vento":2,"gravidade":10,"cais":[96,385],"barco":[915,336,34],"selo":[371,286,24],"corpos":[[34400,8600,41300,20900,0],[49400,33700,68800,45000,95],[71900,35000,79000,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Olho da vigia","pedido":"O vento puxa para oeste. Acerte a fresta do quebra-mar.","carta":"Agora sabemos quem acendeu a luz. Ela nos esperava.","pessoas":4,"turno":2,"vento":-1,"gravidade":8,"cais":[96,385],"barco":[906,350,34],"selo":[497,182,24],"corpos":[[36100,27800,41200,45000,0],[57500,8600,63000,16600,0],[57500,24000,63000,45000,0]],"raio":128,"energia":0.15,"cor":64905},{"titulo":"Última travessia","pedido":"Traga o último bote. A luz da torre está se apagando.","carta":"Dalva, li suas cartas. Desta vez volto para ficar.","pessoas":3,"turno":2,"vento":-1,"gravidade":9,"cais":[96,385],"barco":[910,334,34],"selo":[463,203,24],"corpos":[[24000,29500,30800,45000,0],[36500,8800,49000,18500,0],[51200,33300,71200,45000,95],[74400,38200,79000,45000,0]],"raio":128,"energia":0.15,"cor":64905}],tow=0,palette={"fundo":2147,"painel":4325,"borda":8777,"escuro":4583,"agua":19960,"gelo":46875,"ouro":64906,"papel":61339,"cinza":38034,"aviso":64560};
// Mesmas operacoes de canvas.gd no canvas nativo do CelerOS.
function c3dCanvas(S,commands,fast) {
    for (var i=0;i<commands.length;i++) {
        var op=commands[i], x=op[1], y=op[2];
        switch(op[0]) {
        case 0:
            if (op[5]) S.fillRoundRect(x,y,op[3],op[4],op[5],op[6]);
            else S.fillRect(x,y,op[3],op[4],op[6]);
            break;
        case 6: S.drawCircle(x,y,op[3],op[4]); break;
        case 1:
            if (fast && S.fillCircle) S.fillCircle(x,y,op[3],op[4]);
            else S.fillSmoothCircle(x,y,op[3],op[4]);
            break;
        case 2: S.drawWideLine(x,y,op[3],op[4],op[5],op[6]); break;
        case 5: S.fillTriangle(x,y,op[3],op[4],op[5],op[6],op[7]); break;
        case 3: case 4:
            S.setTextDatum(op[0]===3?5:4); S.setTextSize(op[4]); S.setTextColor(op[5]);
            S.drawString(op[3],x,y,2);
            break;
        }
    }
}
// Um modulo sob demanda. Sem arena 3D ou escrita no armazenamento.
module.exports = function(S,sfx,index,rescue) {
    if (rescue) index=tow;
    var m={resgate:!!rescue,rotas:index<0 ? routes : [routes[index]],comandos:[],pal:palette};
    function draw() {
        m.comandos.length=0;
        gd_desenhar(m);
        c3dCanvas(S,m.comandos);
        S.present();
    }
    function tick(ms,pad) {
        var op=pad.tap ? gd_alvo(m,pad.tap.x,pad.tap.y) : pad.hitAction ? 5 :
            pad.dx ? (pad.dx>0 ? 2 : 1) : pad.dy ? (pad.dy>0 ? 3 : 4) : 0;
        if ((rescue && op===5 && m.s.fase==="salvo") || op===-2 || pad.back || pad.hitQuit) return false;
        if (gd_passo(m,ms,op)) {
            if (m.s.som) sfx(m.s.som);
            draw();
        } else S.delay(12);
        return true;
    }
    gd_iniciar(m,0);
    draw();
    return {tick:tick,modelo:m,hit:function(x,y){return gd_alvo(m,x,y);}};
};
