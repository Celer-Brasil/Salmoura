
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
function gd_iniciar(m,_indice){
m.s={"fase":"inicio","turno":_indice,"passo":0,"foco":0,"luz":0,"espera":0,"erros":0,"resgates":0,"repeticoes":0,"som":""};
}
function gd_acender(m,_d){
m.s.luz=_d.sequencia[m.s.passo];
m.s.espera=_d.pulso;
m.s.fase="pulso";
m.s.som=((m.s.luz===1)?"breve":((m.s.luz===2)?"longo":"tecla"));
}
function gd_ouvir(m,_d){
m.s.passo=0;
m.s.foco=0;
gd_acender(m,_d);
}
function gd_tempo(m,_ms,_d){
if((m.s.espera<=0)){
return false;
}
m.s.espera=Math.max(0,(m.s.espera-_ms));
if((m.s.espera>0)){
return false;
}
m.s.luz=0;
if(m.s.fase==="pulso"){
m.s.passo=(m.s.passo+1);
m.s.espera=_d.intervalo;
m.s.fase="pausa";
}else if(m.s.fase==="pausa"){
if((m.s.passo===_d.sequencia.length)){
m.s.passo=0;
m.s.fase="responder";
}else{
gd_acender(m,_d);
}
}else if(m.s.fase==="eco"){
m.s.fase="responder";
}else if(m.s.fase==="erro"){
gd_ouvir(m,_d);
}else if(m.s.fase==="resgate"){
m.s.fase="salvo";
}
return true;
}
function gd_alvo(m,_x,_y){var _i;
if(((_x>=26)&&(_x<166)&&(_y>=22)&&(_y<78))){
return (-2);
}
if(((_x>=45)&&(_x<473)&&(_y>=280)&&(_y<343))){
return (-3);
}
if(((_y>=364)&&(_y<576))){
for(_i=0;_i<3;_i++){
if(((_x>=(30+(328*_i)))&&(_x<(338+(328*_i))))){
return _i;
}
}
}
return (-1);
}
function gd_passo(m,_ms,_op,_dx,_agir){var _d,_mudou;
m.s.som="";
_d=m.turnos[m.s.turno];
if((_op===(-2))){
m.s.fase="sair";
return true;
}
if(((m.s.fase==="inicio")||(m.s.fase==="salvo")||(m.s.fase==="fim"))){
if(((_op!==(-3))&&(!_agir))){
return false;
}
if((m.s.fase==="fim")){
gd_iniciar(m,0);
}else{
if((m.s.fase==="salvo")){
if(((m.s.turno+1)===m.turnos.length)){
m.s.fase="fim";
m.s.som="mecanismo";
}else{
m.s.turno=(m.s.turno+1);
m.s.passo=0;
m.s.fase="inicio";
}
}else{
gd_ouvir(m,_d);
}
}
return true;
}
if(((m.s.fase!=="responder")&&(m.s.fase!=="eco"))){
return gd_tempo(m,_ms,_d);
}
if((_op===(-3))){
m.s.repeticoes=(m.s.repeticoes+1);
gd_ouvir(m,_d);
return true;
}
_mudou=gd_tempo(m,_ms,_d);
if(_dx){
m.s.foco=(((m.s.foco+_dx)+3)%3);
return true;
}
if(((_op<0)&&(!_agir))){
return _mudou;
}
if((_op>=0)){
m.s.foco=_op;
}
m.s.luz=(m.s.foco+1);
if((m.s.luz!==_d.sequencia[m.s.passo])){
m.s.erros=(m.s.erros+1);
m.s.fase="erro";
m.s.som="recusa";
m.s.espera=1150;
return true;
}
m.s.passo=(m.s.passo+1);
m.s.fase="eco";
m.s.som="breve";
m.s.espera=210;
if((m.s.passo===_d.sequencia.length)){
m.s.resgates=(m.s.resgates+_d.pessoas);
m.s.som="coleta";
m.s.fase="resgate";
m.s.espera=480;
}
return true;
}
function gd_feixe(m){
return (m.s.luz?(184+(328*(m.s.luz-1))):(-1));
}
function gd_barco(m,_i,_nome,_cor){var _foco,_j,_ligado,_tinta,_w,_x,_y;
_x=(184+(328*_i));
_y=466;
_ligado=(m.s.luz===(_i+1));
_tinta=((_ligado&&(m.s.fase==="erro"))?m.pal.aviso:(_ligado?m.pal.ouro:_cor));
_foco=((m.s.foco===_i)&&((m.s.fase==="responder")||(m.s.fase==="eco")));
if(_ligado){
gd_disco(m,_x,414,49,m.pal.fundo);
gd_anel(m,_x,414,48,_tinta);
gd_anel(m,_x,414,42,_tinta);
gd_disco(m,_x,414,29,_tinta);
gd_disco(m,_x,414,15,m.pal.papel);
}
for(_j=0;_j<3;_j++){
_w=(95-(_j*26));
gd_caixa(m,(_x-_w),((_y+24)+(_j*6)),(_w*2),2,1,((_j===0)?_tinta:m.pal.escuro));
}
gd_triangulo(m,(_x-88),_y,(_x-60),(_y+21),(_x+63),(_y+21),m.pal.fundo);
gd_triangulo(m,(_x-88),_y,(_x+63),(_y+21),(_x+90),(_y-6),m.pal.fundo);
gd_traco(m,(_x-87),_y,(_x+87),(_y-6),5,_tinta);
gd_traco(m,_x,_y,_x,414,4,m.pal.fundo);
if((_i===0)){
gd_triangulo(m,(_x-5),(_y-57),(_x-5),(_y-9),(_x-61),(_y-9),_tinta);
gd_triangulo(m,(_x+5),(_y-46),(_x+5),(_y-10),(_x+43),(_y-14),m.pal.papel);
}else{
if((_i===1)){
gd_caixa(m,(_x-36),(_y-33),69,29,3,m.pal.fundo);
gd_caixa(m,(_x-44),(_y-36),85,5,2,_tinta);
for(_j=0;_j<3;_j++){
gd_caixa(m,((_x-28)+(20*_j)),(_y-28),13,11,1,m.pal.papel);
}
}else{
gd_caixa(m,(_x-45),(_y-25),102,17,3,m.pal.fundo);
gd_caixa(m,(_x-32),(_y-43),23,26,1,_tinta);
gd_caixa(m,(_x-34),(_y-46),27,7,1,m.pal.fundo);
for(_j=0;_j<3;_j++){
gd_disco(m,((_x+6)+(_j*17)),(_y-17),4,_tinta);
}
}
}
gd_disco(m,_x,414,9,m.pal.fundo);
gd_disco(m,_x,414,6,(_ligado?m.pal.papel:_tinta));
gd_caixa(m,(_x-141),514,282,56,13,((_ligado||_foco)?_tinta:m.pal.borda));
gd_caixa(m,(_x-138),517,276,50,11,(_ligado?_tinta:m.pal.fundo));
gd_texto(m,_x,542,((String((_i+1))+"   /   ")+_nome),1,(_ligado?m.pal.fundo:_tinta));
}
function gd_desenhar(m){var _ativo,_botao,_d,_estado,_frase,_j,_k,_partes,_t;
_d=m.turnos[m.s.turno];
_frase=_d.pedido;
_botao="OUVIR CHAMADA";
_estado="MEMORIZE A ORDEM DAS LUZES";
_ativo=true;
if(m.s.fase==="pulso"||m.s.fase==="pausa"){
_frase="Observe os barcos. Cada luz marca um sinal da sequência.";
_botao="RECEBENDO...";
_ativo=false;
}else if(m.s.fase==="responder"||m.s.fase==="eco"){
_estado="SUA VEZ";
_frase="Toque nos barcos na mesma ordem. Ou use as setas e a ação.";
_botao="REPETIR SINAIS";
}else if(m.s.fase==="erro"){
_estado="SINAL TROCADO";
_frase="Dalva, perdemos seu facho. Vamos transmitir outra vez.";
_botao="AGUARDE";
_ativo=false;
}else if(m.s.fase==="salvo"||m.s.fase==="resgate"){
_estado=("RESGATE   /   +"+String(_d.pessoas));
_frase=_d.retorno;
_botao=(((m.s.turno+1)===m.turnos.length)?"FECHAR DIÁRIO":"PRÓXIMA CHAMADA");
_ativo=(m.s.fase==="salvo");
}else if(m.s.fase==="fim"){
_estado=(("AMANHECEU   /   "+String(m.s.resgates))+" A SALVO");
_frase="Nenhum sinal perdido. Dalva guardou o rádio e viu o cais acender.";
if(m.s.erros){
_frase=(("O cais acendeu. Todos voltaram, mesmo com "+String(m.s.erros))+" sinais trocados.");
}
_botao="JOGAR DE NOVO";
}
gd_caixa(m,26,22,140,56,12,m.pal.painel);
gd_texto(m,96,50,"VOLTAR",1,m.pal.gelo);
gd_legenda(m,186,50,"VIGÍLIA DO FAROL",1,m.pal.papel);
gd_caixa(m,26,94,466,264,15,m.pal.fundo);
gd_caixa(m,45,111,7,23,2,m.pal.ouro);
gd_legenda(m,64,122,((((_d.hora+"   /   ")+String((m.s.turno+1)))+" DE ")+String(m.turnos.length)),1,m.pal.ouro);
gd_texto(m,393,122,(String(m.s.resgates)+" A SALVO"),1,m.pal.agua);
gd_legenda(m,46,159,_estado,1,m.pal.papel);
_partes=gd_linhas(m,_frase,36);
for(_k=0;_k<_partes.length;_k++){
gd_legenda(m,46,(188+(22*_k)),_partes[_k],1,m.pal.gelo);
}
for(_j=0;_j<_d.sequencia.length;_j++){
_t=((_j<m.s.passo)?m.pal.agua:m.pal.borda);
if(((m.s.fase==="pulso")&&(_j===m.s.passo))){
_t=m.pal.ouro;
}
gd_caixa(m,(46+(_j*53)),255,46,7,3,_t);
}
gd_caixa(m,45,280,428,63,12,(_ativo?m.pal.ouro:m.pal.painel));
gd_texto(m,259,312,_botao,1,(_ativo?m.pal.fundo:m.pal.gelo));
gd_barco(m,0,"ANDORINHA",m.pal.agua);
gd_barco(m,1,"VENTANIA",m.pal.gelo);
gd_barco(m,2,"BRASA",m.pal.aviso);
}
var calls=[{"sequencia":[1,3],"pulso":680,"intervalo":340,"hora":"19h20","pedido":"Dalva, o nevoeiro cobriu o canal. Devolva nossas luzes na mesma ordem.","retorno":"Andorinha na enseada. A pequena Lia viu a luz antes de mim.","pessoas":2},{"sequencia":[2,1,2],"pulso":560,"intervalo":290,"hora":"21h05","pedido":"Ventania perdeu a hélice. Precisamos alinhar o reboque pelo seu facho.","retorno":"O cabo segurou. Daqui a gente já sente o cheiro do café do cais.","pessoas":4},{"sequencia":[3,3,1,2],"pulso":510,"intervalo":260,"hora":"23h40","pedido":"Uma rede prendeu dois botes. O Brasa vai cortar a malha no seu sinal.","retorno":"Os botes estão livres. Recolhemos os pescadores e até o cachorro.","pessoas":5},{"sequencia":[2,3,1,1,3],"pulso":450,"intervalo":220,"hora":"02h10","pedido":"A espuma cobriu as pedras. Guie a maca até a lancha do médico.","retorno":"O médico subiu a bordo. Pela primeira vez nesta noite, ouvi um choro.","pessoas":3},{"sequencia":[1,3,2,1,2,3],"pulso":400,"intervalo":190,"hora":"05h32","pedido":"O rádio vai apagar. Traga o resto do comboio antes da maré virar.","retorno":"Atracamos. Lia desenhou um sol no vidro da cabine. É para você, Dalva.","pessoas":7}],palette={"fundo":2147,"painel":4325,"borda":8777,"escuro":4583,"agua":19960,"gelo":46875,"ouro":64906,"papel":61339,"cinza":38034,"aviso":64560};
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
// O GDScript controla a chamada e o desenho. Aqui so ligamos as APIs da placa.
module.exports=function(S,title,sfx) {
    var m={turnos:calls,comandos:[],pal:palette};
    gd_iniciar(m,0);
    function draw() {
        m.comandos.length=0;
        gd_desenhar(m);
        S.fillScreen(1);
        c3dCanvas(S,m.comandos);
        title.aim(gd_feixe(m)<0 ? -2 : gd_feixe(m));
        title.menu();
    }
    function tick(ms,pad) {
        var op=pad.back || pad.hitQuit ? -2 : pad.hitBag || pad.reset ? -3 :
            pad.tap ? gd_alvo(m,pad.tap.x,pad.tap.y) : -1;
        if (op===-2) { title.aim(-1); return false; }
        if (gd_passo(m,ms,op,pad.dx||pad.dy||0,!!pad.hitAction)) {
            if (m.s.som) sfx(m.s.som);
            draw();
        } else title.frame(ms,op===-1 ? pad.tap : null);
        return true;
    }
    draw();
    return {tick:tick,radio:m,hit:function(x,y){return gd_alvo(m,x,y);}};
};
