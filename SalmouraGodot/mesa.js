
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
function gd_dentro(m,_p,_x,_y){var _a,_b;
_a=(_p[0]-(_p[2]>>1));
_b=(_p[1]-(_p[3]>>1));
return ((_x>=_a)&&(_y>=_b)&&(_x<(_a+_p[2]))&&(_y<(_b+_p[3])));
}
function gd_agir(m,_dx,_dy,_acao,_x,_y){var _j,_n;
if(gd_dentro(m,m.tela.voltar,_x,_y)){
return (-1);
}
_n=m.tela.pecas.length;
if(m.tela.discos){
if((gd_dentro(m,m.tela.abrir,_x,_y)||_acao)){
return (-4);
}
m.cursor=(((m.cursor+_dx)+3)%3);
for(_j=0;_j<3;_j++){
if(gd_dentro(m,m.tela.pecas[_j],_x,_y)){
m.cursor=_j;
_dy=(-1);
}else{
if(gd_dentro(m,m.tela.pecas[(_j+3)],_x,_y)){
m.cursor=_j;
_dy=1;
}
}
}
m.rodas[m.cursor]=(((m.rodas[m.cursor]+10)-_dy)%10);
return ((_dx||_dy)?(-5):(-6));
}
if(gd_dentro(m,m.tela.desfazer,_x,_y)){
return (-2);
}
if(gd_dentro(m,m.tela.reiniciar,_x,_y)){
return (-3);
}
if((_dx||_dy)){
m.cursor=((((m.cursor+_dx)+(_dy*m.tela.passo))+_n)%_n);
return (-5);
}
if(_acao){
return m.cursor;
}
for(_j=0;_j<_n;_j++){
if(gd_dentro(m,m.tela.pecas[_j],_x,_y)){
m.cursor=_j;
return _j;
}
}
return (-6);
}
function gd_moldura(m,_p,_borda,_fundo){var _x,_y;
_x=(_p[0]-(_p[2]>>1));
_y=(_p[1]-(_p[3]>>1));
gd_caixa(m,_x,_y,_p[2],_p[3],10,_borda);
gd_caixa(m,(_x+3),(_y+3),(_p[2]-6),(_p[3]-6),8,_fundo);
}
function gd_botao(m,_p,_nome,_quente){
gd_moldura(m,_p,(_quente?m.cores.ouro:m.cores.borda),(_quente?m.cores.ouro:m.cores.escuro));
gd_texto(m,_p[0],_p[1],_nome,1,(_quente?m.cores.fundo:m.cores.gelo));
}
function gd_cadeado(m,_segredo){var _fim,_i,_j,_p,_q,_topo,_u,_x;
if((m.id!=="canal")){
gd_texto(m,512,110,"CADEADO   /   3 DÍGITOS",1,m.cores.agua);
}
for(_i=0;_i<3;_i++){
_p=m.tela.pecas[_i];
_q=m.tela.pecas[(_i+3)];
_x=_p[0];
_topo=((_p[1]+(_p[3]>>1))+12);
_fim=((_q[1]-(_q[3]>>1))-12);
if((m.id==="canal")){
for(_j=0;_j<5;_j++){
_u=((_x-44)+(22*_j));
if((_j<gdInt(_segredo[_i]))){
gd_disco(m,_u,110,5,m.cores.ouro);
}else{
gd_caixa(m,(_u-8),107,16,6,2,m.cores.gelo);
}
}
}
gd_botao(m,_p,"+",false);
gd_botao(m,_q,"-",false);
gd_caixa(m,(_x-(_p[2]>>1)),_topo,_p[2],(_fim-_topo),9,m.cores.painel);
if((m.cursor===_i)){
gd_caixa(m,(_x-(_p[2]>>1)),(_fim-4),_p[2],4,1,m.cores.agua);
}
gd_texto(m,_x,((_topo+_fim)>>1),String(m.rodas[_i]),3,m.cores.ouro);
}
gd_botao(m,m.tela.abrir,"ABRIR",true);
}
function gd_mostrador(m,_i,_x,_y,_a,_dados){var _altura,_ang,_indice,_j,_k,_rad,_w;
if((m.id==="portao")){
gd_disco(m,_x,(_y-14),86,m.cores.borda);
gd_disco(m,_x,(_y-14),79,m.cores.fundo);
for(_j=0;_j<8;_j++){
_ang=((_j*Math.PI)/4.0);
gd_disco(m,(_x+gdInt((68*Math.sin(_ang)))),((_y-14)-gdInt((68*Math.cos(_ang)))),(_j?4:7),(_j?m.cores.cinza:m.cores.ouro));
}
_rad=((_a[_i]*Math.PI)/4.0);
gd_traco(m,_x,(_y-14),(_x+gdInt((56*Math.sin(_rad)))),((_y-14)-gdInt((56*Math.cos(_rad)))),8,(_a[_i]?m.cores.agua:m.cores.ouro));
gd_disco(m,_x,(_y-14),10,m.cores.papel);
gd_texto(m,_x,(_y+92),"ABC"[_i],1,m.cores.gelo);
}else{
if((m.id==="tanques")){
gd_caixa(m,(_x-67),(_y-99),134,154,10,m.cores.fundo);
_k=gdInt(_dados.capacities[_i]);
for(_j=0;_j<_k;_j++){
gd_caixa(m,(_x-59),((_y+30)-(_j*17)),118,14,2,((_j<_a[_i])?m.cores.agua:m.cores.borda));
}
gd_texto(m,_x,(_y+84),(((String(_a[_i])+" / ")+String(_k))+" L"),1,m.cores.gelo);
}else{
gd_caixa(m,(_x-6),(_y-90),12,136,4,m.cores.cinza);
gd_caixa(m,(_x-90),(_y+46),180,9,3,m.cores.cinza);
_altura=(_y+26);
for(_j=0;_j<3;_j++){
_indice=(2-_j);
if((_a[_indice]===_i)){
_w=(41+(_indice*21));
gd_caixa(m,(_x-_w),(_altura-17),(2*_w),34,8,[m.cores.ouro,m.cores.agua,m.cores.gelo][_indice]);
gd_texto(m,_x,_altura,String((_indice+1)),1,m.cores.fundo);
_altura=(_altura-41);
}
}
gd_texto(m,_x,(_y+84),"ABC"[_i],1,m.cores.gelo);
}
}
}
function gd_peca(m,_i,_a,_dados,_origem,_fluxo){var _ativo,_cor,_delta,_face,_j,_p,_raio,_tinta,_tubo,_u,_v,_x,_y;
_p=m.tela.pecas[_i];
_x=_p[0];
_y=_p[1];
_cor=((m.cursor===_i)?m.cores.ouro:((_i===_origem)?m.cores.agua:m.cores.borda));
_ativo=gdHas(_a,_i);
_face=m.cores.painel;
if((m.id==="recife")){
_face=(((_i===5)||(_i===6))?m.cores.cinza:(_ativo?m.cores.agua:m.cores.escuro));
}else{
if(((m.id==="lastro")&&_ativo)){
_face=m.cores.agua;
}else{
if((m.id==="pedido")){
_face=m.cores.escuro;
}
}
}
if(gdHas(["otica","rumo","estrelas"],m.id)){
_raio=(Math.min(_p[2],_p[3])>>1);
gd_disco(m,_x,_y,_raio,_cor);
gd_disco(m,_x,_y,(_raio-4),m.cores.escuro);
if((m.id==="otica")){
_delta=(_a[_i]?23:(-23));
gd_traco(m,(_x-23),(_y-_delta),(_x+23),(_y+_delta),6,m.cores.papel);
}else{
if((m.id==="rumo")){
gd_texto(m,_x,_y,"NLSO"[_i],2,m.cores.gelo);
}else{
if((_a[_a.length-1]===_i)){
gd_disco(m,_x,_y,(_raio-10),m.cores.agua);
}
gd_texto(m,_x,_y,"ABCDE"[_i],1,((_a[_a.length-1]===_i)?m.cores.fundo:m.cores.gelo));
}
}
return;
}
gd_moldura(m,_p,_cor,_face);
if(m.id==="reles"){
gd_disco(m,_x,(_y-39),25,m.cores.borda);
gd_disco(m,_x,(_y-39),20,(_a[_i]?m.cores.ouro:m.cores.fundo));
if(_a[_i]){
gd_disco(m,(_x-6),(_y-45),6,m.cores.papel);
}
gd_caixa(m,(_x-14),_y,28,51,6,m.cores.fundo);
gd_caixa(m,(_x-21),(_y+(_a[_i]?0:35)),42,16,4,(_a[_i]?m.cores.gelo:m.cores.cinza));
gd_texto(m,_x,(_y+68),String((_i+1)),1,m.cores.papel);
}else if(m.id==="pedido"){
if(_i){
gd_caixa(m,(_x-54),(_y-29),108,16,7,m.cores.ouro);
}else{
gd_disco(m,_x,(_y-20),12,m.cores.agua);
}
gd_texto(m,_x,(_y+31),(_i?"LONGO":"BREVE"),1,m.cores.gelo);
}else if(m.id==="lastro"){
_tinta=(_ativo?m.cores.fundo:m.cores.gelo);
gd_disco(m,_x,(_y-40),18,_tinta);
gd_disco(m,_x,(_y-40),13,_face);
gd_caixa(m,(_x-39),(_y-27),78,70,7,_tinta);
gd_texto(m,_x,(_y+7),String(gdInt(_dados.weights[_i])),1,_face);
}else if(m.id==="recife"){
if(gdHas([5,6],_i)){
gd_traco(m,(_x-14),(_y+12),_x,(_y-12),6,m.cores.fundo);
gd_traco(m,_x,(_y-12),(_x+14),(_y+12),6,m.cores.fundo);
gd_traco(m,(_x-14),(_y+12),(_x+14),(_y+12),6,m.cores.fundo);
}else{
if((_i===4)){
gd_texto(m,_x,_y,"X",1,m.cores.ouro);
}else{
if(_ativo){
gd_texto(m,_x,_y,String((gdFind(_a,_i)+1)),1,m.cores.fundo);
}
}
}
}else if(m.id==="tubos"){
_tubo=(gdHas(_fluxo,_i)?m.cores.agua:m.cores.cinza);
for(_j=0;_j<4;_j++){
if((_a[_i]&(1<<_j))){
_u=(_x+([0,1,0,(-1)][_j]*((_p[2]>>1)-4)));
_v=(_y+([(-1),0,1,0][_j]*((_p[3]>>1)-4)));
gd_traco(m,_x,_y,_u,_v,21,m.cores.borda);
gd_traco(m,_x,_y,_u,_v,14,_tubo);
}
}
gd_disco(m,_x,_y,11,_tubo);
}else if(m.id==="portao"||m.id==="tanques"||m.id==="aneis"){
gd_mostrador(m,_i,_x,_y,_a,_dados);
}
}
function gd_optica(m,_feixe){var _g,_h,_i,_p,_q,_u,_v,_w,_x,_y;
_g=m.tela.grade;
_x=_g[0];
_y=_g[1];
_w=_g[2];
_h=_g[3];
gd_disco(m,_x,(_y+(2*_h)),22,m.cores.borda);
gd_disco(m,_x,(_y+(2*_h)),14,m.cores.ouro);
gd_disco(m,(_x+(5*_w)),(_y+_h),28,m.cores.agua);
gd_disco(m,(_x+(5*_w)),(_y+_h),22,m.cores.escuro);
gd_texto(m,(_x+(5*_w)),((_y+_h)+54),"LENTE",1,m.cores.gelo);
for(_i=1;_i<_feixe.length;_i++){
_p=_feixe[(_i-1)];
_q=_feixe[_i];
_u=Math.max((_x-40),(_x+(_w*_q[0])));
_v=Math.max((_y-46),Math.min(((_y+(_h*2))+46),(_y+(_h*_q[1]))));
gd_traco(m,(_x+(_w*_p[0])),(_y+(_h*_p[1])),_u,_v,7,m.cores.ouro);
gd_traco(m,(_x+(_w*_p[0])),(_y+(_h*_p[1])),_u,_v,2,m.cores.papel);
}
}
function gd_detalhes(m,_a,_dados,_usados,_origem,_peso,_fluxo){var _b,_cx,_cy,_dir,_dx,_dy,_esq,_j,_p,_par,_q,_sx,_sy,_x,_y;
_b=m.tela.pecas;
if(m.id==="pedido"){
for(_j=0;_j<9;_j++){
_x=(((m.tela.pauta[0]-306)+(_j*72))+(gdInt((_j/3.0))*18));
_y=m.tela.pauta[1];
gd_caixa(m,(_x-32),(_y-23),64,46,8,m.cores.painel);
if((_j<_a.length)){
if(_a[_j]){
gd_caixa(m,(_x-23),(_y-5),46,10,4,m.cores.ouro);
}else{
gd_disco(m,_x,_y,8,m.cores.agua);
}
}
}
return (("Transmissão    /    "+String(_a.length))+" de 9");
}else if(m.id==="lastro"){
gd_texto(m,m.tela.carga[0],m.tela.carga[1],(String(_peso)+" kg"),2,((_peso>24)?m.cores.ouro:m.cores.gelo));
return "Toque novamente para remover um peso.";
}else if(m.id==="recife"){
gd_texto(m,(_b[0][0]-162),_b[4][1],"SAL",1,m.cores.cinza);
gd_texto(m,(_b[3][0]+162),_b[4][1],"ÁGUA",1,m.cores.agua);
return (("Sem diagonais    /    "+String(_a.length))+" de 14");
}else if(m.id==="estrelas"){
for(_j=0;_j<_dados.edges.length;_j++){
_par=_dados.edges[_j];
_p=_b[gdInt(_par[0])];
_q=_b[gdInt(_par[1])];
gd_traco(m,_p[0],_p[1],_q[0],_q[1],5,((_usados&(1<<_j))?m.cores.ouro:m.cores.borda));
}
return ((((("Luz atual   /   "+"ABCDE"[_a[_a.length-1]])+"     ")+String((_a.length-1)))+" de ")+String(_dados.edges.length));
}else if(m.id==="rumo"){
_cx=_b[0][0];
_cy=_b[1][1];
gd_disco(m,_cx,_cy,68,m.cores.agua);
gd_disco(m,_cx,_cy,65,m.cores.fundo);
for(_j=0;_j<4;_j++){
_sx=[1,1,(-1),(-1)][_j];
_sy=[1,(-1),(-1),1][_j];
gd_traco(m,(_cx+(_sx*35)),(_cy+(_sy*35)),(_cx+(_sx*43)),(_cy+(_sy*43)),3,m.cores.agua);
}
gd_traco(m,_cx,(_cy-54),_cx,(_cy+54),5,m.cores.escuro);
gd_traco(m,_cx,(_cy-54),_cx,_cy,7,m.cores.ouro);
gd_traco(m,(_cx-9),(_cy-38),_cx,(_cy-54),5,m.cores.ouro);
gd_traco(m,(_cx+9),(_cy-38),_cx,(_cy-54),5,m.cores.ouro);
gd_disco(m,_cx,_cy,9,m.cores.gelo);
gd_texto(m,m.tela.diario[0],(m.tela.diario[1]-49),"DIÁRIO DE BORDO",1,m.cores.cinza);
for(_j=0;_j<5;_j++){
_dx=((m.tela.diario[0]-154)+(_j*77));
_dy=(m.tela.diario[1]+23);
gd_caixa(m,(_dx-32),(_dy-43),64,86,8,m.cores.painel);
gd_texto(m,_dx,_dy,((_j<_a.length)?"NLSO"[_a[_j]]:"-"),2,((_j<_a.length)?m.cores.ouro:m.cores.borda));
}
return "Norte, leste, sul e oeste";
}else if(m.id==="tubos"){
_esq=(_b[0][0]-(_b[0][2]>>1));
_dir=(_b[8][0]+(_b[8][2]>>1));
gd_traco(m,(_esq-68),_b[0][1],_esq,_b[0][1],17,m.cores.agua);
gd_texto(m,(_esq-145),_b[0][1],"ENTRADA",1,m.cores.agua);
gd_traco(m,_dir,_b[8][1],(_dir+68),_b[8][1],17,(gdHas(_fluxo,9)?m.cores.agua:m.cores.borda));
gd_texto(m,(_dir+138),_b[8][1],"SAÍDA",1,m.cores.gelo);
return "A água percorre os tubos azuis.";
}else if(m.id==="portao"){
return "Cada giro recua a agulha seguinte. C afeta A.";
}else if(m.id==="reles"){
return "Cada chave inverte também as vizinhas.";
}else if(m.id==="otica"){
return "Gire um espelho para desviar o feixe.";
}
return ((_origem<0)?"Escolha a origem.":"Agora escolha o destino.");
}
function gd_desenhar(m,_a,_dados,_usados,_origem,_erro,_fluxo,_peso,_feixe){var _dica,_i,_j;
(m.comandos.length=0);
gd_caixa(m,0,0,1024,600,0,m.cores.fundo);
gd_caixa(m,0,0,1024,82,0,m.cores.painel);
gd_caixa(m,0,82,1024,2,0,m.cores.borda);
for(_j=0;_j<3;_j++){
gd_caixa(m,(48+(_j*16)),(29+(_j*4)),7,(26-(_j*8)),2,m.cores.agua);
gd_caixa(m,(969-(_j*16)),(29+(_j*4)),7,(26-(_j*8)),2,m.cores.agua);
}
gd_texto(m,512,42,m.tela.titulo,2,m.cores.gelo);
gd_botao(m,m.tela.voltar,"VOLTAR",false);
if(m.tela.discos){
gd_cadeado(m,m.tela.segredo);
gd_texto(m,512,424,(_erro?_erro:m.tela.instrucao),1,(_erro?m.cores.aviso:m.cores.gelo));
return;
}
gd_texto(m,512,109,m.tela.instrucao,1,m.cores.gelo);
_dica=gd_detalhes(m,_a,_dados,_usados,_origem,_peso,_fluxo);
for(_i=0;_i<m.tela.pecas.length;_i++){
gd_peca(m,_i,_a,_dados,_origem,_fluxo);
}
if((m.id==="otica")){
gd_optica(m,_feixe);
}
gd_texto(m,512,468,(_erro?_erro:_dica),1,(_erro?m.cores.aviso:m.cores.cinza));
gd_botao(m,m.tela.desfazer,"DESFAZER",false);
gd_botao(m,m.tela.reiniciar,"REINICIAR",false);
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
var layout={"botoes":{"galpao":[747,406,652,379,190,54],"corredor":[512,406,417,379,190,54],"alojamento":[277,406,182,379,190,54],"maquinas":[512,349,417,322,190,54],"atrio":[512,292,417,265,190,54],"arquivo":[314,292,219,265,190,54],"cartas":[116,292,21,265,190,54],"oficina":[710,292,615,265,190,54],"bombas":[908,292,813,265,190,54],"radio":[512,235,417,208,190,54],"vigia":[512,178,417,151,190,54],"lanterna":[512,121,417,94,190,54]},"vizinhos":{"galpao":["corredor","bombas","oficina","galpao"],"corredor":["alojamento","galpao","maquinas","corredor"],"alojamento":["cartas","corredor","arquivo","alojamento"],"maquinas":["arquivo","oficina","atrio","corredor"],"atrio":["arquivo","oficina","radio","maquinas"],"arquivo":["cartas","atrio","arquivo","alojamento"],"cartas":["cartas","arquivo","cartas","cartas"],"oficina":["atrio","bombas","oficina","galpao"],"bombas":["oficina","bombas","bombas","bombas"],"radio":["arquivo","oficina","vigia","atrio"],"vigia":["arquivo","oficina","lanterna","radio"],"lanterna":["arquivo","oficina","lanterna","vigia"]},"linhas":[["galpao","corredor"],["corredor","alojamento"],["corredor","maquinas"],["maquinas","atrio"],["atrio","radio"],["atrio","arquivo"],["atrio","oficina"],["arquivo","cartas"],["oficina","bombas"],["radio","vigia"],["vigia","lanterna"]],"ordem":["galpao","corredor","alojamento","maquinas","atrio","arquivo","cartas","oficina","bombas","radio","vigia","lanterna"],"Pistas":[611,515,166,54],"Voltar":[793,515,183,54]};
var boards={"portao":{"pecas":[[274,291,210,248],[512,291,210,248],[750,291,210,248]],"titulo":"PORTÃO DO CAIS","instrucao":"Aponte as três agulhas para o alto.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54]},"pedido":{"pecas":[[359,321,266,148],[665,321,266,148]],"titulo":"PEDIDO DE SOCORRO","instrucao":"Envie SOS. S tem 3 breves e O tem 3 longos.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54],"pauta":[512,190,676,46]},"recife":{"pecas":[[392,167,76,76],[472,167,76,76],[552,167,76,76],[632,167,76,76],[392,247,76,76],[472,247,76,76],[552,247,76,76],[632,247,76,76],[392,327,76,76],[472,327,76,76],[552,327,76,76],[632,327,76,76],[392,407,76,76],[472,407,76,76],[552,407,76,76],[632,407,76,76]],"titulo":"RECIFE DE SAL","instrucao":"Visite toda a água uma vez. Termine em X.","discos":false,"passo":4,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54]},"lastro":{"pecas":[[182,324,116,160],[314,324,116,160],[446,324,116,160],[578,324,116,160],[710,324,116,160],[842,324,116,160]],"titulo":"LASTRO DO BOTE","instrucao":"Escolha exatamente 3 pesos que somem 24 kg.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54],"carga":[512,184,200,68]},"rumo":{"pecas":[[322,183,88,88],[424,285,88,88],[322,387,88,88],[220,285,88,88]],"titulo":"ROSA DOS VENTOS","instrucao":"Registre os cinco rumos da carta.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54],"diario":[719,259,380,142]},"tubos":{"pecas":[[420,190,88,88],[512,190,88,88],[604,190,88,88],[420,282,88,88],[512,282,88,88],[604,282,88,88],[420,374,88,88],[512,374,88,88],[604,374,88,88]],"titulo":"TUBOS DA OFICINA","instrucao":"Gire as curvas para ligar as duas pontas.","discos":false,"passo":3,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54]},"tanques":{"pecas":[[274,291,210,248],[512,291,210,248],[750,291,210,248]],"titulo":"BOMBAS DE LASTRO","instrucao":"Transfira até restarem 4, 4 e 0 litros.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54]},"estrelas":{"pecas":[[363,367,78,78],[363,245,78,78],[661,245,78,78],[661,367,78,78],[512,169,78,78]],"titulo":"CONSTELAÇÃO","instrucao":"Parta de A e trace cada linha uma única vez.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54]},"aneis":{"pecas":[[274,291,210,248],[512,291,210,248],[750,291,210,248]],"titulo":"ANÉIS DA LANTERNA","instrucao":"Pilha no eixo C. Menor sempre por cima.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,220,54],"desfazer":[512,539,220,54],"reiniciar":[763,539,220,54]},"guincho":{"pecas":[[382,167,100,54],[512,167,100,54],[642,167,100,54],[382,357,100,54],[512,357,100,54],[642,357,100,54]],"titulo":"GUINCHO DO CAIS","instrucao":"Carta, oficina e rádio. Confira o mapa.","discos":true,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[422,497,160,54],"abrir":[602,497,160,54]},"socorro":{"pecas":[[382,167,100,54],[512,167,100,54],[642,167,100,54],[382,357,100,54],[512,357,100,54],[642,357,100,54]],"titulo":"COFRE DE SOCORRO","instrucao":"Efetivo por turno. Veja o diário do átrio.","discos":true,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[422,497,160,54],"abrir":[602,497,160,54]},"cofre":{"pecas":[[382,167,100,54],[512,167,100,54],[642,167,100,54],[382,357,100,54],[512,357,100,54],[642,357,100,54]],"titulo":"COFRE DO ARQUIVO","instrucao":"Sacos em ordem de chegada. Consulte o livro.","discos":true,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[422,497,160,54],"abrir":[602,497,160,54]},"canal":{"pecas":[[382,167,100,54],[512,167,100,54],[642,167,100,54],[382,357,100,54],[512,357,100,54],[642,357,100,54]],"titulo":"RECEPTOR DE RÁDIO","instrucao":"Conte os sinais curtos de cada grupo.","discos":true,"passo":1,"segredo":"352","ouro":64906,"agua":19961,"voltar":[422,497,160,54],"abrir":[602,497,160,54]},"lacre":{"pecas":[[382,167,100,54],[512,167,100,54],[642,167,100,54],[382,357,100,54],[512,357,100,54],[642,357,100,54]],"titulo":"CADEADO DO FAROL","instrucao":"Placas na ordem das estrelas. Veja o mapa.","discos":true,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[422,497,160,54],"abrir":[602,497,160,54]},"armario":{"pecas":[[382,167,100,54],[512,167,100,54],[642,167,100,54],[382,357,100,54],[512,357,100,54],[642,357,100,54]],"titulo":"ARMÁRIO DO GALPÃO","instrucao":"Use a tábua de marés e o bilhete.","discos":true,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[422,497,160,54],"abrir":[602,497,160,54]},"reles":{"pecas":[[172,285,108,168],[308,285,108,168],[444,285,108,168],[580,285,108,168],[716,285,108,168],[852,285,108,168]],"titulo":"RELÉS DO GERADOR","instrucao":"Acenda as seis lâmpadas do painel.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,210,54],"desfazer":[471,539,166,54],"reiniciar":[696,539,240,54]},"otica":{"pecas":[[362,390,84,84],[362,190,84,84],[586,190,84,84],[586,290,84,84]],"titulo":"ÓTICA DO FAROL","instrucao":"Conduza a luz da esquerda até a lente.","discos":false,"passo":1,"segredo":"","ouro":64906,"agua":19961,"voltar":[261,539,210,54],"desfazer":[471,539,166,54],"reiniciar":[696,539,240,54],"grade":[250,190,112,100]}};
var colors={"fundo":2147,"painel":4325,"borda":8777,"escuro":4583,"agua":19960,"gelo":46875,"ouro":64906,"papel":61339,"cinza":38034,"aviso":64560};
// Adaptador de entrada e desenho. A cena fornece todas as areas e os comandos.
var T = require("torre");
function create(ui) {
    var S=System, hit=ui.hit;
    function frame(m) {
        if (!m.tela) {
            m.tela=boards[m.id];
            m.comandos=[];
            m.rodas=[0,0,0];
            m.cores=colors;
        }
        m.cores.ouro=m.tela.ouro;
        m.cores.agua=m.tela.agua;
        gd_desenhar(m,m.a,m.dados,m.used,m.from,m.error,m.id==="tubos" ? T.wet(m) : [],
                    m.id==="lastro" ? T.weight(m.a) : 0,m.id==="otica" ? T.beam(m) : []);
        return m.comandos;
    }
    function draw(m) { c3dCanvas(S,frame(m)); S.present(); }
    function input(m,pad) {
        if (pad.back) return -1;
        var point=pad.tap, won=false, op;
        if (pad.reset) op=-3;
        else if (pad.hitBag && !m.segredo) op=-2;
        else op=gd_agir(m,pad.dx,pad.dy,pad.hitAction,point?point.x:-1,point?point.y:-1);
        if (op===-6) { S.delay(20); return 0; }
        if (op===-1) return -1;
        m.lastOp=op;
        if (op===-2) m.undo();
        if (op===-3) { m.reset(); m.rodas=[0,0,0]; }
        if (op===-4) return T.checkDial(m.id,m.rodas) ? 2 : -2;
        if (op>=0) won=m.play(op);
        draw(m);
        return won ? 2 : 1;
    }
    // Posicao, tamanho e vizinhos do direcional vem da cena mapa.tscn.
    var nodes=layout.botoes, cursor;
    function map(state,goal,path,reset) {
        if (reset || !nodes[cursor]) cursor=nodes[state.route] ? state.route : state.room;
        ui.telas.draw("Mapa",{sala:state.room,nomes:T.rooms,visitados:state.tower.seen,cursor:cursor,
            destino:state.route || "",rota:path,objetivo:goal,placas:T.progress.placas(T.progress.perfil,state.tower)});
        S.present();
    }
    function selectRoom(pad) {
        var r,p;
        if (pad.hitAction) return cursor;
        for (r in nodes) {
            p=nodes[r];
            if (hit(p[2],p[3],p[4],p[5])) { cursor=r; return r; }
        }
        if (pad.dx || pad.dy) cursor=layout.vizinhos[cursor][pad.dx ? (pad.dx<0 ? 0 : 1) : pad.dy<0 ? 2 : 3];
        return "";
    }
    function notes(s,page) {
        var a=T.progress.pistas(T.progress.perfil,s.tower,s.bag), i=(page%a.length+a.length)%a.length;
        ui.telas.draw("Pistas",{nota:a[i],indice:i,total:a.length});
        S.present();
    }
    return {draw:draw,frame:frame,input:input,map:map,selectRoom:selectRoom,notes:notes};
}
module.exports={create:create};
