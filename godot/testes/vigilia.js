var watch,beam,signal,paints=0;
function conferir(create,line) {
    var a=JSON.parse(line), screen={};
    if (!watch) {
        "fillScreen drawCircle fillSmoothCircle fillRect fillRoundRect drawWideLine fillTriangle setTextDatum setTextSize setTextColor drawString".split(" ").forEach(function(k){
            screen[k]=function(){};
        });
        watch=create(screen,{aim:function(x){beam=x;},menu:function(){paints++;},frame:function(){}},function(id){signal=id;});
    }
    if (!a[0]) {
        if (watch.hit(a[1],a[2])!==a[3]) throw Error("Toque "+line);
        return;
    }
    var pad={hitAction:a[4],dx:a[3]};
    if (a[2]===-3) pad.hitBag=true;
    if (a[2]>=0) pad.tap={x:184+328*a[2],y:532};
    var old=paints;
    signal="";
    if (!watch.tick(a[1],pad)) throw Error("Saida inesperada");
    var s=watch.radio.s;
    for (var k in a[5]) if (a[5][k]!==s[k]) throw Error("Estado "+k+" "+s[k]+" / "+a[5][k]);
    if (beam!==(a[6]<0?-2:a[6]) || signal!==s.som) throw Error("Facho ou som em "+s.fase);
    if (JSON.stringify(paints===old ? [] : watch.radio.comandos)!==JSON.stringify(a[7])) throw Error("Desenho "+s.fase);
}
if(typeof process!=="undefined"){
    var create=require(process.argv[2]+"/vigilia.js");
    var rows=require("node:fs").readFileSync(process.argv[3],"utf8").trim().split("\n");
    rows.forEach(function(l){conferir(create,l);});
    if (rows.length<5170 || paints<10 || !watch.radio.turnos.length) throw Error("Vigilia incompleta");
    console.log("OK: "+rows.length+" comparacoes da Vigilia, "+paints+" paineis com sinais e efeitos");
}
