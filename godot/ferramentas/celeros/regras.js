// Adaptacao do estado do jogo de cameras fixas aos metodos de mecanismo.gd.
var config = {correio:correio,sal:sal, weights:weights, edges:edges, capacities:capacities};
function play(i) {
    this.cursor = i;
    return gd_jogar(this,i);
}
function advance(ms) { gd_avancar(this,ms); }
function reset() { gd_reiniciar(this); }
function undo() { gd_desfazer(this); }
function create(id) {
    var def = gdConst.config[id];
    var m = {id:id,anotacao:"",count:def[0],segredo:def[1],cursor:0,historico:[],dados:config,
             advance:advance,play:play,undo:undo,reset:reset};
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
