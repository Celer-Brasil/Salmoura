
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
function gd_caminho(m,_grafo,_de,_ate){var _adj,_anteriores,_fila,_id,_passos;
if((gdEq(_ate,"")||gdEq(_de,_ate)||!gdHas(_grafo,_de)||!gdHas(_grafo,_ate))){
return [];
}
_fila=[_de];
_anteriores={};
_anteriores[_de]=_de;
while((_fila.length>0)){
_id=_fila.shift();
for(var idx1=0;idx1<_grafo[_id].length;idx1++){_adj=_grafo[_id][idx1];{
if(gdHas(_anteriores,_adj)){
continue;
}
_anteriores[_adj]=_id;
if(gdEq(_adj,_ate)){
_passos=[];
while(!gdEq(_ate,_de)){
_passos.unshift(_ate);
_ate=_anteriores[_ate];
}
return _passos;
}
_fila.push(_adj);
}}
}
return [];
}function gd_caixa(m,_x,_y,_w,_h,_raio,_cor){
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
function gd_linhas(m,_frase,_limite){var _atual,_lista,_palavra,_palavras;
_lista=[];
_atual="";
_palavras=_frase.split(" ");
for(var idx1=0;idx1<_palavras.length;idx1++){_palavra=_palavras[idx1];{
if((_palavra==="")){
continue;
}
if(((_atual!=="")&&(((_atual.length+1)+_palavra.length)>_limite))){
_lista.push(_atual);
_atual="";
}
if((_atual!=="")){
_atual=(_atual+" ");
}
_atual=(_atual+_palavra);
}}
if((_atual!=="")){
_lista.push(_atual);
}
return _lista;
}
function gd_placa(m,_x,_y,_w,_h,_cor,_base){
gd_caixa(m,(_x-(_w>>1)),(_y-(_h>>1)),_w,_h,15,_cor);
gd_caixa(m,((_x-(_w>>1))+2),((_y-(_h>>1))+2),(_w-4),(_h-4),13,_base);
}
function gd_icone(m,_id,_x,_y,_cor,_fundo){var _dedos,_i,_lado;
if(_id==="Mira"||_id==="Sem"){
gd_anel(m,_x,_y,14,_cor);
gd_anel(m,_x,_y,15,_cor);
gd_disco(m,_x,_y,3,_cor);
for(var idx2=0;idx2<[(-1),1].length;idx2++){_lado=[(-1),1][idx2];{
gd_traco(m,(_x+(10*_lado)),_y,(_x+(20*_lado)),_y,3,_cor);
gd_traco(m,_x,(_y+(10*_lado)),_x,(_y+(20*_lado)),3,_cor);
}}
if((_id==="Sem")){
gd_traco(m,(_x-19),(_y+19),(_x+19),(_y-19),8,_fundo);
gd_traco(m,(_x-19),(_y+19),(_x+19),(_y-19),3,_cor);
}
}else if(_id==="Itens"){
gd_caixa(m,(_x-11),(_y-22),22,16,5,_cor);
gd_caixa(m,(_x-7),(_y-18),14,9,3,_fundo);
gd_caixa(m,(_x-23),(_y-13),46,32,5,_cor);
gd_caixa(m,(_x-23),(_y-1),46,4,0,_fundo);
gd_caixa(m,(_x-5),(_y-5),10,11,2,_fundo);
gd_caixa(m,(_x-2),(_y-3),4,7,0,_cor);
}else if(_id==="Sair"){
gd_caixa(m,(_x-6),(_y-20),25,40,4,_cor);
gd_caixa(m,(_x-7),(_y-16),21,32,0,_fundo);
gd_traco(m,(_x+7),_y,(_x-21),_y,4,_cor);
gd_traco(m,(_x-21),_y,(_x-11),(_y-10),4,_cor);
gd_traco(m,(_x-21),_y,(_x-11),(_y+10),4,_cor);
}else if(_id==="Tiro"){
gd_caixa(m,(_x-20),(_y-13),41,12,3,_cor);
gd_traco(m,(_x-11),_y,(_x-17),(_y+14),10,_cor);
gd_caixa(m,(_x-7),(_y+4),12,3,0,_cor);
gd_caixa(m,(_x+3),(_y-1),3,6,0,_cor);
gd_caixa(m,(_x+13),(_y-13),4,12,0,_fundo);
}else if(_id==="Ler"){
gd_caixa(m,(_x-14),(_y-17),28,34,3,_cor);
for(_i=0;_i<3;_i++){
gd_caixa(m,(_x-9),((_y-9)+(_i*7)),((_i===2)?13:18),3,0,_fundo);
}
}else if(_id==="Porta"){
gd_caixa(m,(_x-16),(_y-18),32,36,2,_cor);
gd_caixa(m,(_x-12),(_y-14),24,33,0,_fundo);
gd_caixa(m,(_x-9),(_y-11),16,29,0,_cor);
gd_disco(m,(_x+3),(_y+4),2,_fundo);
}else if(_id==="Acao"){
_dedos=[11,17,15,8];
for(_i=0;_i<4;_i++){
gd_traco(m,((_x-9)+(_i*7)),(_y+1),((_x-9)+(_i*7)),(_y-_dedos[_i]),5,_cor);
}
gd_caixa(m,(_x-11),_y,26,18,8,_cor);
gd_traco(m,(_x-9),(_y+11),(_x-19),_y,7,_cor);
}
}
function gd_atalho(m,_id,_nome,_tecla){var _curto,_x,_y;
_x=m.layout[_id]["x"];
_y=m.layout[_id]["y"];
gd_placa(m,_x,_y,118,96,m.pal.linha,m.pal.base);
gd_icone(m,_id,_x,(_y-12),m.pal.espuma,m.pal.base);
gd_texto(m,_x,(_y+24),_nome,1,m.pal.papel);
if((_tecla!=="")){
_curto=((_tecla==="Escape")?"Esc":_tecla);
gd_texto(m,(_x-36),(_y-28),_curto,1,m.pal.papel);
}
}
function gd_tecla_circular(m,_id,_nome,_tecla,_ativo){var _cor,_destaque,_fundo,_r,_simbolo,_tom,_x,_y;
_x=m.layout[_id]["x"];
_y=m.layout[_id]["y"];
_r=m.layout[_id].r;
_destaque=((_id==="Acao")&&(_nome!=="AÇÃO")&&(_nome!=="SEM ALVO"));
_tom=((_destaque||_ativo)?m.pal.metal:m.pal.espuma);
_fundo=(_ativo?_tom:m.pal.base);
_cor=(_ativo?m.pal.noite:_tom);
_simbolo=_id;
if((_nome==="SEM ALVO")){
_simbolo="Sem";
_cor=m.pal.apagado;
_tom=m.pal.linha;
}else{
if((_nome==="ATIRAR")){
_simbolo="Tiro";
}else{
if((_nome==="LER")){
_simbolo="Ler";
}else{
if(((_nome==="ABRIR")||(_nome==="MENU")||(_nome==="SUBIR"))){
_simbolo="Porta";
}
}
}
}
gd_disco(m,_x,_y,_r,_tom);
gd_disco(m,_x,_y,(_r-2),m.pal.noite);
gd_disco(m,_x,_y,(_r-6),_fundo);
gd_icone(m,_simbolo,_x,(_y-7),_cor,_fundo);
gd_texto(m,_x,(_y+21),_nome,1,(_ativo?m.pal.noite:m.pal.papel));
if((_tecla!=="")){
gd_caixa(m,(_x-18),(_y-_r),36,19,7,_tom);
gd_texto(m,_x,((_y-_r)+9),_tecla,1,m.pal.noite);
}
}
function gd_vigor(m,_vida){var _cor,_i,_x,_y;
_x=m.layout.Vigor["x"];
_y=m.layout.Vigor["y"];
_cor=((_vida>60)?m.pal.espuma:((_vida>25)?m.pal.metal:m.pal.perigo));
gd_caixa(m,(_x-67),(_y-29),134,58,0,m.pal.noite);
gd_disco(m,(_x-44),(_y-12),7,_cor);
gd_disco(m,(_x-32),(_y-12),7,_cor);
gd_triangulo(m,(_x-51),(_y-10),(_x-25),(_y-10),(_x-38),(_y+5),_cor);
gd_texto(m,(_x+18),(_y-8),String(_vida),1,m.pal.papel);
for(_i=0;_i<10;_i++){
gd_caixa(m,((_x-59)+(12*_i)),(_y+12),10,8,2,(((_i*10)<_vida)?_cor:m.pal.linha));
}
}
function gd_municao(m,_n,_cartuchos){var _cor,_i,_numero,_x,_y;
_x=m.layout.Municao["x"];
_y=m.layout.Municao["y"];
if(_cartuchos){
gd_caixa(m,(_x-71),(_y-29),142,58,0,m.pal.noite);
for(_i=0;_i<3;_i++){
_cor=((_n>_i)?m.pal.metal:m.pal.linha);
gd_caixa(m,((_x-55)+(_i*13)),(_y-16),10,23,4,_cor);
gd_caixa(m,((_x-55)+(_i*13)),(_y+9),10,4,0,_cor);
}
}else{
gd_caixa(m,(_x-6),(_y-29),77,58,0,m.pal.noite);
}
_numero=((_n<0)?"-":(((_n<10)?"0":"")+String(_n)));
gd_texto(m,(_x+28),_y,_numero,2,((_n===0)?m.pal.perigo:m.pal.papel));
}
function gd_esquiva(m,_n,_tecla){var _a,_cor,_i,_x,_y;
_x=m.layout.Esquiva["x"];
_y=m.layout.Esquiva["y"];
_cor=((_n===12)?m.pal.espuma:m.pal.apagado);
gd_placa(m,_x,_y,126,84,((_n===12)?_cor:m.pal.linha),m.pal.base);
for(var idx3=0;idx3<[(-1),0,1].length;idx3++){_i=[(-1),0,1][idx3];{
_a=(_x+(_i*12));
gd_traco(m,(_a-4),(_y-29),(_a+4),(_y-21),3,_cor);
gd_traco(m,(_a+4),(_y-21),(_a-4),(_y-13),3,_cor);
}}
if((_tecla!=="")){
gd_texto(m,(_x-40),(_y-20),_tecla,1,_cor);
}
gd_texto(m,_x,(_y+6),"ESQUIVA",1,m.pal.papel);
gd_caixa(m,(_x-49),(_y+25),98,5,2,m.pal.linha);
if((_n>0)){
gd_caixa(m,(_x-49),(_y+25),gdInt((((98*_n)/12.0)+0.5)),5,2,m.pal.espuma);
}
}
function gd_arredondar(m,_valor){
return ((_valor>=0)?gdInt((_valor+0.5)):(-gdInt((0.5-_valor))));
}
function gd_manche(m,_dx,_dy,_wx,_wy,_rx,_ry,_guiado){var _u,_v;
_u=(_guiado?gd_arredondar(m,(10*((_wx*_rx)+(_wy*_ry)))):0);
_v=(_guiado?gd_arredondar(m,(10*((_wx*_ry)-(_wy*_rx)))):0);
return [(gd_arredondar(m,(_dx*6))*6),(gd_arredondar(m,(_dy*6))*6),_u,_v];
}
function gd_base_direcional(m,_ativo){var _lado,_x,_y;
_x=m.layout.Direcional["x"];
_y=m.layout.Direcional["y"];
gd_disco(m,_x,_y,68,(_ativo?m.pal.espuma:m.pal.linha));
gd_disco(m,_x,_y,66,m.pal.noite);
gd_anel(m,_x,_y,59,m.pal.linha);
for(var idx4=0;idx4<[(-1),1].length;idx4++){_lado=[(-1),1][idx4];{
gd_triangulo(m,(_x-7),(_y+(45*_lado)),(_x+7),(_y+(45*_lado)),_x,(_y+(55*_lado)),m.pal.papel);
gd_triangulo(m,(_x+(45*_lado)),(_y-7),(_x+(45*_lado)),(_y+7),(_x+(55*_lado)),_y,m.pal.papel);
}}
}
function gd_direcional(m,_p,_ativo,_nome){var _a,_b,_cor,_u,_v,_x,_y;
_x=m.layout.Direcional["x"];
_y=m.layout.Direcional["y"];
_cor=(_ativo?m.pal.metal:m.pal.espuma);
if((!m.fundo_pronto)){
gd_base_direcional(m,_ativo);
}
gd_disco(m,(_x+_p[0]),(_y+_p[1]),26,_cor);
gd_disco(m,(_x+_p[0]),(_y+_p[1]),21,m.pal.base);
gd_disco(m,(_x+_p[0]),(_y+_p[1]),5,_cor);
_u=_p[2];
_v=_p[3];
if(((_u!==0)||(_v!==0))){
_a=(_x+(_u*5));
_b=(_y+(_v*5));
gd_triangulo(m,(_a+_u),(_b+_v),(_a-_v),(_b+_u),(_a+_v),(_b-_u),m.pal.metal);
}
if((!m.fundo_pronto)){
gd_caixa(m,(_x-72),(_y+77),144,36,0,m.pal.noite);
gd_texto(m,_x,(_y+95),_nome,1,(_ativo?_cor:m.pal.papel));
}
}
function gd_base(m,_largura,_altura,_rx,_ry){var _span;
_span=Math.max(((Math.abs(_rx)*_largura)+(Math.abs(_ry)*_altura)),((Math.abs(_ry)*_largura)+(Math.abs(_rx)*_altura)));
return [(_largura*0.5),(_altura*0.5),_rx,_ry,(110.0/Math.max(_span,0.001))];
}
function gd_projetar(m,_b,_px,_py){var _u,_v;
_u=(_px-_b[0]);
_v=(_py-_b[1]);
return [(m.layout.Mapa["x"]+gd_arredondar(m,(((_u*_b[2])+(_v*_b[3]))*_b[4]))),(m.layout.Mapa["y"]+gd_arredondar(m,(((_u*_b[3])-(_v*_b[2]))*_b[4])))];
}
function gd_piso(m,_b,_caixas){var _bloco,_fim,_h,_inicio,_planta,_r,_u,_v,_w;
_planta=[];
for(var idx5=0;idx5<_caixas.length;idx5++){_bloco=_caixas[idx5];{
_u=Math.max(0,Math.min(_bloco[0],(_b[0]*2)));
_v=Math.max(0,Math.min(_bloco[1],(_b[1]*2)));
_w=(Math.max(0,Math.min(_bloco[2],(_b[0]*2)))-_u);
_h=(Math.max(0,Math.min(_bloco[3],(_b[1]*2)))-_v);
_r=(Math.min(_w,_h)*0.5);
_inicio=gd_projetar(m,_b,(_u+_r),(_v+_r));
_fim=gd_projetar(m,_b,((_u+_w)-_r),((_v+_h)-_r));
_planta.push([_inicio[0],_inicio[1],_fim[0],_fim[1],Math.max(2,gd_arredondar(m,((2*_r)*_b[4])))]);
}}
return _planta;
}
function gd_marca(m,_b,_px,_py,_tipo){var _p;
_p=gd_projetar(m,_b,_px,_py);
return [_p[0],_p[1],_tipo];
}
function gd_jogador(m,_b,_px,_py,_graus){
return gd_marca(m,_b,_px,_py,gd_arredondar(m,(_graus/12.0)));
}
function gd_radar_base(m,_planta,_portas,_pontos){var _d,_p,_x,_y,_z;
_x=m.layout.Mapa["x"];
_y=m.layout.Mapa["y"];
gd_placa(m,_x,_y,140,138,m.pal.linha,m.pal.base);
gd_anel(m,_x,_y,54,m.pal.linha);
gd_traco(m,(_x-62),_y,(_x+62),_y,1,m.pal.linha);
gd_traco(m,_x,(_y-60),_x,(_y+60),1,m.pal.linha);
for(var idx6=0;idx6<_planta.length;idx6++){_z=_planta[idx6];{
if(((_z[0]===_z[2])&&(_z[1]===_z[3]))){
gd_disco(m,_z[0],_z[1],Math.max(1,(_z[4]>>1)),m.pal.apagado);
}else{
gd_traco(m,_z[0],_z[1],_z[2],_z[3],_z[4],m.pal.apagado);
}
}}
for(var idx7=0;idx7<_pontos.length;idx7++){_p=_pontos[idx7];{
gd_caixa(m,(_p[0]-3),(_p[1]-1),7,3,0,m.pal.espuma);
gd_caixa(m,(_p[0]-1),(_p[1]-3),3,7,0,m.pal.espuma);
}}
for(var idx8=0;idx8<_portas.length;idx8++){_d=_portas[idx8];{
gd_caixa(m,(_d[0]-5),(_d[1]-5),11,11,0,m.pal.noite);
gd_caixa(m,(_d[0]-3),(_d[1]-3),7,7,0,(_d[2]?m.pal.espuma:m.pal.metal));
if(_d[2]){
gd_anel(m,_d[0],_d[1],9,m.pal.espuma);
}
}}
}
function gd_radar_movel(m,_b,_ameacas,_heroina){var _a,_angulo,_c,_f,_u,_v;
for(var idx9=0;idx9<_ameacas.length;idx9++){_f=_ameacas[idx9];{
gd_disco(m,_f[0],_f[1],4,m.pal.perigo);
if(_f[2]){
gd_anel(m,_f[0],_f[1],8,m.pal.perigo);
}
}}
_angulo=((_heroina[2]*12.0)*(Math.PI/180));
_u=((Math.cos(_angulo)*_b[2])+(Math.sin(_angulo)*_b[3]));
_v=((Math.cos(_angulo)*_b[3])-(Math.sin(_angulo)*_b[2]));
_a=_heroina[0];
_c=_heroina[1];
gd_disco(m,_a,_c,6,m.pal.noite);
gd_triangulo(m,(_a+gd_arredondar(m,(9*_u))),(_c+gd_arredondar(m,(9*_v))),(_a-gd_arredondar(m,(5*(_u+_v)))),(_c+gd_arredondar(m,(5*(_u-_v)))),(_a-gd_arredondar(m,(5*(_u-_v)))),(_c-gd_arredondar(m,(5*(_u+_v)))),m.pal.papel);
}
function gd_radar(m,_b,_planta,_portas,_pontos,_ameacas,_heroina){
gd_radar_base(m,_planta,_portas,_pontos);
gd_radar_movel(m,_b,_ameacas,_heroina);
}
function gd_recado(m,_s){
if((_s.mensagem!=="")){
return ((_s.continuar==="")?"Toque para continuar":(_s.continuar+"   /   CONTINUAR"));
}
if((_s.alerta!=="")){
return _s.alerta;
}
if((_s.falha!=="")){
return _s.falha;
}
if(_s.desviou){
return "Esquiva no tempo certo!";
}
if(_s.chegou){
return ("Você chegou   /   "+_s.sala);
}
if(_s.mira){
if((_s.municao===0)){
return "Sem cartuchos";
}
return (_s.alvo?"Na mira   /   Mova-se para desviar":"Sem alvo   /   Mude de posição");
}
if((_s.porta!=="")){
return (_s.porta+(_s.outra?("    |    Rota > "+_s.rota):""));
}
if((_s.rota!=="")){
return (("Rota   /   "+_s.rota)+((_s.destino!=="")?("   >   "+_s.destino):""));
}
return _s.objetivo;
}
function gd_faixa(m,_s,_anterior,_tudo){var _ato,_dica,_i,_tom;
_ato=(_s.ensaio?"ENSAIO SEM SAVE":(_s.treino?"TREINO SEM SALVAR":(_s.visita?"VISITA SEM SAVE":(_s.resgate?"RESGATE":"ILHÉU RASO"))));
if((_tudo||(_anterior.ato!==_ato))){
gd_caixa(m,160,0,300,34,0,m.pal.noite);
for(_i=0;_i<3;_i++){
gd_caixa(m,(174+(_i*10)),(11+(_i*3)),5,(16-(_i*3)),1,m.pal.metal);
}
gd_legenda(m,215,17,_ato,1,m.pal.espuma);
}
if((_tudo||(_anterior.camera!==_s.camera)||(_anterior.sala!==_s.sala))){
gd_caixa(m,460,0,404,34,0,m.pal.noite);
gd_texto(m,697,17,(((_s.sala+"    /    CÂM. ")+((_s.camera<10)?"0":""))+String(_s.camera)),1,m.pal.papel);
}
_dica=gd_recado(m,_s);
_tom=((_s.alerta!=="")?m.pal.metal:((_s.chegou||_s.desviou||(_s.rota!==""))?m.pal.espuma:m.pal.papel));
if((_tudo||(_anterior.dica!==_dica)||(_anterior.tom!==_tom)||(_anterior.alerta!==_s.alerta))){
gd_caixa(m,160,566,704,34,0,m.pal.noite);
gd_triangulo(m,176,576,187,583,176,590,((_s.alerta!=="")?m.pal.perigo:m.pal.metal));
gd_legenda(m,202,583,_dica,1,_tom);
}
_s.ato=_ato;
_s.dica=_dica;
_s.tom=_tom;
}
function gd_painel(m,_s,_anterior,_tudo){var _guia,_legenda_mapa,_movimento,_nome,_p,_x,_y;
if(_tudo){
gd_caixa(m,0,0,160,600,0,m.pal.noite);
gd_caixa(m,864,0,160,600,0,m.pal.noite);
gd_caixa(m,158,34,708,2,0,m.pal.linha);
gd_caixa(m,158,564,708,2,0,m.pal.linha);
gd_caixa(m,158,36,2,528,0,m.pal.linha);
gd_caixa(m,864,36,2,528,0,m.pal.linha);
gd_atalho(m,"Sair","SAIR",_s.sair);
gd_atalho(m,"Itens","ITENS",_s.itens);
}
gd_faixa(m,_s,_anterior,_tudo);
if((_tudo||(_anterior.vida!==_s.vida))){
gd_vigor(m,_s.vida);
}
if((_tudo||(_anterior.municao!==_s.municao))){
gd_municao(m,_s.municao,(_tudo||(_anterior.municao<3)||(_s.municao<3)));
}
if((_tudo||(_anterior.carga!==_s.carga))){
gd_esquiva(m,_s.carga,_s.esquiva);
}
_nome=((_s.mensagem!=="")?"LER":(_s.mira?(_s.alvo?"ATIRAR":"SEM ALVO"):((_s.acao!=="")?_s.acao:"AÇÃO")));
if((_tudo||(_anterior.nome!==_nome)||(_anterior.toque!==_s.toque))){
gd_tecla_circular(m,"Acao",_nome,_s.continuar,(_s.toque&&(_nome!=="SEM ALVO")));
}
_s.nome=_nome;
if((_tudo||(_anterior.mira!==_s.mira))){
gd_tecla_circular(m,"Mira","MIRA",_s.apontar,_s.mira);
}
_movimento=(_s.mira?"MIRA":(_s.correndo?"CORRER":"ANDAR"));
_guia=(_s.ativo?_movimento:_s.mover);
_p=_s.vetor;
if((_tudo||(_guia!==_anterior.guia)||(_s.ativo!==_anterior.ativo)||(_p[0]!==_anterior.vetor[0])||(_p[1]!==_anterior.vetor[1])||(_p[2]!==_anterior.vetor[2])||(_p[3]!==_anterior.vetor[3]))){
gd_direcional(m,_p,_s.ativo,_guia);
}
_s.guia=_guia;
_legenda_mapa=(_s.treino?"TREINO":((_s.rota!=="")?"ROTA":"MAPA"));
if((_tudo||(_anterior.mapa!==_legenda_mapa))){
_x=m.layout.Mapa["x"];
_y=m.layout.Mapa["y"];
gd_caixa(m,(_x-60),(_y+73),120,34,10,m.pal.base);
gd_texto(m,_x,(_y+90),((_s.atalho==="")?_legenda_mapa:((_s.atalho+" / ")+_legenda_mapa)),1,m.pal.espuma);
}
_s.mapa=_legenda_mapa;
}
function gd_leitura(m,_frase){var _j,_partes;
gd_caixa(m,160,438,704,126,0,m.pal.base);
gd_caixa(m,160,438,704,3,0,m.pal.espuma);
_partes=gd_linhas(m,_frase,43);
for(_j=0;_j<Math.min(4,_partes.length);_j++){
gd_legenda(m,182,(457+(_j*29)),_partes[_j],1,m.pal.papel);
}
}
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

var layout={"Sair":{"x":80,"y":72,"box":[6,16,154,128]},"Vigor":{"x":79,"y":158,"box":[12,129,146,187]},"Mapa":{"x":80,"y":261,"box":[2,192,158,368]},"Direcional":{"x":80,"y":452,"box":[2,376,158,576],"alcance":59.0},"Itens":{"x":944,"y":72,"box":[870,16,1018,128]},"Municao":{"x":944,"y":158,"box":[873,129,1015,187]},"Esquiva":{"x":944,"y":234,"box":[870,188,1018,280]},"Mira":{"x":944,"y":350,"box":[870,283,1018,417],"r":57},"Acao":{"x":944,"y":500,"box":[870,425,1018,575],"r":65}},pal={"metal":60878,"espuma":34488,"papel":61275,"noite":2211,"linha":14986,"perigo":64395,"base":4389,"apagado":29874};
function route(rooms, from, to) {
    if (!to || from===to) return [];
    var graph={}, id, i, doors;
    for (id in rooms) {
        graph[id]=[];
        doors=rooms[id].doors;
        for (i=0;i<doors.length;i++) graph[id].push(doors[i].to);
    }
    return gd_caminho(null,graph,from,to);
}

// A planta so muda nos cortes. Os simbolos usam coordenadas quantizadas do painel.
function chart(room,view) {
    var b=gd_base(null,room.size[0],room.size[1],view.right[0],view.right[1]);
    var m={layout:layout}, floor=gd_piso(m,b,room.solids);
    return {base:b, floor:floor, walls:floor.map(function(line){return [line[0],line[1]];}),
        point:function(x,y){return gd_projetar(m,b,x,y);}};
}
function create(S) {
    var m={comandos:[],layout:layout,pal:pal}, map, doors, due=0, previous, last;
    // Planta e itens so mudam no corte, na coleta ou ao tracar outra rota.
    var roomTail, stamp=-1, dx=layout.Direcional.x-68, dy=layout.Direcional.y-68;
    var symbols, locations=[], marks=[];
    var handle, offset, saved, pending, mx=layout.Mapa.x-70, my=layout.Mapa.y-69;
    function reset(room,view,next,game) {
        handle=game && game.handle;
        roomTail=game && game.roomTail;
        offset=handle && game.roomTail && S.nativeGrab && S.nativeDraw ? game.roomTail(140*138*2) : -1;
        symbols=saved=pending=null;
        stamp=-1;
        locations=[]; marks=[];
        map=chart(room,view);
        doors=[]; last=null; due=0;
        for (var i=0;i<room.doors.length;i++) {
            var d=room.doors[i];
            doors.push(gd_marca(m,map.base,d.at[0],d.at[1],d.to===next?1:0));
        }
    }
    function read(line) {
        m.comandos.length=0;
        gd_leitura(m,line);
        c3dCanvas(S,m.comandos,true);
        return m.comandos;
    }
    // Na S31, separar a atualizacao do mapa do restante do painel.
    function compass(now,hero,items,foes,force,defer) {
        var b=map.base, i, f, p;
        due=now+110;
        var pois=marks, threats=[], actor=gd_jogador(m,b,hero.x,hero.y,hero.yaw);
        for (i=0;i<items.length;i++) {
            p=items[i];
            if (locations[2*i]!==p.x || locations[2*i+1]!==p.y) break;
        }
        if (i<items.length || items.length!==marks.length) {
            locations=[]; marks=pois=[];
            for (i=0;i<items.length;i++) {
                p=items[i];
                locations.push(p.x,p.y);
                pois.push(gd_projetar(m,b,p.x,p.y));
            }
        }
        for (i=0;i<foes.length;i++) {
            f=foes[i];
            if (f.does!=="morta" && f.does!=="espera")
                threats.push(gd_marca(m,b,f.body.x,f.body.y,f.does==="ataca"?1:0));
        }
        var key=[actor,pois,threats];
        if (!force && gdEq(key,last)) return;
        last=key;
        if (defer && saved && gdEq(saved,pois)) {
            symbols=key;
            return;
        }
        if (offset<0) gd_radar(m,b,map.floor,doors,pois,threats,actor);
        else {
            if (!saved || !gdEq(saved,pois) || !S.nativeDraw(handle,offset,mx,my,140,138)) {
                gd_radar_base(m,map.floor,doors,pois);
                c3dCanvas(S,m.comandos,true);
                m.comandos.length=0;
                saved=S.nativeGrab(handle,offset,mx,my,140,138) ? pois : null;
            }
            gd_radar_movel(m,b,threats,actor);
        }
    }
    // Escalonar o desenho dos controles por no maximo um quadro. Avisos
    // de ataque passam imediatamente, mesmo se ha um quadro na fila.
    var queued;
    function flush() {
        if (!queued) return false;
        c3dCanvas(S,queued,true);
        queued=null;
        return true;
    }
    function pulse(now,hero,items,foes) {
        if (flush()) return true;
        if (symbols) {
            m.comandos.length=0;
            gd_radar_movel(m,map.base,symbols[2],symbols[0]);
            pending=m.comandos;
            m.comandos=[];
            symbols=null;
            return true;
        }
        if (pending) {
            var draw=pending;
            pending=null;
            if (S.nativeDraw(handle,offset,mx,my,140,138)) {
                c3dCanvas(S,draw,true);
                return true;
            }
            saved=last=null;
        }
        if (now<due || !last || offset<0) return false;
        m.comandos.length=0;
        compass(now,hero,items,foes,false,true);
        if (m.comandos.length) c3dCanvas(S,m.comandos,true);
        return true;
    }
    function update(s,now,hero,items,foes,all) {
        m.comandos.length=0;
        // Durante a mensagem de coleta nao ha pulse(). Descartar a planta
        // antiga e seus simbolos antes de apresentar o proprio achado.
        var refresh=all || !last || items.length!==marks.length;
        if (refresh) symbols=saved=pending=null;
        if (all) queued=null;
        else flush();
        m.fundo_pronto=false;
        if (all && offset>=0) {
            // Carimbar apenas o fundo ativo antes de pintar o painel inicial.
            // A planta e o direcional ocupam regioes distintas na sobra da sala.
            stamp=roomTail(140*138*2+136*136*2+64);
            if (stamp>=0) {
                gd_base_direcional(m,true);
                c3dCanvas(S,m.comandos,true);
                m.comandos.length=0;
                if (!S.nativeGrab(handle,stamp,dx,dy,136,136)) stamp=-1;
            }
        }
        if (!refresh && stamp>=0 && previous && s.ativo && previous.ativo &&
            s.correndo===previous.correndo && s.mira===previous.mira && !gdEq(s.vetor,previous.vetor))
            m.fundo_pronto=S.nativeDraw(handle,stamp,dx,dy,136,136);
        gd_painel(m,s,previous,all || !previous);
        if (refresh || (offset<0 && (now>=due || s.alerta!==previous.alerta)))
            compass(now,hero,items,foes,refresh);
        if (m.comandos.length) {
            if (!refresh && !m.fundo_pronto && previous && offset>=0 && !s.mensagem && !previous.mensagem &&
                s.alerta===previous.alerta && s.vida===previous.vida && s.toque===previous.toque &&
                s.ativo===previous.ativo && s.mira===previous.mira) {
                queued=m.comandos;
                m.comandos=[];
            } else c3dCanvas(S,m.comandos,true);
        }
        previous=s;
        return m.comandos;
    }
    function stick(x,y,u,v,guided) {
        return gd_manche(m,x,y,u,v,map.base[2],map.base[3],guided);
    }
    function ammo(value,old) {
        if (queued) return false;
        m.comandos.length=0;
        gd_municao(m,value,old<3 || value<3);
        c3dCanvas(S,m.comandos,true);
        return true;
    }
    return {pulse:pulse,reset:reset,read:read,update:update,stick:stick,ammo:ammo};
}
module.exports={layout:layout,palette:pal,route:route,chart:chart,create:create};
