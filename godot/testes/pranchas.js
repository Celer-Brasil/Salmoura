// Captura as chamadas de desenho nativas apos a compilacao e a minificacao.
var tinta, escala, comandos=[], mesa, mecanismo, quadros=0;
var System = {
    delay:function(){}, present:function(){},
    fillRect:function(x,y,w,h,c){ comandos.push([0,x,y,w,h,0,c]); },
    fillRoundRect:function(x,y,w,h,r,c){ comandos.push([0,x,y,w,h,r,c]); },
    fillSmoothCircle:function(x,y,r,c){ comandos.push([1,x,y,r,c]); },
    drawWideLine:function(x,y,u,v,w,c){ comandos.push([2,x,y,u,v,w,c]); },
    setTextColor:function(c){ tinta=c; },
    setTextSize:function(e){ escala=e; },
    setTextDatum:function(d){ if(d!==5) throw Error("Texto fora do centro"); },
    drawString:function(s,x,y,f){
        if (f!==2 || /[^\x20-\xff]/.test(s)) throw Error("Fonte: "+s);
        comandos.push([3,x,y,s,escala,tinta]);
    }
};
function conferir(modulos,line) {
    var r=JSON.parse(line), k=r[1], status=0, i;
    comandos.length=0;
    if (!k.length) {
        mecanismo=modulos.torre.create(r[0]);
        mecanismo.anotacao=r[6];
        mesa=modulos.mesa.create({});
        mesa.draw(mecanismo);
    } else {
        status=mesa.input(mecanismo,{dx:k[0],dy:k[1],hitAction:k[2],tap:k[3]===-1?null:{x:k[3],y:k[4]}},k[5]);
    }
    if (status!==r[2] || mecanismo.cursor!==r[3] || mecanismo.rodas.join()!==r[4].join()) throw Error("Entrada "+line.slice(0,120));
    if (!r[5].length) return;
    quadros++;
    if(comandos.length!==r[5].length) throw Error(r[0]+" comandos: "+comandos.length+" / "+r[5].length);
    for (i=0;i<comandos.length;i++) {
        if(JSON.stringify(comandos[i])!==JSON.stringify(r[5][i]))
            throw Error(r[0]+" comando "+i+": "+JSON.stringify(comandos[i])+" / "+JSON.stringify(r[5][i]));
    }
}
if (typeof process!=="undefined") {
    var fs=require("node:fs"), pacote=process.argv[2], torre=require(pacote+"/torre"), m={exports:{}};
    require("node:vm").runInNewContext(fs.readFileSync(pacote+"/mesa.js","utf8"), {
        System:System,module:m,require:function(id) { if(id!=="torre") throw Error(id); return torre; }
    });
    var lines=fs.readFileSync(process.argv[3],"utf8").trim().split("\n");
    lines.forEach(function(line){ conferir({torre:torre,mesa:m.exports},line); });
    if(lines.length<4500 || quadros<900) throw Error("Percurso incompleto");
    console.log("OK: "+lines.length+" entradas e "+quadros+" desenhos identicos entre Godot e ES5");
}
