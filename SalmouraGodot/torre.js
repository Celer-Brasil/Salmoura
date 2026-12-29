var rooms={"galpao":"GALPÃO","corredor":"CORREDOR","alojamento":"ALOJAMENTO","maquinas":"MÁQUINAS","atrio":"ÁTRIO","arquivo":"ARQUIVO","cartas":"CARTAS","oficina":"OFICINA","bombas":"BOMBAS","radio":"RÁDIO","vigia":"VIGIA","lanterna":"LANTERNA"};
var wings={"atrio":1,"arquivo":1,"cartas":1,"oficina":1,"bombas":1,"radio":1,"vigia":1,"lanterna":1};
var hints={"chave":"Escotilha trancada. Falta a chave de latão.","cobre":"A sala de cartas está trancada. Procure a chave de cobre no cofre do arquivo.","ferro":"O portão de ferro protege as bombas. A chave fica na sala de cartas, além do arquivo.","vidro":"A fechadura reflete uma luz verde. Destranque o receptor da sala de rádio.","torre":"A porta do farol exige a chave branca da vigia."};
var notes={"beliche":["Lia   /   O beliche","Mãe, desenhei a ilha atrás do cartão. A cama de cima range como o bonde. Anselmo me prometeu um mapa de verdade. Vou procurar na sala de cartas."],"diario":["Diário de Anselmo","A água já alcança o rádio. Escondi o volante na oficina e a chave das bombas na sala de cartas. No cofre de socorro, use os efetivos de cada turno.","Escala de hoje. Manhã, 2. Tarde, 6. Noite, 3. Só eu respondi à chamada."],"registro":["Livro de bordo","Cargas de sal. 14 h, 7 sacos. 05 h, 4 sacos. 11 h, 1 sacos. A combinação segue a ordem das entregas, da primeira à última."],"rota":["Rota das boias","Rume ao norte. Vire a estibordo, depois a boreste outra vez. Vire a bombordo duas vezes. Cada trecho vale um ponto na bússola.","Estibordo ou boreste é direita. Bombordo é esquerda. O rumo muda a cada curva."],"dobradura":["Lia   /   A dobradura","Dobrei o mapa em forma de barco. Se puser o olho na proa, dá para ver nossa janela no continente. Vou testar lá em cima, na lanterna."],"sinal":["Telegrama","A última transmissão de Anselmo ficou gravada em três grupos. Cada ponto vale um. Ignore os traços e leia os grupos da esquerda para a direita.","...--   /   .....   /   ..---"],"janela":["Lia   /   A janela","Mãe, a luz apagou. Estamos indo buscar ajuda no barco. Deixei os cartões aqui porque ainda falta assinar. Quando voltar, ponho meu nome nos três."]};
var locks={"guincho":["GUINCHO DO CAIS","942","Carta, oficina e rádio. Confira o mapa.","O guincho solta o bote. Na caixa de comando há uma chave de emergência.","resgate"],"socorro":["COFRE DE SOCORRO","263","Efetivo por turno. Veja o diário do átrio.","A tampa traz onze nomes riscados."],"cofre":["COFRE DO ARQUIVO","417","Sacos em ordem de chegada. Consulte o livro.","A chave de cobre ainda está quente. A etiqueta diz SALA DE CARTAS.","cobre"],"canal":["RECEPTOR DE RÁDIO","352","Conte os sinais curtos de cada grupo.","O rádio estala. 'Dalva, não siga a minha voz. Siga a luz.' Uma chave verde cai do receptor. Placa do rádio, 4.","vidro"],"lacre":["CADEADO DO FAROL","684","Placas na ordem das estrelas. Veja o mapa.","O cadeado cede. A chave branca abre a porta da lanterna.","torre"]};
var games={"portao":["PORTÃO DO CAIS",3,"Aponte as três agulhas para o alto.","As travas recuam. O portão do cais está aberto. Lance o cabo pelo lado sul do bote."],"pedido":["PEDIDO DE SOCORRO",2,"Envie SOS. S tem 3 breves e O tem 3 longos.","Do recife chegam duas vozes. A resposta traz o número 2."],"recife":["RECIFE DE SAL",16,"Visite toda a água uma vez. Termine em X.","A carta revela um canal pelo setor 9."],"lastro":["LASTRO DO BOTE",6,"Escolha exatamente 3 pesos que somem 24 kg.","O ponteiro para na marca 4."],"rumo":["ROSA DOS VENTOS",4,"Registre os cinco rumos da carta.","Uma chave de ferro sob o limbo da bússola. Na placa das cartas, 8.","ferro"],"tubos":["TUBOS DA OFICINA",9,"Gire as curvas para ligar as duas pontas.","O vapor escapa. Você solta o volante vermelho que controla as bombas.","volante"],"tanques":["BOMBAS DE LASTRO",3,"Transfira até restarem 4, 4 e 0 litros.","A passagem para o rádio escoa. A placa das bombas marca 6."],"estrelas":["CONSTELAÇÃO",5,"Parta de A e trace cada linha uma única vez.","As estrelas revelam a ordem das placas do cadeado. Bombas, cartas, rádio."],"aneis":["ANÉIS DA LANTERNA",3,"Pilha no eixo C. Menor sempre por cima.","O mecanismo encaixa. Agora acenda a grande lente."]};
var rescue={"radio":["pedido","canal","luz"],"cartas":["recife","rumo","pedido"],"oficina":["lastro","tubos","recife"],"maquinas":["guincho","console","lastro"],"alojamento":["bau","bau","guincho"],"galpao":["portao","portao","bau"]};
var surge={"galpao":[6.7,3.3,90.0002],"corredor":[7.1,1.4,0.0],"maquinas":[2.0,3.35,90.0002],"atrio":[4.7,2.4,90.0002],"arquivo":[4.6,3.3,0.0],"oficina":[6.1,4.7,179.9999],"radio":[4.7,1.2,90.0002],"vigia":[4.65,2.6,90.0002]};
var weights=[2,5,7,9,11,13];
var capacities=[8,5,3];
var edges=[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3],[1,4],[4,2]];
var especiais={"armario":["ARMÁRIO DO GALPÃO","325","Use a tábua de marés e o bilhete.","Clique. A porta cede."],"reles":["RELÉS DO GERADOR",6,"Acenda as seis lâmpadas do painel.","O fusível encaixa. O gerador tosse, engasga e pega."],"otica":["ÓTICA DO FAROL",4,"Conduza a luz da esquerda até a lente.","O feixe sobe, mas a lente não gira. A escada de caracol está livre. Veja o mapa em ITENS."]};
var postais=["beliche","dobradura","janela"];
var colecao="Os postais de Lia";
var epilogo="Dalva tira os postais do bolso. A menina vira o último e assina com o dedo molhado. 'Lia. Agora pode mandar pra casa.'";
var drenos={"dreno_atrio":"A água para de bater nos pilares. Pelo tubo, Dalva ouve três pancadas. É a resposta de Anselmo.","dreno_arquivo":"O sal recua das gavetas. Na planta do cais, Anselmo circulou o retorno do corredor.","dreno_corredor":"O cano treme e se cala. Sob a ferrugem Dalva lê duas iniciais gravadas a canivete. A e L."};
var setores={"dreno_atrio":"ÁTRIO","dreno_arquivo":"ARQUIVO","dreno_corredor":"CORREDOR"};
var turno={"corredor/Guarda1":["Nilo, porteiro","O sal veio de dentro do cano. Tentei abrir o cais e a pressão quase arrancou minha mão.",1],"maquinas/Guarda1":["Iara, eletricista","Quando a luz voltar, os três registros vão cuspir sal. O primeiro fica entre os pilares do átrio.",1],"arquivo/Guarda1":["Lauro, escrivão","Ninguém pediu demissão. Riscaram nossos nomes e pagaram o último turno em sacos de sal.",1],"oficina/Guarda1":["Cida, soldadora","O jato chia antes de bater. Saia de perto ou role na hora certa. Depois gire o volante.",1],"radio/Retorno":["Rosa, operadora","Dalva, a capitania diz que a torre estava vazia. Se sair daqui, leia nossos nomes no rádio.",1],"vigia/Guarda1":["Bento, vigia","Vi Anselmo pôr o colete na menina. Do cais, o cabo alcança o mastro. Ponha mais força.",1]};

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

var gdConst={"INICIAIS":{"portao":[6,5,5],"pedido":[],"recife":[0],"lastro":[],"rumo":[],"tubos":[5,5,3,12,5,6,9,5,5],"tanques":[8,0,0],"estrelas":[0],"aneis":[0,0,0],"reles":[1,1,1,0,1,0],"otica":[1,1,0,0]},"ESPELHOS":[[1,2],[1,0],[3,0],[3,1]],"VETORES":[[0,-1],[1,0],[0,1],[-1,0]],"config":{"portao":[3,""],"pedido":[2,""],"recife":[16,""],"lastro":[6,""],"rumo":[4,""],"tubos":[9,""],"tanques":[3,""],"estrelas":[5,""],"aneis":[3,""],"guincho":[10,"942"],"socorro":[10,"263"],"cofre":[10,"417"],"canal":[10,"352"],"lacre":[10,"684"],"armario":[10,"325"],"reles":[6,""],"otica":[4,""]}};
function gd_reiniciar(m){
m.a=gdGet(gdConst.INICIAIS,m.id,[]).slice();
m.from=(-1);
m.used=0;
m.error="";
(m.historico.length=0);
}
function gd_lembrar(m){
if(gdEq(m.historico.length,48)){
m.historico.shift();
}
m.historico.push([m.a.slice(),m.used]);
}
function gd_desfazer(m){var _passo;
m.error="";
if((m.from>=0)){
m.from=(-1);
}else{
if((m.historico.length>0)){
_passo=m.historico.pop();
m.a=_passo[0];
m.used=_passo[1];
}
}
}
function gd_feixe(m){var _dir,_i,_p,_pontos;
_p=[0,2];
_dir=[1, 0];
_pontos=[_p];
while(gdInside(0,0,5,3,_p)){
_p=gdAdd(_p,_dir);
_pontos.push(_p);
_i=gdFind(gdConst.ESPELHOS,_p);
if((_i>=0)){
_dir=gdMul([_dir[1],_dir[0]],(m.a[_i]?1:(-1)));
}
}
return _pontos;
}
function gd_fluxo(m){var _entrada,_i,_p,_rumo,_saida,_visitados;
_p=[0, 0];
_entrada=8;
_visitados=[];
while(gdInside(0,0,3,3,_p)){
_i=gdAdd(_p[0],gdMul(3,_p[1]));
if((gdHas(_visitados,_i)||(!(m.a[_i]&_entrada)))){
break;
}
_visitados.push(_i);
_saida=(m.a[_i]^_entrada);
if((gdEq(_i,8)&&gdEq(_saida,2))){
_visitados.push(9);
break;
}
_rumo=gdFind([1,2,4,8],_saida);
_p=gdAdd(_p,gdConst.VETORES[_rumo]);
_entrada=(1<<(gdAdd(_rumo,2)%4));
}
return _visitados;
}
function gd_peso(m){var _i,_soma;
_soma=0;
for(var idx1=0;idx1<m.a.length;idx1++){_i=m.a[idx1];{
_soma=gdAdd(_soma,gdInt(m.dados.weights[_i]));
}}
return _soma;
}
function gd_jogar(m,_i){var _codigo,_de,_digitado,_j,_litros,_menor,_n,_par,_ultimo;
m.error="";
if(((_i<0)||(_i>=m.count))){
return false;
}
if((m.segredo||gdHas(["pedido","rumo"],m.id))){
_codigo=(m.segredo?m.segredo:(gdEq(m.id,"pedido")?"000111000":"01210"));
if(gdEq(m.a.length,_codigo.length)){
gd_reiniciar(m);
}
gd_lembrar(m);
m.a.push(_i);
if((m.a.length<_codigo.length)){
return false;
}
_digitado="";
for(var idx2=0;idx2<m.a.length;idx2++){_n=m.a[idx2];{
_digitado=gdAdd(_digitado,String(_n));
}}
if(gdEq(_digitado,_codigo)){
return true;
}
m.error="Sequência incorreta. Tente novamente.";
return false;
}
if(m.id==="reles"){
gd_lembrar(m);
for(_j=Math.max(0,(_i-1));_j<Math.min(6,gdAdd(_i,2));_j++){
m.a[_j]=(m.a[_j]^1);
}
return !gdHas(m.a,0);
}else if(m.id==="otica"){
gd_lembrar(m);
m.a[_i]=(m.a[_i]^1);
return gdEq(gd_feixe(m)[gd_feixe(m).length-1],[5,1]);
}else if(m.id==="portao"){
gd_lembrar(m);
m.a[_i]=(gdAdd(m.a[_i],1)%8);
m.a[(gdAdd(_i,1)%3)]=(gdAdd(m.a[(gdAdd(_i,1)%3)],7)%8);
return gdEq(m.a,[0,0,0]);
}else if(m.id==="recife"){
_ultimo=m.a[m.a.length-1];
if((gdHas([5,6],_i)||gdHas(m.a,_i)||!gdEq(gdAdd(Math.abs(((_i%4)-(_ultimo%4))),Math.abs(((_i>>2)-(_ultimo>>2)))),1))){
m.error="Navegue uma casa livre, sem diagonais.";
return false;
}
if((gdEq(_i,4)&&!gdEq(m.a.length,13))){
m.error="Ainda há água a explorar.";
return false;
}
gd_lembrar(m);
m.a.push(_i);
return gdEq(_i,4);
}else if(m.id==="lastro"){
if((!gdHas(m.a,_i)&&gdEq(m.a.length,3))){
m.error="Retire um peso antes de trocar.";
return false;
}
gd_lembrar(m);
if(gdHas(m.a,_i)){
gdErase(m.a,_i);
}else{
m.a.push(_i);
}
return (gdEq(m.a.length,3)&&gdEq(gd_peso(m),24));
}else if(m.id==="tubos"){
gd_lembrar(m);
m.a[_i]=(((m.a[_i]<<1)&15)|(m.a[_i]>>3));
return gdHas(gd_fluxo(m),9);
}else if(m.id==="estrelas"){
for(_j=0;_j<m.dados.edges.length;_j++){
_par=m.dados.edges[_j];
if((!gdEq(_i,m.a[m.a.length-1])&&gdHas(_par,_i)&&gdHas(_par,m.a[m.a.length-1])&&(!(m.used&(1<<_j))))){
gd_lembrar(m);
m.used=(m.used|(1<<_j));
m.a.push(_i);
return gdEq(m.a.length,gdAdd(m.dados.edges.length,1));
}
}
m.error="Sem ligação livre. Desfaça um passo.";
}else if(m.id==="tanques"||m.id==="aneis"){
if((m.from<0)){
if((gdEq(m.id,"aneis")?!gdHas(m.a,_i):gdEq(m.a[_i],0))){
m.error="Escolha uma origem ocupada.";
}else{
m.from=_i;
}
return false;
}
_de=m.from;
m.from=(-1);
if(gdEq(_de,_i)){
return false;
}
if(gdEq(m.id,"tanques")){
_litros=Math.min(m.a[_de],(gdInt(m.dados.capacities[_i])-m.a[_i]));
if((!_litros)){
m.error="Tanque cheio.";
return false;
}
gd_lembrar(m);
m.a[_de]=(m.a[_de]-_litros);
m.a[_i]=gdAdd(m.a[_i],_litros);
return gdEq(m.a,[4,4,0]);
}
_menor=gdFind(m.a,_de);
if((gdHas(m.a,_i)&&(_menor>gdFind(m.a,_i)))){
m.error="Só cabe um anel menor por cima.";
return false;
}
gd_lembrar(m);
m.a[_menor]=_i;
return gdEq(m.a,[2,2,2]);
}
return false;
}
// Adaptacao do estado do jogo de cameras fixas aos metodos de mecanismo.gd.
var config = {weights:weights, edges:edges, capacities:capacities};
function play(i) {
    this.cursor = i;
    return gd_jogar(this,i);
}
function reset() { gd_reiniciar(this); }
function undo() { gd_desfazer(this); }
function create(id) {
    var def = gdConst.config[id];
    var m = {id:id,count:def[0],segredo:def[1],cursor:0,historico:[],dados:config,
             play:play,undo:undo,reset:reset};
    m.reset();
    return m;
}
function checkDial(id, dial) {
    var m = create(id || "armario");
    for(var i=0;i<dial.length;i++) if(m.play(dial[i])) return i===dial.length-1;
    return false;
}
function flow(a) {
    var indices = gd_fluxo({a:a}), wet=[];
    for(var i=0;i<indices.length;i++) if(indices[i]<9) wet[indices[i]]=true;
    return {wet:wet,ok:indices.indexOf(9)>=0};
}
function weight(a) { return gd_peso({a:a,dados:config}); }
function gd_preparar_modo(m,_modo){var _i,_s,_visita;
_visita=gdEq(_modo,"visita");
_s={};
_s.sala=(_visita?"atrio":"corredor");
_s.posicao=(_visita?m.chegada_visita.slice():m.chegada_treino.slice());
_s.angulo=(_visita?m.angulo_visita:m.angulo_treino);
_s.itens=(_visita?m.itens_visita.slice():m.itens_treino.slice());
_s.municao=(_visita?m.carga_visita:m.carga_treino);
_s.aviso=(_visita?m.aviso_visita:m.aviso_treino);
_s.feitos={};
_s.visitados={};
_s.coletados=[];
if(_visita){
_s.feitos.armario=true;
_s.feitos.reles=true;
_s.feitos.otica=true;
_s.visitados.maquinas=true;
for(_i=0;_i<8;_i++){
_s.coletados.push(_i);
}
}
return _s;
}
function gd_vazamento(m,_v,_ms,_distancia2,_esquiva){
_v.aviso="";
if((_distancia2>gdMul(m.raio_jato,m.raio_jato))){
_v.tempo=0.0;
return 0;
}
_v.tempo=gdAdd(_v.tempo,_ms);
if((_v.tempo>=m.intervalo_jato)){
_v.tempo=(_v.tempo-m.intervalo_jato);
_v.aviso=(_esquiva?"Jato evitado":"O sal queima! Recue");
return (_esquiva?0:m.dano_jato);
}
_v.aviso=((_v.tempo>=(m.intervalo_jato-800))?"Pressão alta! Esquive":"Jato de sal! Feche o registro");
return 0;
}
function gd_pendente(m,_f){var _id;
if(((!gdHas(_f,"luz"))||gdHas(_f,"portao"))){
return "";
}
for(var idx1=0;idx1<m.dados.drenos_ids.length;idx1++){_id=m.dados.drenos_ids[idx1];{
if((!gdHas(_f,_id))){
return _id;
}
}}
return "";
}
function gd_aviso_dreno(m,_f){
return gdAdd(m.dados.setores[gd_pendente(m,_f)],"   /   Feche o registro");
}
function gd_vestigio(m,_f,_corpo_id){
return ((gdHas(m.dados.turno,_corpo_id)&&(!gdHas(_f,_corpo_id)))?_corpo_id:"corpo");
}
function gd_objetivo(m,_s){var _dreno,_etapa,_f,_tarefa;
_f=_s.feitos;
if(gdHas(_f,"fim")){
return "Resgate concluído   /   Ilhéu Raso";
}
if(!gdHas(_s.mochila,"sinalizador")){
return "Procure a arma na bancada";
}
if((!gdHas(_f,"armario"))){
return (gdHas(_s.mochila,"bilhete")?"Abra o armário no galpão":"Investigue o alojamento");
}
if(((!gdHas(_s.visitados,"maquinas"))&&!gdHas(_s.mochila,"chave"))){
return "Procure a chave no alojamento";
}
if((!gdHas(_f,"reles"))){
return "Restaure a energia nas máquinas";
}
if((!gdHas(_f,"otica"))){
return "Alinhe os espelhos nas máquinas";
}
if((!gdHas(_s.visitados,"atrio"))){
return "Suba a escada nas máquinas";
}
if((!gdHas(_f,"luz"))){
if((gdEq(_s.sala,"oficina")&&(!gdHas(_f,"tubos")))){
return m.instrucoes["tubos"];
}
for(var idx2=0;idx2<m.ordem_torre.length;idx2++){_tarefa=m.ordem_torre[idx2];{
if((!gdHas(_f,_tarefa))){
return m.instrucoes[_tarefa];
}
}}
return "Toque na lente para acender o farol";
}
_dreno=gdAdd("dreno_",_s.sala);
if((gdHas(m.dados.drenos,_dreno)&&(!gdHas(_f,_dreno))&&(!gdHas(_f,"portao")))){
return "Feche o registro antes que o sal queime";
}
if((gdHas(_f,"bau")&&!gdEq(gd_pendente(m,_f),""))){
return gd_aviso_dreno(m,_f);
}
for(var idx3=0;idx3<m.ordem_resgate.length;idx3++){_etapa=m.ordem_resgate[idx3];{
if((!gdHas(_f,_etapa))){
return m.instrucoes[_etapa];
}
}}
return "Galpão   /   Lance o cabo do bote";
}
function gd_chave(m,_s,_destino,_local){
if(gdHas(_s.visitados,_destino)){
return "";
}
return _local;
}
function gd_bloqueio(m,_s,_destino,_local){var _item;
if((gdHas(m.barreiras,_destino)&&(!gdHas(_s.feitos,m.barreiras[_destino])))){
return gdGet(m.avisos,_destino,"A passagem está bloqueada.");
}
_item=gd_chave(m,_s,_destino,_local);
if((!gdEq(_item,"")&&!gdHas(_s.mochila,_item))){
return gdGet(m.dados.hints,_item,gdAdd(gdAdd("Falta a chave: ",_item),"."));
}
return "";
}
function gd_abrir(m,_s,_destino,_local){var _item;
if(!gdEq(gd_bloqueio(m,_s,_destino,_local),"")){
return false;
}
_item=gd_chave(m,_s,_destino,_local);
if(!gdEq(_item,"")){
gdErase(_s.mochila,_item);
}
_s.visitados[_destino]=true;
return true;
}
function gd_papel(m,_s,_ponto){var _etapa,_f,_id;
_f=_s.feitos;
if(gdHas(m.dados.drenos,_ponto)){
return ((gdHas(_f,"luz")&&(!gdHas(_f,"portao"))&&(!gdHas(_f,_ponto)))?_ponto:"");
}
if(gdHas(m.dados.rescue,_s.sala)){
_etapa=m.dados.rescue[_s.sala];
if((gdEq(_ponto,_etapa[1])&&gdHas(_f,_etapa[2])&&(!gdHas(_f,_etapa[0])))){
return _etapa[0];
}
}
if((gdEq(_s.sala,"galpao")&&gdEq(_ponto,"bote"))){
return ((gdHas(_f,"portao")&&(!gdHas(_f,"fim")))?"bote":"");
}
if(gdHas(["bau","reserva"],_ponto)){
return "";
}
_id=_ponto;
if((gdEq(_s.sala,"atrio")&&gdEq(_ponto,"cofre"))){
_id="socorro";
}
if(gdEq(_ponto,"painel")){
_id="reles";
}
if(gdEq(_ponto,"console")){
_id="otica";
}
if(gdHas(["quadro","radio","armario","reles","otica"],_id)){
return _id;
}
if(gdHas(m.dados.notes,_id)){
return (gdHas(_f,_id)?"":_id);
}
if((gdHas(_f,_id)||gdHas(m.ordem_resgate,_id))){
return "";
}
return ((gdHas(m.dados.locks,_id)||gdHas(m.dados.games,_id)||gdEq(_id,"luz"))?_id:"");
}
function gd_destaque(m,_feitos,_id){
if(gdEq(_id,"item")){
return m.escala_item;
}
if((gdEq(_id,"")||gdEq(_id,"porta")||gdEq(_id,"radio")||gdHas(_feitos,_id))){
return 0.0;
}
return m.escala_pista;
}
function gd_rotulo(m,_s,_id,_destino,_local){
if(gdEq(_id,"porta")){
if(!gdEq(gd_bloqueio(m,_s,_destino,_local),"")){
return "TRAVA";
}
if(!gdEq(gd_chave(m,_s,_destino,_local),"")){
return "CHAVE";
}
return ((gdEq(_destino,"atrio")&&gdEq(_s.sala,"maquinas"))?"SUBIR":"ABRIR");
}
if(gdHas(m.dados.turno,_id)){
return "BUSCAR";
}
if(gdHas(m.dados.drenos,_id)){
return "FECHAR";
}
if(gdEq(_id,"item")){
return "PEGAR";
}
if((gdEq(_id,"corpo")||(gdHas(["armario","reles","otica"],_id)&&gdHas(_s.feitos,_id)))){
return "OLHAR";
}
if((gdHas(m.dados.notes,_id)||gdEq(_id,"quadro"))){
return "LER";
}
if(gdHas(m.dados.locks,_id)){
return "COFRE";
}
if(_id==="armario"){
return "ABRIR";
}else if(_id==="reles"){
return "RELÉS";
}else if(_id==="otica"){
return "LENTE";
}else if(_id==="radio"){
return "RÁDIO";
}else if(_id==="luz"){
return "LUZ";
}else if(_id==="bote"){
return "PARTIR";
}
return "USAR";
}
function gd_aviso_porta(m,_origem,_destino,_nome){var _escada;
_escada=((gdEq(_origem,"maquinas")&&gdEq(_destino,"atrio"))||(gdEq(_origem,"atrio")&&gdEq(_destino,"maquinas")));
return gdAdd(gdAdd((_escada?"Escada":"Porta"),"   /   "),_nome);
}
function gd_destrancar(m,_destino,_item){
return ((gdEq(_destino,"maquinas")&&gdEq(_item,"chave"))?m.escotilha:"");
}
function gd_examinar(m,_s,_id){var _paginas;
if(gdEq(_id,"corpo")){
return [m.corpo];
}
if(gdEq(_id,"radio")){
return [m.radio,m.eco];
}
if(gdHas(m.dados.notes,_id)){
_paginas=m.dados.notes[_id].slice();
_paginas.shift();
return _paginas;
}
if(gdHas(_s.feitos,_id)){
if(gdEq(_id,"armario")){
return [m.armario_vazio];
}
if(gdEq(_id,"reles")){
return [m.gerador_ativo];
}
if(gdEq(_id,"otica")){
return [m.espelhos_alinhados];
}
}
return [];
}
function gd_achado(m,_item,_nome,_qtd,_dica){
if(gdEq(_item,"cartuchos")){
return [gdAdd(String(_qtd)," cartuchos.")];
}
if(gdEq(_item,"sinalizador")){
return [gdAdd(gdAdd(gdAdd(_nome,", com "),String(m.carga_inicial))," cartuchos."),_dica];
}
if(gdEq(_item,"bilhete")){
return [gdAdd(_nome,"."),m.bilhete];
}
return [gdAdd(_nome,".")];
}
function gd_requisito(m,_s,_id){
if((gdEq(_id,"portao")&&!gdEq(gd_pendente(m,_s.feitos),""))){
return gdAdd("O cais está sob pressão. ",gd_aviso_dreno(m,_s.feitos));
}
if((gdHas(m.dados.drenos,_id)&&gdEq(gd_papel(m,_s,_id),""))){
return "Registro sem pressão.";
}
if((gdEq(_id,"reles")&&!gdHas(_s.mochila,"fusivel"))){
return "Falta um fusível de vidro no painel.";
}
if((gdEq(_id,"otica")&&(!gdHas(_s.feitos,"reles")))){
return "O gerador está parado.";
}
if((gdEq(_id,"tanques")&&!gdHas(_s.mochila,"volante"))){
return "Falta o volante vermelho da oficina.";
}
if((gdEq(_id,"lacre")&&(!gdHas(_s.feitos,"estrelas")))){
return "Trace a constelação no painel da vigia.";
}
if((gdEq(_id,"luz")&&(!gdHas(_s.feitos,"aneis")))){
return "Reorganize os anéis no painel junto à entrada.";
}
if((gdEq(_id,"bau")&&!gdHas(_s.mochila,"resgate"))){
return "Falta a chave do baú do alojamento.";
}
if((gdHas(["bote","fim"],_id)&&(!gdHas(_s.feitos,"portao")))){
return "Abra o portão do cais.";
}
return "";
}
function gd_coletar(m,_s,_item,_quantidade){
if(gdEq(_item,"cartuchos")){
_s.municao=gdAdd(_s.municao,_quantidade);
}else{
_s.mochila.push(_item);
}
if(gdEq(_item,"sinalizador")){
_s.municao=gdAdd(_s.municao,m.carga_inicial);
}
}
function gd_beber(m,_s){
if(((_s.vida>=100)||!gdHas(_s.mochila,"cantil"))){
return false;
}
gdErase(_s.mochila,"cantil");
_s.vida=Math.min(100,gdAdd(_s.vida,m.cura_cantil));
return true;
}
function gd_premiar(m,_s,_id){var _anterior,_carga,_chave_id,_completo,_cracha,_equipe,_falta,_final,_indice,_postal,_regra;
if(gdHas(_s.feitos,_id)){
return [];
}
_falta=gd_requisito(m,_s,_id);
if(!gdEq(_falta,"")){
return [_falta];
}
if(gdHas(m.ordem_resgate,_id)){
_indice=gdFind(m.ordem_resgate,_id);
_anterior=(gdEq(_indice,0)?"luz":m.ordem_resgate[(_indice-1)]);
if((!gdHas(_s.feitos,_anterior))){
return [];
}
}
_s.feitos[_id]=true;
if(gdHas(m.dados.turno,_id)){
_cracha=m.dados.turno[_id];
_carga=Math.min(_cracha[2],(99999-_s.municao));
_s.municao=gdAdd(_s.municao,_carga);
return [gdAdd(_cracha[0],(_carga?gdAdd(gdAdd("   /   +",String(_carga))," munição"):"")),_cracha[1]];
}
if(gdHas(m.dados.drenos,_id)){
return [m.dados.drenos[_id]];
}
if(gdEq(_id,"armario")){
gd_coletar(m,_s,"fusivel",1);
return [m.dados.especiais.armario[3],"Fusível de vidro, embrulhado em estopa."];
}
if(gdEq(_id,"reles")){
gdErase(_s.mochila,"fusivel");
return [m.dados.especiais.reles[3],"Alinhe os espelhos no console do farol. O barulho acordou alguma coisa."];
}
if(gdEq(_id,"otica")){
return [m.dados.especiais.otica[3]];
}
if(gdEq(_id,"luz")){
gd_coletar(m,_s,"cartuchos",m.carga_farol);
return ["Duas pessoas acenam no recife! A ressaca rompeu as linhas do cais. Feche os registros do átrio, arquivo e corredor.",gdAdd(gdAdd(gdAdd(gdAdd("Você guarda ",String(m.carga_farol))," cartuchos de emergência. "),m.instrucoes[m.ordem_resgate[0]]),".")];
}
if(gdEq(_id,"bau")){
gdErase(_s.mochila,"resgate");
return [gdAdd(gdAdd("O baú se abre. Dois coletes e uma corda de reboque. ",m.instrucoes[m.ordem_resgate[gdAdd(gdFind(m.ordem_resgate,_id),1)]]),".")];
}
if(gdEq(_id,"fim")){
_final=["O guincho puxa o casco para perto. Anselmo ergue Lia do convés coberto de sal. Os dois sobem no bote."];
_completo=(m.dados.postais.length>0);
for(var idx4=0;idx4<m.dados.postais.length;idx4++){_postal=m.dados.postais[idx4];{
if((!gdHas(_s.feitos,_postal))){
_completo=false;
}
}}
if(_completo){
_final.push(m.dados.epilogo);
}
_equipe=(m.dados.turno_ids.length>0);
for(var idx5=0;idx5<m.dados.turno_ids.length;idx5++){_chave_id=m.dados.turno_ids[idx5];{
if((!gdHas(_s.feitos,_chave_id))){
_equipe=false;
}
}}
if(_equipe){
_final.push("Dalva liga o rádio e lê cada nome em voz alta. A capitania tenta interromper. Lia segura o botão até o fim da lista.");
}
_final.push("Na volta, o feixe corta a névoa. Desta vez, as três sombras no casco se movem juntas.");
return _final;
}
_regra=gdGet(m.dados.games,_id,gdGet(m.dados.locks,_id,[]));
if((_regra.length>4)){
gd_coletar(m,_s,_regra[4],1);
}
if(gdEq(_id,"socorro")){
gd_coletar(m,_s,"cantil",1);
gd_coletar(m,_s,"cartuchos",m.carga_socorro);
return [gdAdd(gdAdd(String(m.carga_socorro)," cartuchos e um cantil de água doce. "),_regra[3])];
}
if(gdEq(_id,"tanques")){
gdErase(_s.mochila,"volante");
}
if((gdHas(m.ordem_resgate,_id)&&!gdEq(_id,"portao"))){
return [gdAdd(gdAdd(gdAdd(_regra[3]," "),m.instrucoes[m.ordem_resgate[gdAdd(gdFind(m.ordem_resgate,_id),1)]]),".")];
}
return [_regra[3]];
}
function gd_inventario(m,_s){var _item,_itens;
_itens=[];
if(gdHas(_s.feitos,"luz")){
_itens.push("farol");
}
for(var idx6=0;idx6<_s.mochila.length;idx6++){_item=_s.mochila[idx6];{
if(!gdHas(_itens,_item)){
_itens.push(_item);
}
}}
if((_s.municao>0)){
_itens.push("cartuchos");
}
return _itens;
}
function gd_quadro(m){var _dias,_i,_texto;
_dias=["Segunda","Terça","Quarta","Quinta","Sexta"];
_texto="";
for(_i=0;_i<5;_i++){
_texto=gdAdd(_texto,gdAdd(gdAdd(gdAdd(_dias[_i]," "),m.mares[_i])," m   "));
}
return _texto;
}
function gd_pistas(m,_f,_mochila){var _chave_id,_cracha,_dreno,_folha,_lidos,_lidos_turno,_nome,_notas,_postal,_recado;
_notas=[];
if(gdHas(_mochila,"bilhete")){
_notas.push(["Bilhete do Anselmo",m.bilhete]);
}
if(gdHas(_f,"quadro")){
_notas.push(["Marés",gd_quadro(m)]);
}
for(var idx7=0;idx7<m.dados.notas_ids.length;idx7++){_nome=m.dados.notas_ids[idx7];{
if(gdHas(_f,_nome)){
_recado=m.dados.notes[_nome].slice();
if(gdHas(m.dados.postais,_nome)){
_lidos=0;
for(var idx8=0;idx8<m.dados.postais.length;idx8++){_postal=m.dados.postais[idx8];{
if(gdHas(_f,_postal)){
_lidos=gdAdd(_lidos,1);
}
}}
_recado.push(gdAdd(gdAdd(gdAdd(gdAdd(m.dados.colecao,"   /   "),String(_lidos))," de "),String(m.dados.postais.length)));
}
_notas.push(_recado);
}
}}
if(gdHas(_f,"estrelas")){
_notas.push(["Constelação","Leia as placas das bombas, das cartas e do rádio, nessa ordem."]);
}
if(gdHas(_f,"lastro")){
_notas.push(["Guincho","Use o setor da carta, a marca da oficina e a resposta do rádio."]);
}
if((gdHas(_f,"luz")&&(!gdHas(_f,"portao")))){
_folha=["Rede do cais","A salmoura queima. Recuar alivia a pressão. Esquive no jato ou feche o registro."];
for(var idx9=0;idx9<m.dados.drenos_ids.length;idx9++){_dreno=m.dados.drenos_ids[idx9];{
_folha.push(gdAdd(m.dados.setores[_dreno],(gdHas(_f,_dreno)?"   /   Fechado":"   /   Sob pressão")));
}}
_notas.push(_folha);
}
_lidos_turno=0;
for(var idx10=0;idx10<m.dados.turno_ids.length;idx10++){_chave_id=m.dados.turno_ids[idx10];{
if(gdHas(_f,_chave_id)){
_lidos_turno=gdAdd(_lidos_turno,1);
}
}}
for(var idx11=0;idx11<m.dados.turno_ids.length;idx11++){_chave_id=m.dados.turno_ids[idx11];{
if(gdHas(_f,_chave_id)){
_cracha=m.dados.turno[_chave_id];
_notas.push([_cracha[0],_cracha[1],gdAdd(gdAdd(gdAdd("Último turno   /   ",String(_lidos_turno))," de "),String(m.dados.turno_ids.length))]);
}
}}
if(gdEq(_notas.length,0)){
_notas.push(["Caderno vazio","Examine as anotações da estação."]);
}
return _notas;
}
function gd_placas(m,_f){var _flags,_i,_lista,_nomes,_numeros;
_nomes=["Bombas","Cartas","Rádio"];
_flags=["tanques","rumo","canal"];
_numeros=m.dados.locks.lacre[1];
if(gdHas(_f,"luz")){
_nomes=["Carta","Oficina","Rádio"];
_flags=["recife","lastro","pedido"];
_numeros=m.dados.locks.guincho[1];
}
_lista=[];
for(_i=0;_i<3;_i++){
_lista.push(gdAdd(gdAdd(_nomes[_i],"  "),(gdHas(_f,_flags[_i])?_numeros[_i]:"?")));
}
return _lista;
}
var progressProfile = {"raio_jato":2.25,"intervalo_jato":2400,"dano_jato":12,"carga_inicial":8,"carga_socorro":8,"carga_farol":16,"cura_cantil":100,"vigor_retomada":60,"carga_treino":24,"carga_visita":32,"chegada_visita":[4.7,0.9],"angulo_visita":90,"itens_visita":["sinalizador","cantil","bilhete"],"aviso_visita":"Visita sem salvar. Marque uma sala no mapa, siga as setas turquesa e resgate os sobreviventes.","chegada_treino":[3.1,1.25],"angulo_treino":0,"itens_treino":["sinalizador","cantil"],"aviso_treino":"Treino sem salvar. Use Mira, Atirar e Esquiva. As portas voltam ao menu. Para explorar, escolha Continuar ou Novo jogo.","arraia_treino":[6.9,0.51],"escala_item":1.0,"escala_pista":1.65,"altura_indicio":0.17,"giro_indicio":150,"escotilha":"A chave de latão gira com um estalo. A escotilha está aberta.","corpo":"O sal já está secando. Não vai se levantar... por enquanto.","radio":"Só chiado. Por baixo dele, algo respira no ritmo das ondas.","eco":"Sem a luz do farol, nenhum barco vai se aproximar.","armario_vazio":"O armário está vazio. Só restou cheiro de graxa.","gerador_ativo":"O gerador ronca. Os ponteiros tremem no verde.","espelhos_alinhados":"Os espelhos estão alinhados. A escada de caracol leva ao átrio.","bilhete":"Troquei o segredo do armário do galpão. São os dois números da maré mais alta e o dia da semana dela. Domingo é 1.","mares":["2,1","2,4","2,9","3,2","2,7"],"barreiras":{"atrio":"otica","radio":"tanques"},"avisos":{"atrio":"Ligue o gerador e alinhe os espelhos para liberar a escada.","radio":"Escada inundada. Drene a passagem na casa de bombas."},"ordem_torre":["cofre","rumo","tubos","tanques","canal","estrelas","lacre","aneis"],"ordem_resgate":["pedido","recife","lastro","guincho","bau","portao"],"locais":{"pedido":"radio/canal","recife":"cartas/rumo","lastro":"oficina/tubos","guincho":"maquinas/console","bau":"alojamento/bau","portao":"galpao/portao"},"instrucoes":{"cofre":"Arquivo   /   Abra o cofre de cobre","rumo":"Cartas   /   Trace a rota das boias","tubos":"Oficina   /   Conecte os tubos","tanques":"Bombas   /   Drene a passagem","canal":"Rádio   /   Decifre o telegrama","estrelas":"Vigia   /   Una as estrelas","lacre":"Vigia   /   Abra o cadeado","aneis":"Lanterna   /   Ajuste os anéis","pedido":"Rádio   /   Envie um SOS","recife":"Cartas   /   Trace o canal","lastro":"Oficina   /   Ajuste o lastro","guincho":"Máquinas   /   Libere o guincho","bau":"Alojamento   /   Abra o baú","portao":"Galpão   /   Abra o portão do cais"}};
progressProfile.dados={notas_ids:Object.keys(notes),drenos_ids:Object.keys(drenos),turno_ids:Object.keys(turno),hints:hints,rescue:rescue,games:games,locks:locks,notes:notes,especiais:especiais,postais:postais,colecao:colecao,epilogo:epilogo,drenos:drenos,setores:setores,turno:turno};
var progress={perfil:progressProfile,preparar_modo:gd_preparar_modo,vazamento:gd_vazamento,pendente:gd_pendente,aviso_dreno:gd_aviso_dreno,vestigio:gd_vestigio,objetivo:gd_objetivo,chave:gd_chave,bloqueio:gd_bloqueio,abrir:gd_abrir,papel:gd_papel,destaque:gd_destaque,rotulo:gd_rotulo,aviso_porta:gd_aviso_porta,destrancar:gd_destrancar,examinar:gd_examinar,achado:gd_achado,requisito:gd_requisito,coletar:gd_coletar,beber:gd_beber,premiar:gd_premiar,inventario:gd_inventario,quadro:gd_quadro,pistas:gd_pistas,placas:gd_placas};
function gd_numero(m,_v){
return ((typeof _v==="number")&&isFinite(_v));
}
function gd_inteiro(m,_v,_minimo,_maximo){
return (gd_numero(m,_v)&&(_v>=_minimo)&&(_v<=_maximo)&&(gdInt(_v)===_v));
}
function gd_pose(m,_p){
return (Array.isArray(_p)&&(_p.length===3)&&gd_numero(m,_p[0])&&gd_numero(m,_p[1])&&gd_numero(m,_p[2]));
}
function gd_valida(m,_d){var _destino,_i,_id,_item,_limites,_marco,_sala,_vistos;
if(((!(Object.prototype.toString.call(_d)==="[object Object]"))||(!gd_inteiro(m,gdGet(_d,"versao",null),1,1))||(!(typeof gdGet(_d,"sala",null)==="string"))||!gdHas(m.perfil.salas,_d.sala))){
return false;
}
_limites=m.perfil.salas[_d.sala];
if(((!gd_numero(m,gdGet(_d,"x",null)))||(!gd_numero(m,gdGet(_d,"z",null)))||(!gd_numero(m,gdGet(_d,"angulo",null))))){
return false;
}
if(((_d["x"]<0)||(_d["x"]>_limites[0])||(_d.z>0)||((-_d.z)>_limites[1]))){
return false;
}
if(((!gd_inteiro(m,gdGet(_d,"vida",null),1,100))||(!gd_inteiro(m,gdGet(_d,"municao",null),0,99999)))){
return false;
}
if(((!gd_numero(m,gdGet(_d,"duracao",0)))||(gdGet(_d,"duracao",0)<0)||(gdGet(_d,"duracao",0)>2147483647))){
return false;
}
_destino=gdGet(_d,"destino","");
if(((!(typeof _destino==="string"))||((_destino!=="")&&!gdHas(m.perfil.salas,_destino)))){
return false;
}
if(((!Array.isArray(gdGet(_d,"itens",null)))||(!Array.isArray(gdGet(_d,"coletados",null))))){
return false;
}
for(var idx1=0;idx1<_d.itens.length;idx1++){_item=_d.itens[idx1];{
if(((!(typeof _item==="string"))||!gdHas(m.perfil.itens,_item))){
return false;
}
}}
_vistos=[];
for(var idx2=0;idx2<_d.coletados.length;idx2++){_i=_d.coletados[idx2];{
if(((!gd_inteiro(m,_i,0,99999))||!gdHas(m.perfil.pontos,String(gdInt(_i)))||gdHas(_vistos,_i))){
return false;
}
_vistos.push(_i);
}}
if(((!(Object.prototype.toString.call(gdGet(_d,"feitos",null))==="[object Object]"))||(!(Object.prototype.toString.call(gdGet(_d,"visitados",null))==="[object Object]"))||(!(Object.prototype.toString.call(gdGet(_d,"mortos",null))==="[object Object]")))){
return false;
}
for(var idx3=0;idx3<Object.keys(_d.feitos).length;idx3++){_marco=Object.keys(_d.feitos)[idx3];{
if((!gdHas(m.perfil.marcos,_marco)||(!(typeof _d.feitos[_marco]==="boolean"))||(!_d.feitos[_marco]))){
return false;
}
}}
for(var idx4=0;idx4<Object.keys(_d.visitados).length;idx4++){_sala=Object.keys(_d.visitados)[idx4];{
if((!gdHas(m.perfil.salas,_sala)||(!(typeof _d.visitados[_sala]==="boolean"))||(!_d.visitados[_sala]))){
return false;
}
}}
for(var idx5=0;idx5<Object.keys(_d.mortos).length;idx5++){_id=Object.keys(_d.mortos)[idx5];{
if((!gdHas(m.perfil.indices,_id)||(!gd_pose(m,_d.mortos[_id])))){
return false;
}
}}
return true;
}
function gd_do_c3d(m,_s,_antigo){var _chave,_d,_flag,_id,_nomes,_p,_sala,_salas,_torre;
if(((!(Object.prototype.toString.call(_s)==="[object Object]"))||gdHas(_s,"versao")||gdHas(_s,"version")||gdHas(_s,"practice")||gdHas(_s,"visit"))){
return {};
}
if(((!gd_numero(m,gdGet(_s,"y",null)))||(!gd_numero(m,gdGet(_s,"time",null)))||(!(Object.prototype.toString.call(gdGet(_s,"took",null))==="[object Object]"))||(!(Object.prototype.toString.call(gdGet(_s,"dead",null))==="[object Object]")))){
return {};
}
_torre=gdGet(_s,"tower",{});
if(((!(Object.prototype.toString.call(_torre)==="[object Object]"))||(!(Object.prototype.toString.call(gdGet(_torre,"seen",{}))==="[object Object]")))){
return {};
}
_d={};
_d.versao=1;
_d.sala=gdGet(_s,"room",null);
_d["x"]=gdGet(_s,"x",null);
_d.z=(-_s["y"]);
_d.angulo=gdGet(_s,"yaw",null);
_d.vida=gdGet(_s,"life",null);
_d.municao=gdGet(_s,"ammo",null);
_d.itens=gdGet(_s,"bag",null);
_d.duracao=(_s.time/1000.0);
_d.destino=gdGet(_s,"route","");
_d.coletados=[];
for(var idx6=0;idx6<Object.keys(_s.took).length;idx6++){_chave=Object.keys(_s.took)[idx6];{
if((_chave!=="start")){
if((!gdHas(m.perfil.pontos,_chave)||(!gd_inteiro(m,_s.took[_chave],1,1)))){
return {};
}
_d.coletados.push(m.perfil.pontos[_chave]);
}
}}
_d.feitos={};
for(var idx7=0;idx7<Object.keys(_torre).length;idx7++){_id=Object.keys(_torre)[idx7];{
if((_id!=="seen")){
_d.feitos[_id]=_torre[_id];
}
}}
_d.visitados={};
_salas=gdGet(_torre,"seen",{});
for(var idx8=0;idx8<Object.keys(_salas).length;idx8++){_sala=Object.keys(_salas)[idx8];{
if(((!gd_inteiro(m,_salas[_sala],1,1))&&(!((typeof _salas[_sala]==="boolean")&&_salas[_sala])))){
return {};
}
_d.visitados[_sala]=true;
}}
for(var idx9=0;idx9<["opened","power","unlocked"].length;idx9++){_flag=["opened","power","unlocked"][idx9];{
if((!(typeof gdGet(_s,_flag,false)==="boolean"))){
return {};
}
}}
if(gdGet(_s,"opened",false)){
_d.feitos.armario=true;
}
if(gdGet(_s,"power",false)){
_d.feitos.reles=true;
}
if(gdGet(_s,"unlocked",false)){
_d.visitados.maquinas=true;
}
_d.mortos={};
_nomes=(_antigo?m.perfil.antigos:m.perfil.ids);
for(var idx10=0;idx10<Object.keys(_s.dead).length;idx10++){_id=Object.keys(_s.dead)[idx10];{
_p=_s.dead[_id];
if((!gdHas(_nomes,_id)||(!gd_pose(m,_p)))){
return {};
}
_d.mortos[_nomes[_id]]=[_p[0],(-_p[1]),(_p[2]*(Math.PI/180))];
}}
return (gd_valida(m,_d)?_d:{});
}
function gd_ler(m,_d){
if(((Object.prototype.toString.call(_d)==="[object Object]")&&(!gdHas(_d,"versao")))){
return gd_do_c3d(m,_d,true);
}
return (gd_valida(m,_d)?_d:{});
}
function gd_para_c3d(m,_d){var _i,_id,_p,_s;
if((!gd_valida(m,_d))){
return {};
}
_s={};
_s.room=_d.sala;
_s["x"]=_d["x"];
_s["y"]=(-_d.z);
_s.yaw=_d.angulo;
_s.life=_d.vida;
_s.ammo=_d.municao;
_s.bag=_d.itens.slice();
_s.time=(gdGet(_d,"duracao",0)*1000);
_s.route=gdGet(_d,"destino","");
_s.took={};
_s.took.start=1;
for(var idx11=0;idx11<_d.coletados.length;idx11++){_i=_d.coletados[idx11];{
_s.took[String(gdInt(_i))]=1;
}}
_s.tower={};
for(var idx12=0;idx12<Object.keys(_d.feitos).length;idx12++){_id=Object.keys(_d.feitos)[idx12];{
_s.tower[_id]=true;
}}
_s.tower.seen={};
for(var idx13=0;idx13<Object.keys(_d.visitados).length;idx13++){_id=Object.keys(_d.visitados)[idx13];{
_s.tower.seen[_id]=1;
}}
_s.opened=gdHas(_d.feitos,"armario");
_s.power=gdHas(_d.feitos,"reles");
_s.unlocked=gdHas(_d.visitados,"maquinas");
_s.dead={};
for(var idx14=0;idx14<Object.keys(_d.mortos).length;idx14++){_id=Object.keys(_d.mortos)[idx14];{
_p=_d.mortos[_id];
_s.dead[m.perfil.indices[_id]]=[_p[0],(-_p[1]),((_p[2]*180.0)/Math.PI)];
}}
return _s;
}
var checkpoint={perfil:{"salas":{"galpao":[9.0,7.0],"corredor":[12.0,8.0],"alojamento":[6.0,5.0],"maquinas":[8.0,8.0],"atrio":[9.399999618530273,6.599999904632568],"arquivo":[9.399999618530273,6.599999904632568],"cartas":[9.399999618530273,6.599999904632568],"oficina":[9.399999618530273,6.599999904632568],"bombas":[9.399999618530273,6.599999904632568],"radio":[9.399999618530273,6.599999904632568],"vigia":[9.399999618530273,6.599999904632568],"lanterna":[9.399999618530273,6.599999904632568]},"itens":["sinalizador","cartuchos","cantil","bilhete","chave","fusivel","cobre","ferro","vidro","torre","resgate","volante","farol"],"pontos":{"1":1,"0":0,"2":2,"3":3,"4":4,"5":5,"6":6,"7":7,"8":8,"9":9,"10":10,"11":11,"12":12},"marcos":["portao","pedido","recife","lastro","rumo","tubos","tanques","estrelas","aneis","guincho","socorro","cofre","canal","lacre","beliche","diario","registro","rota","dobradura","sinal","janela","dreno_atrio","dreno_arquivo","dreno_corredor","corredor/Guarda1","maquinas/Guarda1","arquivo/Guarda1","oficina/Guarda1","radio/Retorno","vigia/Guarda1","armario","quadro","reles","otica","luz","bau"],"ids":{"galpao0":"galpao/Guarda1","galpao1":"galpao/Retorno","corredor0":"corredor/Guarda1","corredor1":"corredor/Guarda2","corredor2":"corredor/Retorno","alojamento0":"alojamento/Guarda1","maquinas0":"maquinas/Guarda1","maquinas1":"maquinas/Guarda2","maquinas2":"maquinas/Retorno","atrio0":"atrio/Retorno","arquivo0":"arquivo/Guarda1","arquivo1":"arquivo/Retorno","oficina0":"oficina/Guarda1","oficina1":"oficina/Retorno","bombas0":"bombas/Guarda1","bombas1":"bombas/Guarda2","radio0":"radio/Retorno","vigia0":"vigia/Guarda1","vigia1":"vigia/Guarda2","vigia2":"vigia/Retorno"},"indices":{"galpao/Guarda1":"galpao0","galpao/Retorno":"galpao1","corredor/Guarda1":"corredor0","corredor/Guarda2":"corredor1","corredor/Retorno":"corredor2","alojamento/Guarda1":"alojamento0","maquinas/Guarda1":"maquinas0","maquinas/Guarda2":"maquinas1","maquinas/Retorno":"maquinas2","atrio/Retorno":"atrio0","arquivo/Guarda1":"arquivo0","arquivo/Retorno":"arquivo1","oficina/Guarda1":"oficina0","oficina/Retorno":"oficina1","bombas/Guarda1":"bombas0","bombas/Guarda2":"bombas1","radio/Retorno":"radio0","vigia/Guarda1":"vigia0","vigia/Guarda2":"vigia1","vigia/Retorno":"vigia2"},"antigos":{"galpao0":"galpao/Guarda1","galpao1":"galpao/Retorno","corredor0":"corredor/Guarda1","corredor1":"corredor/Guarda2","corredor2":"corredor/Retorno","alojamento0":"alojamento/Guarda1","maquinas0":"maquinas/Guarda1","maquinas1":"maquinas/Guarda2","atrio0":"atrio/Retorno","arquivo0":"arquivo/Guarda1","arquivo1":"arquivo/Retorno","oficina0":"oficina/Guarda1","oficina1":"oficina/Retorno","bombas0":"bombas/Guarda1","bombas1":"bombas/Guarda2","radio0":"radio/Retorno","vigia0":"vigia/Guarda1","vigia1":"vigia/Guarda2"}},ler:gd_ler,do_c3d:gd_do_c3d,para_c3d:gd_para_c3d};
module.exports={checkpoint:checkpoint,checkDial:checkDial,beam:gd_feixe,wet:gd_fluxo,weight:weight,progress:progress,create:create,flow:flow,rooms:rooms,wings:wings,hints:hints,notes:notes,locks:locks,games:games,rescue:rescue,surge:surge,weights:weights,capacities:capacities,edges:edges,especiais:especiais,postais:postais,colecao:colecao,epilogo:epilogo,drenos:drenos,setores:setores,turno:turno};

module.exports.targeting=(function(){
var m={"half_angle":105.0,"notice":1.9,"inspect":0.8};
function gd_begin(m,_s,_yaw){
_s.forward=Math.cos(_yaw);
_s.side=Math.sin(_yaw);
_s.limit=Math.cos((m.half_angle*(Math.PI/180)));
_s.selected=(-1);
_s.distance=(-1.0);
_s.priority=(-12);
_s.exit_index=(-1);
_s.exit_distance=(m.notice*m.notice);
}
function gd_offer(m,_s,_index,_dx,_dy,_reach,_free,_priority,_door){var _d;
_d=((_dx*_dx)+(_dy*_dy));
if((_door&&(_d<=_s.exit_distance))){
_s.exit_index=_index;
_s.exit_distance=_d;
}
if(((_reach<=0.0)||(_d>(_reach*_reach))||(_priority<_s.priority))){
return;
}
if(((_priority===_s.priority)&&(_d>=_s.distance))){
return;
}
if(((_d>(_free*_free))&&(((_dx*_s.forward)+(_dy*_s.side))<((_s.limit*Math.sqrt(_d))-1e-06)))){
return;
}
_s.selected=_index;
_s.distance=_d;
_s.priority=_priority;
}
function gd_inspect_object(m,_s,_index,_dx,_dy){
gd_offer(m,_s,_index,_dx,_dy,m.inspect,0.75,(-11),false);
}
return {begin:function(a0,a1){return gd_begin(m,a0,a1);},offer:function(a0,a1,a2,a3,a4,a5,a6,a7){return gd_offer(m,a0,a1,a2,a3,a4,a5,a6,a7);},inspect_object:function(a0,a1,a2,a3){return gd_inspect_object(m,a0,a1,a2,a3);}};
})();
module.exports.targets={"galpao":[["corredor",8.75,4.900000095367432,1.2,1.0,0,0,-1],["armario",6.900000095367432,6.399999618530273,1.05,0.75,0,-1,-1],["caixas",1.75,1.0499999523162842,0.95,0.75,0,-1,1],["bancada",3.9000000953674316,6.199999809265137,0.95,0.75,0,-1,0],["prateleira",7.900000095367432,0.75,0.95,0.75,0,-1,2],["portao",0.4000000059604645,3.4000000953674316,0.95,0.75,0,-1,-1],["bote",4.199999809265137,2.440000057220459,0.95,0.75,0,-1,-1]],"corredor":[["galpao",0.25,1.2000000476837158,1.2,1.0,0,0,-1],["alojamento",5.0,2.1500000953674316,1.2,1.0,0,1,-1],["maquinas",10.800000190734863,7.75,1.2,1.0,0,2,-1],["quadro",6.75,2.299999952316284,1.0,0.75,0,-1,-1],["comoda",8.149999618530273,1.600000023841858,0.95,0.75,0,-1,3],["dreno_corredor",3.5999999046325684,1.75,1.1,1.1,0,-1,-1]],"alojamento":[["corredor",3.0,0.25,1.2,1.0,0,0,-1],["mesa",4.75,4.099999904632568,0.95,0.75,0,-1,4],["bau",1.0,0.8500000238418579,0.95,0.75,0,-1,5],["radio",4.099999904632568,4.299999713897705,0.9,0.75,0,-1,-1],["cama",1.5,3.0999999046325684,0.95,0.75,0,-1,6],["beliche",1.4500000476837158,4.559999942779541,0.95,0.75,0,-1,-1]],"maquinas":[["corredor",4.0,0.25,1.2,1.0,0,0,-1],["atrio",5.550000190734863,6.519999980926514,1.2,1.0,0,1,-1],["painel",0.3199999928474426,4.630000114440918,1.0,0.75,0,-1,-1],["console",2.950000047683716,7.200000286102295,1.05,0.75,0,-1,-1],["caixa",0.699999988079071,1.2999999523162842,0.95,0.75,0,-1,7]],"atrio":[["maquinas",4.699999809265137,0.23999999463558197,1.2,1.0,0,0,-1],["radio",4.699999809265137,6.360000133514404,1.2,1.0,0,1,-1],["arquivo",0.23999999463558197,3.299999952316284,1.2,1.0,0,2,-1],["oficina",9.15999984741211,3.299999952316284,1.2,1.0,0,3,-1],["diario",2.0,1.0499999523162842,0.95,0.75,0,-1,-1],["cofre",7.5,5.550000190734863,0.95,0.75,0,-1,-1],["reserva",6.900000095367432,0.7200000286102295,0.95,0.75,0,-1,8],["dreno_atrio",2.299999952316284,4.550000190734863,1.1,1.1,0,-1,-1]],"arquivo":[["cartas",0.23999999463558197,3.299999952316284,1.2,1.0,0,0,-1],["atrio",9.15999984741211,3.299999952316284,1.2,1.0,0,1,-1],["registro",7.099999904632568,1.0299999713897705,0.95,0.75,0,-1,-1],["cofre",1.899999976158142,5.550000190734863,0.95,0.75,0,-1,-1],["dreno_arquivo",5.599999904632568,4.849999904632568,1.1,1.1,0,-1,-1]],"cartas":[["arquivo",9.15999984741211,3.299999952316284,1.2,1.0,0,0,-1],["rota",7.25,5.550000190734863,0.95,0.75,0,-1,-1],["rumo",1.899999976158142,1.0499999523162842,0.95,0.75,0,-1,-1],["reserva",7.5,0.7799999713897705,0.95,0.75,0,-1,9],["dobradura",1.1799999475479126,3.759999990463257,0.95,0.75,0,-1,-1]],"oficina":[["atrio",0.23999999463558197,3.299999952316284,1.2,1.0,0,0,-1],["bombas",9.15999984741211,3.299999952316284,1.2,1.0,0,1,-1],["tubos",2.0,5.550000190734863,0.95,0.75,0,-1,-1],["reserva",7.5,5.800000190734863,0.95,0.75,0,-1,10]],"bombas":[["oficina",0.23999999463558197,3.299999952316284,1.2,1.0,0,0,-1],["tanques",7.199999809265137,5.550000190734863,0.95,0.75,0,-1,-1],["reserva",2.0,0.7599999904632568,0.95,0.75,0,-1,11]],"radio":[["atrio",4.699999809265137,0.23999999463558197,1.2,1.0,0,0,-1],["vigia",4.699999809265137,6.360000133514404,1.2,1.0,0,1,-1],["sinal",1.899999976158142,5.550000190734863,0.95,0.75,0,-1,-1],["canal",7.380000114440918,1.0299999713897705,0.95,0.75,0,-1,-1],["reserva",1.100000023841858,1.100000023841858,0.95,0.75,0,-1,12]],"vigia":[["radio",4.699999809265137,0.23999999463558197,1.2,1.0,0,0,-1],["lanterna",4.699999809265137,6.360000133514404,1.2,1.0,0,1,-1],["estrelas",7.300000190734863,5.550000190734863,0.95,0.75,0,-1,-1],["lacre",2.0,1.0399999618530273,0.95,0.75,0,-1,-1]],"lanterna":[["vigia",4.699999809265137,0.23999999463558197,1.2,1.0,0,0,-1],["aneis",2.0,1.0399999618530273,0.95,0.75,0,-1,-1],["luz",4.699999809265137,4.28000020980835,0.95,0.75,0,-1,-1],["janela",5.920000076293945,5.190000057220459,0.95,0.75,0,-1,-1]]};
