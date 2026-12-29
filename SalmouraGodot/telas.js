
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
function gd_dentro(m,_b,_x,_y){
return ((_x>=_b[0])&&(_y>=_b[1])&&(_x<(_b[0]+_b[2]))&&(_y<(_b[1]+_b[3])));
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
function gd_fundo(m,_titulo){var _j;
gd_caixa(m,0,0,1024,600,0,m.pal.fundo);
gd_caixa(m,0,0,1024,82,0,m.pal.painel);
gd_caixa(m,0,82,1024,2,0,m.pal.borda);
for(_j=0;_j<3;_j++){
gd_caixa(m,(48+(_j*16)),(29+(_j*4)),7,(26-(_j*8)),2,m.pal.agua);
gd_caixa(m,(969-(_j*16)),(29+(_j*4)),7,(26-(_j*8)),2,m.pal.agua);
}
gd_texto(m,512,42,_titulo,2,m.pal.gelo);
}
function gd_botao(m,_b,_rotulo,_ativo){var _base,_centro,_cor,_j,_lado,_x,_y;
_cor=(_ativo?m.pal.fundo:m.pal.gelo);
_base=(_ativo?m.pal.ouro:m.pal.escuro);
gd_caixa(m,_b[0],_b[1],_b[2],_b[3],12,(_ativo?65336:m.pal.borda));
gd_caixa(m,(_b[0]+2),(_b[1]+2),(_b[2]-4),(_b[3]-4),10,_base);
_x=(_b[0]+Math.min(30,(_b[2]>>3)));
_y=(_b[1]+(_b[3]>>1));
_centro=(_b[0]+(_b[2]>>1));
if((_rotulo==="CONTINUAR")){
gd_triangulo(m,(_x-5),(_y-11),(_x-5),(_y+11),(_x+10),_y,_cor);
_centro=(_centro+12);
}else{
if(((_rotulo==="NOVO JOGO")&&(_b[3]>=96))){
_x=_centro;
_y=(_y-22);
gd_traco(m,(_x-60),(_y+10),(_x-36),(_y+10),2,_cor);
gd_traco(m,(_x+36),(_y+10),(_x+60),(_y+10),2,_cor);
gd_triangulo(m,(_x-23),(_y-4),(_x+24),(_y-4),(_x+11),(_y+9),_cor);
gd_triangulo(m,(_x-23),(_y-4),(_x-14),(_y+9),(_x+11),(_y+9),_cor);
gd_caixa(m,(_x-11),(_y-16),20,12,2,_cor);
gd_caixa(m,(_x-7),(_y-13),5,5,0,_base);
gd_caixa(m,(_x+1),(_y-13),5,5,0,_base);
gd_traco(m,(_x-6),(_y-16),(_x-6),(_y-25),2,_cor);
gd_triangulo(m,(_x-6),(_y-25),(_x-6),(_y-19),(_x-17),(_y-22),_cor);
for(_j=0;_j<5;_j++){
gd_traco(m,((_x-26)+(_j*11)),(_y+15),((_x-21)+(_j*11)),(_y+13),2,_cor);
gd_traco(m,((_x-21)+(_j*11)),(_y+13),((_x-15)+(_j*11)),(_y+15),2,_cor);
}
_y=(_y+46);
}else{
if((_rotulo==="VISITAR TORRE")){
gd_traco(m,(_x-8),(_y+12),(_x+8),(_y+12),3,_cor);
gd_caixa(m,(_x-5),(_y-4),11,16,1,_cor);
gd_caixa(m,(_x-4),(_y-10),9,4,0,_cor);
gd_triangulo(m,(_x-7),(_y-12),(_x+7),(_y-12),_x,(_y-17),_cor);
gd_traco(m,(_x-5),(_y+3),(_x+5),_y,3,_base);
gd_traco(m,(_x-14),(_y-7),(_x-9),(_y-8),2,_cor);
gd_traco(m,(_x+9),(_y-8),(_x+14),(_y-7),2,_cor);
_centro=(_centro+16);
}else{
if((_rotulo==="NOVO JOGO")){
gd_traco(m,(_x-9),_y,(_x+9),_y,4,_cor);
gd_traco(m,_x,(_y-9),_x,(_y+9),4,_cor);
_centro=(_centro+12);
}else{
if((_rotulo==="TREINO")){
_x=(_x+7);
gd_disco(m,_x,_y,16,_cor);
gd_disco(m,_x,_y,13,_base);
gd_disco(m,_x,_y,3,_cor);
for(var idx2=0;idx2<[(-1),1].length;idx2++){_lado=[(-1),1][idx2];{
gd_traco(m,(_x+(_lado*10)),_y,(_x+(_lado*21)),_y,3,_cor);
gd_traco(m,_x,(_y+(_lado*10)),_x,(_y+(_lado*21)),3,_cor);
}}
_centro=(_centro+16);
}else{
if(((_rotulo==="VOLTAR")||(_rotulo==="SAIR"))){
gd_traco(m,(_x-4),_y,(_x+6),(_y-9),3,_cor);
gd_traco(m,(_x-4),_y,(_x+6),(_y+9),3,_cor);
_centro=(_centro+9);
}
}
}
}
}
}
gd_texto(m,_centro,_y,_rotulo,1,_cor);
}
function gd_sombra(m,_x,_y,_s,_tam,_cor){
gd_legenda(m,((_x+_tam)+1),((_y+_tam)+1),_s,_tam,m.pal.fundo);
gd_legenda(m,_x,_y,_s,_tam,_cor);
}
function gd_campanha(m,_s){var _a,_b,_distancia;
_a=m.r.Jogar;
_b=m.r.Novo;
_distancia=((_b[1]-_a[1])-_a[3]);
if(((!_s.salvo)&&(_a[0]===_b[0])&&(_a[2]===_b[2])&&(_distancia>=0)&&(_distancia<=24))){
return [_a[0],_a[1],_a[2],((_b[1]+_b[3])-_a[1])];
}
return _a;
}
function gd_capa(m,_s){var _b,_rodape,_x,_y;
_x=m.r.Marca[0];
_y=m.r.Marca[1];
gd_sombra(m,_x,(_y+16),m.c.local,1,m.pal.gelo);
gd_sombra(m,(_x-3),(_y+77),m.c.titulo,3,65432);
gd_caixa(m,_x,(_y+132),64,5,1,m.pal.ouro);
gd_sombra(m,(_x+76),(_y+134),m.c.subtitulo,1,m.pal.papel);
gd_botao(m,m.r.Sair,"SAIR",(_s.indice===4));
if(_s.confirmar){
_b=_s.caixa;
gd_caixa(m,_b.Pergunta[0],_b.Pergunta[1],_b.Pergunta[2],_b.Pergunta[3],12,m.pal.fundo);
gd_texto(m,(_b.Pergunta[0]+(_b.Pergunta[2]>>1)),(_b.Pergunta[1]+(_b.Pergunta[3]>>1)),"Substituir a partida salva?",1,m.pal.papel);
gd_botao(m,_b.Cancelar,"VOLTAR",(_s.indice===0));
gd_botao(m,_b.Substituir,"RECOMEÇAR",(_s.indice===1));
return;
}
gd_botao(m,gd_campanha(m,_s),(_s.salvo?"CONTINUAR":"NOVO JOGO"),(_s.indice===0));
if(_s.salvo){
gd_botao(m,m.r.Novo,"NOVO JOGO",(_s.indice===1));
}
gd_botao(m,m.r.Visita,"VISITAR TORRE",(_s.indice===2));
gd_botao(m,m.r.Treino,"TREINO",(_s.indice===3));
_rodape=m.c.autoria;
if((_s.indice===2)){
_rodape="Explore a torre sem alterar a campanha.";
}else{
if((_s.indice===3)){
_rodape="Pratique a mira e a esquiva sem salvar.";
}else{
if((_s.salvo&&(_s.indice===1))){
_rodape="Recomece a história de Dalva.";
}else{
if(_s.salvo){
_rodape=(((_s.sala+"   /   Vigor ")+String(gdInt(_s.vida)))+"%");
}
}
}
}
gd_sombra(m,m.r.Rodape[0],(m.r.Rodape[1]+(m.r.Rodape[3]>>1)),(_s.aviso?_s.aviso:_rodape),1,m.pal.papel);
}
function gd_alvo_menu(m,_s,_x,_y){
if(gd_dentro(m,m.r.Sair,_x,_y)){
return 4;
}
if(_s.confirmar){
if(gd_dentro(m,_s.caixa.Cancelar,_x,_y)){
return 0;
}
return (gd_dentro(m,_s.caixa.Substituir,_x,_y)?1:(-1));
}
if(gd_dentro(m,gd_campanha(m,_s),_x,_y)){
return 0;
}
if((_s.salvo&&gd_dentro(m,m.r.Novo,_x,_y))){
return 1;
}
if(gd_dentro(m,m.r.Visita,_x,_y)){
return 2;
}
return (gd_dentro(m,m.r.Treino,_x,_y)?3:(-1));
}
function gd_navegar(m,_s,_dx,_dy){var _i;
_i=_s.indice;
if(((!_dx)&&(!_dy))){
return _i;
}
if(_s.confirmar){
return (1-_i);
}
if((_i===4)){
return (((_dy>0)||(_dx<0))?0:3);
}
if(_dx){
if(((_i===3)&&(!_s.salvo))){
return 0;
}
return ((_i+2)%4);
}
if((_dy<0)){
return ((_i===0)?4:((_i===2)?0:(_i-1)));
}
if((_i===0)){
return (_s.salvo?1:2);
}
return ((_i===2)?3:4);
}
function gd_icone(m,_item,_x,_y,_tinta,_base){var _i;
if((_item==="cantil")){
gd_traco(m,_x,(_y-11),_x,(_y+2),7,_tinta);
gd_disco(m,_x,(_y+3),8,_tinta);
}else{
if((_item==="sinalizador")){
gd_caixa(m,(_x-14),(_y-8),28,8,2,_tinta);
gd_traco(m,(_x-7),_y,(_x-11),(_y+10),7,_tinta);
gd_traco(m,_x,_y,_x,(_y+4),3,_tinta);
}else{
if((_item==="cartuchos")){
for(_i=0;_i<3;_i++){
gd_caixa(m,((_x-11)+(_i*9)),(_y-10),6,20,3,_tinta);
}
}else{
if((_item==="volante")){
gd_disco(m,_x,_y,12,_tinta);
gd_disco(m,_x,_y,9,_base);
gd_traco(m,(_x-10),_y,(_x+10),_y,3,_tinta);
gd_traco(m,_x,(_y-10),_x,(_y+10),3,_tinta);
}else{
if(gdHas(["chave","resgate","cobre","ferro","vidro","torre"],_item)){
gd_disco(m,(_x-7),_y,8,_tinta);
gd_disco(m,(_x-7),_y,5,_base);
gd_traco(m,(_x+1),_y,(_x+13),_y,4,_tinta);
gd_caixa(m,(_x+9),_y,4,7,0,_tinta);
}else{
if((_item==="farol")){
gd_caixa(m,(_x-5),(_y-5),10,17,2,_tinta);
gd_disco(m,_x,(_y-9),4,_tinta);
gd_traco(m,(_x-13),(_y-7),(_x-7),(_y-9),3,_tinta);
gd_traco(m,(_x+13),(_y-7),(_x+7),(_y-9),3,_tinta);
}else{
gd_caixa(m,(_x-9),(_y-11),18,22,3,_tinta);
gd_caixa(m,(_x-7),(_y-9),14,18,1,_base);
for(_i=0;_i<3;_i++){
gd_caixa(m,(_x-4),((_y-6)+(_i*5)),8,2,0,_tinta);
}
}
}
}
}
}
}
}
function gd_carta(m,_b,_bilhete,_tamanho){var _a,_h,_i,_passo,_recuo,_v,_w,_x,_y;
_a=gd_linhas(m,_bilhete,25);
_x=_b[0];
_y=_b[1];
_w=_b[2];
_h=_b[3];
_recuo=((_tamanho===1)?29:56);
_passo=((_tamanho===1)?38:54);
gd_caixa(m,(_x+4),(_y+4),_w,_h,8,18819);
gd_caixa(m,_x,_y,_w,_h,8,65299);
gd_caixa(m,((_x+_recuo)-12),(_y+12),2,(_h-24),0,51879);
for(_i=0;_i<_a.length;_i++){
_v=((_y+14)+(_passo*_i));
gd_caixa(m,((_x+_recuo)-8),((_v+_passo)-1),((_w-_recuo)-10),1,0,46417);
gd_legenda(m,(_x+_recuo),(_v+(_passo>>1)),_a[_i],_tamanho,m.pal.fundo);
}
gd_texto(m,((_x+_w)-98),((_y+_h)-25),"Anselmo",1,29285);
}
function gd_passo(m,_n){
return Math.min(56,gdInt((Number(m.r.Lista[3])/Math.max(_n,1))));
}
function gd_linha(m,_i,_n){var _h;
_h=gd_passo(m,_n);
return [m.r.Lista[0],(m.r.Lista[1]+(_h*_i)),m.r.Lista[2],(_h-8)];
}
function gd_miniatura(m){
return [(m.r.Vitrine[0]+10),(m.r.Vitrine[1]+10),384,288];
}
function gd_acao_item(m,_s,_x,_y,_confirmar){var _atual,_i;
if(gd_dentro(m,m.r.Voltar,_x,_y)){
return (-1);
}
if(((!_s.treino)&&gd_dentro(m,m.r.Mapa,_x,_y))){
return (-2);
}
if((_s.itens.length===0)){
return (-3);
}
_atual=_s.itens[_s.indice];
if(((_atual==="bilhete")&&(_confirmar||gd_dentro(m,m.r.Usar,_x,_y)||gd_dentro(m,m.r.Vitrine,_x,_y)||gd_dentro(m,gd_linha(m,_s.indice,_s.itens.length),_x,_y)))){
return (-4);
}
if(((_atual==="cantil")&&(_s.vida<100)&&(_confirmar||gd_dentro(m,m.r.Usar,_x,_y)))){
return (-5);
}
for(_i=0;_i<_s.itens.length;_i++){
if(gd_dentro(m,gd_linha(m,_i,_s.itens.length),_x,_y)){
return _i;
}
}
return (-3);
}
function gd_pertences(m,_s){var _atual,_b,_base,_centro,_chave,_i,_item,_k,_n,_nome,_quant,_rect,_tinta,_trechos,_v;
gd_fundo(m,"PERTENCES");
_n=_s.itens.length;
_atual="";
for(_i=0;_i<_n;_i++){
_item=_s.itens[_i];
_b=gd_linha(m,_i,_n);
_v=(_b[1]+(_b[3]>>1));
_tinta=((_i===_s.indice)?m.pal.ouro:m.pal.agua);
_base=((_i===_s.indice)?10825:m.pal.painel);
gd_caixa(m,_b[0],_b[1],_b[2],_b[3],6,_base);
gd_icone(m,_item,(_b[0]+32),_v,_tinta,_base);
_nome=m.c.nomes[_item];
_quant=0;
for(var idx3=0;idx3<_s.mochila.length;idx3++){_chave=_s.mochila[idx3];{
if((_chave===_item)){
_quant=(_quant+1);
}
}}
if((_item==="cartuchos")){
_quant=_s.municao;
}
if(((_quant>1)||(_item==="cartuchos"))){
_nome=(_nome+(" x"+String(gdInt(_quant))));
}
gd_legenda(m,(_b[0]+65),_v,_nome,1,((_i===_s.indice)?m.pal.ouro:m.pal.papel));
if((_i===_s.indice)){
_atual=_item;
}
}
if((!_n)){
gd_legenda(m,(m.r.Lista[0]+12),(m.r.Lista[1]+26),"Bolsos vazios.",1,m.pal.cinza);
}else{
if((_atual==="bilhete")){
gd_carta(m,m.r.Vitrine,_s.bilhete,1);
gd_botao(m,m.r.Usar,"LER",true);
}else{
_rect=gd_miniatura(m);
gd_caixa(m,(_rect[0]-4),(_rect[1]-4),392,296,6,m.pal.borda);
gd_caixa(m,_rect[0],_rect[1],384,288,0,4325);
_trechos=gd_linhas(m,m.c.descricoes[_atual],25);
for(_k=0;_k<_trechos.length;_k++){
gd_legenda(m,(m.r.Vitrine[0]+10),((m.r.Vitrine[1]+324)+(_k*27)),_trechos[_k],1,m.pal.papel);
}
_centro=(m.r.Gestos[0]+(m.r.Gestos[2]>>1));
gd_texto(m,_centro,(m.r.Gestos[1]+13),"Arraste para girar",1,m.pal.gelo);
gd_texto(m,_centro,(m.r.Gestos[1]+43),((_atual==="farol")?"Segure no mar":"Pinça para zoom"),1,m.pal.cinza);
if((_atual==="cantil")){
if((_s.vida<100)){
gd_botao(m,m.r.Usar,"USAR",true);
}else{
gd_texto(m,(m.r.Usar[0]+(m.r.Usar[2]>>1)),(m.r.Usar[1]+(m.r.Usar[3]>>1)),"Vigor cheio",1,m.pal.gelo);
}
}
}
}
gd_botao(m,m.r.Voltar,"VOLTAR",((_atual!=="bilhete")&&(_atual!=="cantil")));
if((!_s.treino)){
gd_botao(m,m.r.Mapa,"MAPA",false);
}
}
function gd_leitura(m,_s){
gd_fundo(m,"BILHETE DO ANSELMO");
gd_carta(m,m.r.Folha,_s.bilhete,2);
gd_botao(m,m.r.Voltar,"VOLTAR",true);
}
function gd_pistas(m,_s){var _folha,_j,_parte,_partes,_x,_y;
gd_fundo(m,((("PISTAS   /   "+String((_s.indice+1)))+" DE ")+String(_s.total)));
_folha=m.r.Folha;
_x=(_folha[0]+36);
_y=(_folha[1]+37);
gd_caixa(m,_folha[0],_folha[1],_folha[2],_folha[3],9,m.pal.painel);
gd_caixa(m,(_x-18),(_y-17),4,34,2,m.pal.ouro);
gd_legenda(m,_x,_y,_s.nota[0],1,m.pal.ouro);
_y=(_y+50);
for(_j=1;_j<_s.nota.length;_j++){
_partes=gd_linhas(m,_s.nota[_j],48);
for(var idx4=0;idx4<_partes.length;idx4++){_parte=_partes[idx4];{
gd_legenda(m,_x,_y,_parte,1,m.pal.papel);
_y=(_y+34);
}}
_y=(_y+10);
}
gd_botao(m,m.r.Voltar,"VOLTAR",false);
gd_botao(m,m.r.Anterior,"ANTERIOR",false);
gd_botao(m,m.r.Proxima,"PRÓXIMA",true);
}
function gd_quadro(m,_mares){var _b,_dias,_i,_passo_y,_x,_y;
gd_fundo(m,"QUADRO DE MARÉS");
_b=m.r.Tabela;
_x=_b[0];
_y=_b[1];
_passo_y=gdInt((Number(_b[3])/5.0));
_dias=["SEGUNDA","TERÇA","QUARTA","QUINTA","SEXTA"];
for(_i=0;_i<5;_i++){
gd_legenda(m,(_x+20),(_y+(_passo_y>>1)),_dias[_i],2,m.pal.papel);
gd_texto(m,((_x+_b[2])-92),(_y+(_passo_y>>1)),(_mares[_i]+" m"),2,m.pal.ouro);
gd_caixa(m,_x,((_y+_passo_y)-1),_b[2],2,0,m.pal.borda);
_y=(_y+_passo_y);
}
gd_texto(m,512,460,"Preamar da semana. Medido por Anselmo.",1,m.pal.cinza);
gd_botao(m,m.r.Voltar,"VOLTAR",true);
}
function gd_resultado(m,_s){var _b,_centro,_cor,_i,_t,_topo,_w,_x,_y;
gd_caixa(m,0,0,1024,600,0,m.pal.fundo);
_b=m.r.Luz;
_y=(_b[1]+(_b[3]>>1));
_x=(_b[0]+(_b[2]>>1));
_cor=(_s.venceu?m.pal.ouro:m.pal.aviso);
for(_i=0;_i<5;_i++){
_w=((_b[2]>>1)-(_i*24));
gd_caixa(m,(_x-_w),((_y-18)+(_i*8)),(_w*2),4,1,m.pal.borda);
}
gd_disco(m,_x,_y,44,m.pal.borda);
gd_disco(m,_x,_y,39,m.pal.fundo);
gd_disco(m,_x,_y,27,_cor);
gd_disco(m,(_x-6),(_y-7),12,m.pal.papel);
_centro=(m.r.Resumo[0]+(m.r.Resumo[2]>>1));
_topo=m.r.Resumo[1];
gd_texto(m,_centro,(_topo+48),(_s.venceu?"A LUZ VOLTOU":"O SAL VENCEU"),3,_cor);
if(_s.venceu){
gd_texto(m,_centro,(_topo+133),("Dois sobreviventes a salvo   /   Vigor "+String(gdInt(_s.vida))),1,m.pal.gelo);
}else{
gd_texto(m,_centro,(_topo+133),(_s.campanha?"Você volta ao último ponto salvo.":"A partida salva está intacta."),1,m.pal.gelo);
}
gd_texto(m,_centro,(_topo+176),(((String(_s.salas)+" salas visitadas    /    ")+String(_s.criaturas))+" criaturas vencidas"),1,m.pal.papel);
_t=gdInt(_s.tempo);
gd_texto(m,_centro,(_topo+217),(((("Tempo de exploração    "+String(gdInt((_t/60.0))))+" min ")+String((_t%60)))+" s"),1,m.pal.cinza);
gd_botao(m,m.r.Voltar,"CONTINUAR",true);
}
function gd_mapa(m,_s){var _a,_anterior,_b,_chave,_cor,_i,_marcado,_nomes,_par,_passo_id,_viu;
gd_fundo(m,"MAPA DO ILHÉU");
gd_caixa(m,42,111,328,132,14,m.pal.painel);
_nomes=["Você está aqui","Caminho marcado","Sala visitada"];
for(_i=0;_i<3;_i++){
gd_caixa(m,64,(130+(_i*38)),18,18,4,[m.pal.ouro,m.pal.agua,m.pal.escuro][_i]);
gd_legenda(m,100,(139+(_i*38)),_nomes[_i],1,m.pal.gelo);
}
gd_texto(m,810,124,"TRAÇAR ROTA",1,m.pal.agua);
gd_texto(m,810,164,"Toque na sala ou use A",1,m.pal.gelo);
gd_texto(m,810,198,"Repita para limpar",1,m.pal.cinza);
gd_texto(m,810,231,"X abre as pistas",1,m.pal.cinza);
_a=[];
_b=[];
for(var idx5=0;idx5<m.r.linhas.length;idx5++){_par=m.r.linhas[idx5];{
_a=m.r.botoes[_par[0]];
_b=m.r.botoes[_par[1]];
gd_traco(m,_a[0],_a[1],_b[0],_b[1],6,m.pal.borda);
}}
_anterior=_s.sala;
for(var idx6=0;idx6<_s.rota.length;idx6++){_passo_id=_s.rota[idx6];{
_a=m.r.botoes[_anterior];
_b=m.r.botoes[_passo_id];
gd_traco(m,_a[0],_a[1],_b[0],_b[1],6,m.pal.agua);
_anterior=_passo_id;
}}
for(var idx7=0;idx7<m.r.ordem.length;idx7++){_chave=m.r.ordem[idx7];{
_b=m.r.botoes[_chave];
_marcado=gdHas(_s.rota,_chave);
_viu=gdHas(_s.visitados,_chave);
_cor=((_chave===_s.sala)?m.pal.ouro:((_chave===_s.destino)?m.pal.agua:(_viu?m.pal.escuro:m.pal.painel)));
if((_s.cursor===_chave)){
gd_caixa(m,_b[2],(_b[3]+2),_b[4],(_b[5]-4),11,m.pal.papel);
gd_caixa(m,(_b[2]+2),(_b[3]+4),(_b[4]-4),(_b[5]-8),10,m.pal.fundo);
}
if(_marcado){
gd_caixa(m,(_b[2]+3),(_b[3]+4),(_b[4]-6),(_b[5]-8),9,m.pal.agua);
}
gd_caixa(m,(_b[2]+5),(_b[3]+6),(_b[4]-10),(_b[5]-12),8,_cor);
gd_texto(m,_b[0],_b[1],_s.nomes[_chave],1,(((_cor===m.pal.ouro)||(_cor===m.pal.agua))?m.pal.fundo:((_viu||_marcado)?m.pal.gelo:m.pal.cinza)));
}}
if(_s.rota.length){
gd_texto(m,512,462,((("Destino   "+_s.nomes[_s.destino])+"     /     Próxima   ")+_s.nomes[_s.rota[0]]),1,m.pal.agua);
}else{
gd_texto(m,512,462,_s.objetivo,1,m.pal.ouro);
}
gd_texto(m,309,542,((((_s.placas[0]+"    ")+_s.placas[1])+"    ")+_s.placas[2]),1,m.pal.gelo);
gd_botao(m,m.r.Pistas,"PISTAS",false);
gd_botao(m,m.r.Voltar,"VOLTAR",false);
}
function gd_exibir(m,_nome,_estado){
(m.comandos.length=0);
if(_nome==="Menu"){
gd_capa(m,_estado);
}else if(_nome==="Pertences"){
gd_pertences(m,_estado);
}else if(_nome==="Leitura"){
gd_leitura(m,_estado);
}else if(_nome==="Pistas"){
gd_pistas(m,_estado);
}else if(_nome==="Quadro"){
gd_quadro(m,_estado.mares);
}else if(_nome==="Resultado"){
gd_resultado(m,_estado);
}else if(_nome==="Mapa"){
gd_mapa(m,_estado);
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
var pages={"Menu":{"Marca":[46,98,468,154],"Sair":[46,24,127,52],"Jogar":[46,412,244,54],"Novo":[46,484,244,54],"Visita":[303,412,244,54],"Treino":[303,484,244,54],"Rodape":[46,546,520,38]},"Confirmacao":{"Pergunta":[52,392,508,60],"Cancelar":[52,464,240,54],"Substituir":[316,464,244,54]},"Pertences":{"Lista":[80,110,420,402],"Vitrine":[550,110,426,390],"Usar":[80,520,200,54],"Voltar":[300,520,200,54],"Mapa":[520,524,200,54],"Gestos":[734,520,266,60]},"Leitura":{"Folha":[56,110,912,382],"Voltar":[388,520,248,54]},"Pistas":{"Folha":[76,106,872,384],"Voltar":[144,511,220,54],"Anterior":[402,511,220,54],"Proxima":[660,511,220,54]},"Quadro":{"Tabela":[268,102,488,320],"Voltar":[432,510,160,54]},"Resultado":{"Luz":[232,44,560,128],"Resumo":[100,183,824,246],"Voltar":[404,468,216,56]},"Mapa":{"botoes":{"galpao":[747,406,652,379,190,54],"corredor":[512,406,417,379,190,54],"alojamento":[277,406,182,379,190,54],"maquinas":[512,349,417,322,190,54],"atrio":[512,292,417,265,190,54],"arquivo":[314,292,219,265,190,54],"cartas":[116,292,21,265,190,54],"oficina":[710,292,615,265,190,54],"bombas":[908,292,813,265,190,54],"radio":[512,235,417,208,190,54],"vigia":[512,178,417,151,190,54],"lanterna":[512,121,417,94,190,54]},"vizinhos":{"galpao":["corredor","bombas","oficina","galpao"],"corredor":["alojamento","galpao","maquinas","corredor"],"alojamento":["cartas","corredor","arquivo","alojamento"],"maquinas":["arquivo","oficina","atrio","corredor"],"atrio":["arquivo","oficina","radio","maquinas"],"arquivo":["cartas","atrio","arquivo","alojamento"],"cartas":["cartas","arquivo","cartas","cartas"],"oficina":["atrio","bombas","oficina","galpao"],"bombas":["oficina","bombas","bombas","bombas"],"radio":["arquivo","oficina","vigia","atrio"],"vigia":["arquivo","oficina","lanterna","radio"],"lanterna":["arquivo","oficina","lanterna","vigia"]},"linhas":[["galpao","corredor"],["corredor","alojamento"],["corredor","maquinas"],["maquinas","atrio"],["atrio","radio"],["atrio","arquivo"],["atrio","oficina"],["arquivo","cartas"],["oficina","bombas"],["radio","vigia"],["vigia","lanterna"]],"ordem":["galpao","corredor","alojamento","maquinas","atrio","arquivo","cartas","oficina","bombas","radio","vigia","lanterna"],"Pistas":[611,515,166,54],"Voltar":[793,515,183,54]}};
var catalog={"titulo":"SALMOURA","local":"ILHÉU RASO  /  INVERNO DE 1963","subtitulo":"ESTAÇÃO DE MARÉS","autoria":"Uma história de Dalva Reis","nomes":{"sinalizador":"Sinalizador","cartuchos":"Cartuchos","cantil":"Cantil de água doce","bilhete":"Bilhete do Anselmo","chave":"Chave de latão","fusivel":"Fusível de vidro","cobre":"Chave de cobre","ferro":"Chave de ferro","vidro":"Chave verde","torre":"Chave branca","resgate":"Chave de socorro","volante":"Volante","farol":"Ilhéu Raso"},"descricoes":{"sinalizador":"Pistola de sinais. Queima sal como papel.","cartuchos":"Munição do sinalizador.","cantil":"Lava o sal da pele. Use para recuperar vigor.","resgate":"Para o baú ao lado dos beliches no alojamento.","cobre":"Porta oeste do arquivo. Leva à sala de cartas.","ferro":"Abre a porta das bombas, no fundo da oficina.","vidro":"Abre a porta da vigia, junto ao rádio.","torre":"Destranca a lanterna no alto da torre.","volante":"Roda de válvula para os tanques da casa de bombas.","chave":"Plaqueta gasta da casa de máquinas.","fusivel":"Trinta ampères. Serve no painel do gerador.","farol":"Lembrança da noite em que o farol voltou a girar."},"modelos":{"resgate":"chave"},"giro_objeto":26.0,"giro_maquete":14.0,"sensibilidade":1.0,"espera_onda":350,"focal":1.25,"distancia_objeto":0.79,"distancia_maquete":8.4};
var palette={"fundo":2147,"painel":4325,"borda":8777,"escuro":4583,"agua":19960,"gelo":46875,"ouro":64906,"papel":61339,"cinza":38034,"aviso":64560};
// Adaptadores das folhas e da camera. Posicoes, comandos e gestos vem do GDScript.
var m={comandos:[],c:catalog,pal:palette};
function draw(nome,s) {
    m.r=pages[nome];
    gd_exibir(m,nome,s);
    c3dCanvas(System,m.comandos);
}
function inside(nome,id,p) {
    return !!p && gd_dentro(m,pages[nome][id],p.x,p.y);
}
function menu(s,p) {
    m.r=pages.Menu;
    return p ? gd_alvo_menu(m,s,p.x,p.y) : -1;
}
function item(s,p,ok) {
    m.r=pages.Pertences;
    return gd_acao_item(m,s,p?p.x:-1,p?p.y:-1,!!ok);
}
function preview() {
    m.r=pages.Pertences;
    var b=gd_miniatura(m);
    return {x:b[0],y:b[1],w:b[2],h:b[3]};
}
module.exports={draw:draw,inside:inside,menu:menu,item:item,preview:preview,
    pages:pages,catalog:catalog,navigate:function(s,dx,dy){ return gd_navegar(m,s,dx,dy); }};

module.exports.session=(function(){
var m={"introducao":"O farol apagou há três noites. A capitania mandou você, Dalva Reis, mecânica, descobrir por quê.\nO bote raspou em algo duro ao entrar no galpão. Não era pedra. Era sal.","entrada":500,"fechar":260,"intervalo":260,"abrir":320,"queda":2300,"derrota":500,"resgate":900,"suavizar":true};
function gd_selecionar(m,_indice,_confirmar,_salvo,_invalido,_voltar){
if(_confirmar){
if((_voltar||(_indice===0)||(_indice===4))){
return "titulo";
}
return ((_indice===1)?"nova":"");
}
if(_voltar){
return "";
}
if((_indice===4)){
return "sair";
}
if((_indice===2)){
return "visita";
}
if((_indice===3)){
return "treino";
}
if(((_indice===0)&&_salvo)){
return "continuar";
}
if(((_indice===0)||(_indice===1))){
return ((_salvo||_invalido)?"confirmar":"nova");
}
return "";
}
function gd_acao_treino(m,_porta,_limpo,_reles,_otica){
if(_porta){
return "MENU";
}
if(((!_limpo)||_otica)){
return "";
}
return (_reles?"LENTE":"RELÉS");
}
function gd_dica_treino(m,_acao,_completo){
if((_acao==="MENU")){
return "Sair do treino e voltar ao menu";
}
if(_completo){
return "Treino concluído   /   Use Sair ou uma porta";
}
if(((_acao==="RELÉS")||(_acao==="LENTE"))){
return "Teste o mecanismo ou use uma porta para sair";
}
return "Mire e dispare   /   Portas voltam ao menu";
}
function gd_apos_resultado(m,_modo,_venceu,_controle,_sair){
if((_venceu||_sair||(!_controle)||gdHas(["treino","visita"],_modo))){
return "titulo";
}
return "retomar";
}
function gd_persistencia(m,_modo,_vida,_fim){
if(((_modo!=="campanha")||(_vida<=0))){
return "";
}
return (_fim?"apagar":"gravar");
}
function gd_anterior(m,_tela,_via_bolsa){
if((_tela==="pistas")){
return "mapa";
}
if(((_tela==="bilhete")||((_tela==="mapa")&&_via_bolsa))){
return "itens";
}
return "jogo";
}
function gd_resumo(m,_modo,_venceu,_vida,_tempo,_salas,_criaturas){var _r;
_r={};
_r.venceu=_venceu;
_r.campanha=(_modo==="campanha");
_r.vida=_vida;
_r.tempo=gdInt(_tempo);
_r.salas=_salas;
_r.criaturas=_criaturas;
return _r;
}
function gd_paginas(m){var _linha,_linhas;
_linhas=[];
for(var idx1=0;idx1<m.introducao.split("\n").length;idx1++){_linha=m.introducao.split("\n")[idx1];{
if((_linha!=="")){
_linhas.push(_linha);
}
}}
return _linhas;
}
function gd_iniciar(m,_s,_tipo){
_s.tipo=_tipo;
_s.tempo=0.0;
_s.ativo=true;
_s.trocou=false;
_s.espera=((_tipo==="morte")?m.queda:0);
_s.saida=((_tipo==="porta")?m.fechar:((_tipo==="morte")?m.derrota:((_tipo==="fim")?m.resgate:0)));
_s.pausa=((_tipo==="porta")?m.intervalo:0);
_s.chegada=((_tipo==="porta")?m.abrir:((_tipo==="entrada")?m.entrada:0));
_s.brilho=((_tipo==="entrada")?0.0:1.0);
}
function gd_avancar(m,_s,_ms){var _t;
if((!_s.ativo)){
return "";
}
_s.tempo=(_s.tempo+Math.max(0.0,_ms));
_t=(_s.tempo-_s.espera);
if((_t<0.0)){
return "";
}
if((_t<_s.saida)){
_s.brilho=(1.0-gd_curva(m,(_t/_s.saida)));
return "";
}
if((_t<(_s.saida+_s.pausa))){
_s.brilho=0.0;
return "";
}
if(((_s.tipo==="porta")&&(!_s.trocou))){
_s.brilho=0.0;
_s.trocou=true;
return "trocar";
}
_t=(_t-(_s.saida+_s.pausa));
if((_t<_s.chegada)){
_s.brilho=((_s.chegada>0)?gd_curva(m,(Math.max(_t,0.0)/_s.chegada)):0.0);
return "";
}
_s.ativo=false;
_s.brilho=(gdHas(["entrada","porta"],_s.tipo)?1.0:0.0);
return "concluir";
}
function gd_curva(m,_t){
return (m.suavizar?((_t*_t)*(3.0-(2.0*_t))):_t);
}
return {selecionar:function(a0,a1,a2,a3,a4){return gd_selecionar(m,a0,a1,a2,a3,a4);},acao_treino:function(a0,a1,a2,a3){return gd_acao_treino(m,a0,a1,a2,a3);},dica_treino:function(a0,a1){return gd_dica_treino(m,a0,a1);},apos_resultado:function(a0,a1,a2,a3){return gd_apos_resultado(m,a0,a1,a2,a3);},persistencia:function(a0,a1,a2){return gd_persistencia(m,a0,a1,a2);},anterior:function(a0,a1){return gd_anterior(m,a0,a1);},resumo:function(a0,a1,a2,a3,a4,a5){return gd_resumo(m,a0,a1,a2,a3,a4,a5);},paginas:function(){return gd_paginas(m);},iniciar:function(a0,a1){return gd_iniciar(m,a0,a1);},avancar:function(a0,a1){return gd_avancar(m,a0,a1);}};
})();
