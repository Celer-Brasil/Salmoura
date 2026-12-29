// Mesmo teste no Node e no Duktape, incluindo a traducao final para o canvas.
var curtain={};
var comandos=[], tamanho, cor, alinhamento, olho, foco, focal, onda, camera, quadros=0;
var System={
    fillTriangle:function(x,y,u,v,a,b,c){ comandos.push([5,x,y,u,v,a,b,c]); },
    fillRect:function(x,y,w,h,c){ comandos.push([0,x,y,w,h,0,c]); },
    fillRoundRect:function(x,y,w,h,r,c){ comandos.push([0,x,y,w,h,r,c]); },
    fillSmoothCircle:function(x,y,r,c){ comandos.push([1,x,y,r,c]); },
    drawWideLine:function(x,y,u,v,w,c){ comandos.push([2,x,y,u,v,w,c]); },
    setTextColor:function(c){ cor=c; },
    setTextSize:function(e){ tamanho=e; },
    setTextDatum:function(d){ alinhamento=d; },
    drawString:function(s,x,y,f){
        if (f!==2 || (alinhamento!==4 && alinhamento!==5)) throw Error("Fonte ou alinhamento");
        comandos.push([alinhamento===5?3:4,x,y,s,tamanho,cor]);
    }
};
function conferir(m,line) {
    var a=JSON.parse(line), t=m.ui, p={x:a[2],y:a[3]}, r, i;
    switch(a[0]) {
    case "sessao":
        r=t.session[a[1]].apply(null,a[2]);
        if(JSON.stringify(r)!==JSON.stringify(a[3])) throw Error(JSON.stringify(r)+" / "+line);
        return;
    case "corte":
        if(!a[2]) t.session.iniciar(curtain,a[1]);
        r=t.session.avancar(curtain,a[3]);
        if(r!==a[4] || !(Math.abs(curtain.brilho-a[5])<1e-6) || curtain.ativo!==a[6])
            throw Error(JSON.stringify(curtain)+" / "+line);
        return;
    case "desenho":
        comandos.length=0;
        t.draw(a[1],a[2]);
        quadros++;
        if(comandos.length!==a[3].length) throw Error("Total de comandos "+a[1]);
        for(i=0;i<comandos.length;i++) {
            if(JSON.stringify(comandos[i])!==JSON.stringify(a[3][i]))
                throw Error(a[1]+" "+JSON.stringify(comandos[i])+" / "+JSON.stringify(a[3][i]));
        }
        return;
    case "menu": r=t.menu(a[1],p); break;
    case "direcao": r=t.navigate(a[1],p.x,p.y); break;
    case "item": r=t.item(a[1],p,a[4]); break;
    case "orbita":
        if(!a[2]) camera=m.orbit(a[1],{camera:function(e,c,f){ olho=e; foco=c; focal=f; }},
            function(x,y){ onda=(x===660 && y===280); },t.catalog,t.preview());
        onda=false;
        camera.update(a[3].map(function(d){return {id:d[0],x:d[1],y:d[2]};}),30);
        if(onda!==a[7] || foco[2]!==a[5] || focal!==a[6]) throw Error("Alvo "+line);
        for(i=0;i<3;i++) if(!(Math.abs(olho[i]-a[4][i])<1e-6)) throw Error("Camera "+line);
        return;
    default: throw Error(line);
    }
    if(r!==a[a.length-1]) throw Error(r+" / "+line);
}
if(typeof process!=="undefined") {
    var fs=require("node:fs"), dir=process.argv[2], mod={};
    require("node:vm").runInNewContext(fs.readFileSync(dir+"/telas.js","utf8"),{module:mod,System:System});
    var lines=fs.readFileSync(process.argv[3],"utf8").trim().split("\n");
    var app={ui:mod.exports,orbit:require(dir+"/orbit")};
    lines.forEach(function(l){conferir(app,l);});
    if(lines.length<5000 || quadros<28) throw Error("Faltam casos de telas");
    console.log("OK: "+lines.length+" casos com "+quadros+" desenhos de interface equivalentes");
}
