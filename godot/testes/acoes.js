// A mesma verificacao roda no Node e no Duktape do firmware em host.
function igual(a,b) {
    if (a===b) return true;
    if (typeof a==="number" && typeof b==="number") return Math.abs(a-b)<1e-7;
    if (a && b && typeof a==="object" && typeof b==="object") {
        var keys=Object.keys(a), i;
        if (Array.isArray(a)!==Array.isArray(b) || keys.length!==Object.keys(b).length) return false;
        for(i=0;i<keys.length;i++) if(!igual(a[keys[i]],b[keys[i]])) return false;
        return true;
    }
    return false;
}
function conferir(A,line) {
    var r=JSON.parse(line), args=r[1];
    var save=A.checkpoint && r[0] in A.checkpoint;
    var area=A.targeting && r[0] in A.targeting;
    if (A.progress) A=area ? A.targeting : save ? A.checkpoint : A.progress;
    if (A.entrada && r[0] in A.entrada) {
        A=A.entrada;
        if (r[0]==="ler_pad" && !igual(args[1],A.botoes)) throw Error("InputMap divergente");
    }
    var query=[save ? A : A.perfil].concat(args), calls=[];
    if (r[0]==="selecionar") {
        query.push(function(i,q) {
            calls.push(["medir",i]);
            var p=r[4][i];
            if (!p[2]) return false;
            q.dx=p[0]; q.dy=p[1]; return true;
        },function(i) { calls.push(["livre",i]); return r[4][i][3]; });
    }
    if (r[0]==="contornar") query.push(function(f,x,y) {
        if (f!==args[0]) throw Error("estado da sonda");
        calls.push([x,y]); return calls.length===r[4];
    });
    var got=A[r[0]].apply(null,area ? args : query);
    if (r[5] && !igual(calls,r[5])) throw Error("consultas divergentes "+JSON.stringify(calls)+" != "+line);
    if (!igual(got===undefined?null:got,r[2]) || !igual(args,r[3])) throw Error(r[0]+" "+JSON.stringify([got,args])+" != "+line);
}
if (typeof process!=="undefined") {
    var campanha = process.argv[4]==="progressao";
    var A = require(process.argv[2]+(campanha?"/torre":"/movimento"));
    var rows = require("node:fs").readFileSync(process.argv[3],"utf8").trim().split("\n");
    var names = {};
    rows.forEach(function(line) {
        conferir(A,line);
        names[JSON.parse(line)[0]]=true;
    });
    if(Object.keys(names).length!==(campanha?28:25) || rows.length<4300) throw Error("Trajeto incompleto");
    console.log("OK: "+rows.length+" amostras de "+(campanha?"campanha":"controles, movimento e combate")+" identicas no Godot e ES5");
}
