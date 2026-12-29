var partida, telas=0, etapas=0;
function conferir(create,line) {
    var a=JSON.parse(line), screen={}, i;
    if (!partida) {
        "drawCircle fillSmoothCircle fillRect fillRoundRect drawWideLine fillTriangle setTextDatum setTextSize setTextColor drawString delay".split(" ").forEach(function(k){
            screen[k]=function(){};
        });
        screen.present=function(){telas++;};
        partida=create(screen,function(){},-1);
    }
    if (!a[0]) {
        if (partida.hit(a[1],a[2])!==a[3]) throw Error("Toque "+line);
        return;
    }
    var tecla=a[2],pad={hitAction:tecla===5,dx:tecla===1?-1:tecla===2?1:0,dy:tecla===3?1:tecla===4?-1:0};
    if (!partida.tick(a[1],pad)) throw Error("Saiu durante o voo");
    var s=partida.modelo.s;
    for (var k in a[3]) {
        if(k==="p") {
            for (var campo in s.p) if(s.p[campo]!==a[3].p[campo]) throw Error("Posicao "+campo);
        } else if (JSON.stringify(s[k])!==JSON.stringify(a[3][k])) throw Error("Estado "+k+" em "+s.i);
    }
    if (a[4].length && JSON.stringify(partida.modelo.comandos)!==JSON.stringify(a[4])) {
        for(i=0;i<a[4].length;i++) if(JSON.stringify(partida.modelo.comandos[i])!==JSON.stringify(a[4][i]))
            throw Error("Desenho "+s.i+" "+JSON.stringify(partida.modelo.comandos[i])+" esperado "+JSON.stringify(a[4][i]));
        throw Error("Quantidade de comandos");
    }
    if(s.fase==="salvo" && s.marca) etapas++;
}
if(typeof process!=="undefined"){
    var create=require(process.argv[2]+"/linha.js");
    var rows=require("node:fs").readFileSync(process.argv[3],"utf8").trim().split("\n");
    rows.forEach(function(l){conferir(create,l);});
    if (!partida || etapas!==partida.modelo.rotas.length || partida.tick(1,{back:true})) throw Error("Saida ou resgate");
    console.log("OK: "+rows.length+" comparacoes de Linha de Vida, "+etapas+" resgates e "+telas+" quadros");
}
