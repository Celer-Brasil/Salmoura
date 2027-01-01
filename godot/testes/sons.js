// Usa as funcoes geradas para o jogo, incluindo a regra de prioridade.
function conferir(create,line) {
    var r=JSON.parse(line), time=8000, tones=[], accepted=r[3];
    var fx=create({millis:function(){return time;},sfx:function(v){tones=v;return accepted?v.length:0;}});
    fx.play(r[0]);
    if (JSON.stringify(tones)!==JSON.stringify(r[4])) throw Error("Primeiro efeito: "+line);
    tones=[]; time+=r[2]; accepted=true;
    fx.play(r[1]);
    if (JSON.stringify(tones)!==JSON.stringify(r[5])) throw Error("Prioridade: "+line);
    if (fx.panel(null,r[6],r[7],r[2]<0)!==r[8] || fx.award(null,r[6],r[3])!==r[9]) throw Error("Painel: "+line);
}
if (typeof process!=="undefined") {
    var fs=require("node:fs"), src=fs.readFileSync(process.argv[2]+"/main.js","utf8");
    var start=src.indexOf("// C3D:SFX"), end=src.indexOf("// C3D:/SFX",start);
    if (start<0 || end<0) throw Error("Adaptador de som ausente");
    var mod="module.exports=function(S){\n"+src.slice(start,end)+"\nreturn {play:sfx,panel:gd_painel,award:gd_premio};};";
    if (process.argv[4]) fs.writeFileSync(process.argv[4],mod);
    var create=require("node:vm").runInNewContext(mod,{module:{}});
    var rows=fs.readFileSync(process.argv[3],"utf8").trim().split("\n");
    rows.forEach(function(line){conferir(create,line);});
    if (rows.length!==20*20*36) throw Error("Roteiro incompleto");
    console.log("OK: "+rows.length+" comparacoes de audio no Godot e ES5");
}
