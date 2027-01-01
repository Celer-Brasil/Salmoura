// Executa o modulo do pacote com e sem minificacao.
function igual(recebido, esperado, nome) {
    if (JSON.stringify(recebido)!==JSON.stringify(esperado)) {
        var i=0;
        while (i<esperado.length && JSON.stringify(recebido[i])===JSON.stringify(esperado[i])) i++;
        throw Error(nome+" em "+i+": "+JSON.stringify(recebido[i])+" / "+JSON.stringify(esperado[i]));
    }
}
function conferir(nav,line) {
    var r=JSON.parse(line), view={right:r[2]}, screen={}, display=nav.create(screen);
    if (!r[0]) {
        var room={size:r[1],doors:[],solids:[]};
        igual(nav.chart(room,view).point(r[3],r[4]),r[5],"Projecao");
        display.reset(room,view,"");
        igual(display.stick(r[6],r[7],r[7],-r[6],r[8]),r[9],"Manche");
        return;
    }
    var calls=0;
    "drawCircle fillSmoothCircle fillRect fillRoundRect drawWideLine fillTriangle setTextDatum setTextSize setTextColor drawString".split(" ").forEach(function(k){
        screen[k]=function(){calls++;};
    });
    display.reset(r[1],view,r[3]);
    var s=r[4], hero={x:r[5][0],y:r[5][1],yaw:0};
    var items=r[6].map(function(p){return {x:p[0],y:p[1]};});
    var foes=r[7].map(function(f){return {body:{x:f[0],y:f[1]},does:s.alerta?"ataca":"anda"};});
    foes.push({does:"morta"},{does:"espera"});
    igual(display.update(s,0,hero,items,foes,true),r[8],s.sala+" "+s.camera);
    if (!calls) throw Error("Painel vazio");
    if (s.mensagem) igual(display.read(s.mensagem),r[9],"Leitura");
    calls=0;
    var next=JSON.parse(JSON.stringify(s));
    igual(display.update(next,100,hero,items,foes,false),[],"Quadro parado");
    if (calls) throw Error("Redesenho sem mudanca");
    s.vida--;
    var delta=display.update(s,110,hero,items,foes,false);
    if (!calls || delta.length>=r[8].length) throw Error("Atualizacao parcial de vigor");

    if (s.mira && s.alvo) {
        if (s.nome!=="ATIRAR" || s.nivel!==8 || !s.pendente) throw Error("Cadencia");
        var press=JSON.parse(JSON.stringify(s));
        press.toque=true;
        var touch=display.update(press,112,hero,items,foes,false);
        if (touch.length!==2 || touch[0][0]!==0) throw Error("Redesenho desnecessario do gatilho");
        var empty=JSON.parse(JSON.stringify(s));
        empty.municao=0; empty.pendente=false; empty.toque=true; empty.alerta="";
        var redraw=display.update(empty,115,hero,items,foes,false);
        if (empty.nome!=="VAZIO" || empty.nivel!==-1 ||
            !redraw.some(function(c){return c[3]==="Sem cartuchos";})) throw Error("Ultimo cartucho");
        var ready=JSON.parse(JSON.stringify(empty));
        ready.tiro=12; ready.municao=1;
        display.update(ready,120,hero,items,foes,false);
        if (ready.nivel!==12 || ready.nome!=="ATIRAR") throw Error("Sinalizador pronto");
    }
    // O carimbo acompanha coletas e cortes, mas um giro so muda a seta.
    var saved=0, restored=0, game={handle:7,roomTail:function(n){
        if (n>140*138*2) return -1;
        if (n!==140*138*2) throw Error("Tamanho RGB565");
        return 1024;
    }};
    function check(h,at,x,y,w,t) {
        igual([h,at,x,y,w,t],[7,1024,nav.layout.Mapa.x-70,nav.layout.Mapa.y-69,140,138],"Area do mapa");
    }
    screen.nativeGrab=function(){check.apply(null,arguments); saved++; return true;};
    screen.nativeDraw=function(){check.apply(null,arguments); restored++; return true;};
    display.reset(r[1],view,r[3],game);
    display.update(s,200,hero,items,foes,true);
    hero.yaw+=72;
    display.pulse(310,hero,items,foes);
    igual([saved,restored],[1,0],"Projecao antes do desenho");
    display.pulse(320,hero,items,foes);
    igual([saved,restored],[1,0],"Simbolos antes do desenho");
    display.pulse(340,hero,items,foes);
    igual([saved,restored],[1,1],"Reuso da planta");
    display.pulse(430,hero,items.concat([{x:1,y:1}]),foes);
    igual([saved,restored],[2,1],"Itens alterados");
    display.reset(r[1],view,"",game);
    display.update(s,500,hero,items,foes,false);
    igual([saved,restored],[3,1],"Corte de camera");
    if (!s.mensagem) {
        var shot=JSON.parse(JSON.stringify(s));
        shot.municao=shot.municao===4 ? 3 : 4;
        calls=0;
        display.update(shot,520,hero,items,foes,false);
        if (display.ammo(3,4)) throw Error("Nao pode ultrapassar a fila");
        if (calls || !display.pulse(540,hero,items,foes) || !calls) throw Error("Municao no proximo quadro");
        calls=0;
        if (!display.ammo(3,4) || !calls) throw Error("Contador de municao");
        var numberCalls=calls;
        calls=0;
        if (!display.ammo(2,3) || calls<=numberCalls) throw Error("Cartuchos sem atualizacao");
        calls=0;
        display.update(s,550,hero,items,foes,false);
        if (calls) throw Error("Desenho duplicado");
        var hit=JSON.parse(JSON.stringify(s));
        hit.vida--;
        display.update(hit,560,hero,items,foes,false);
        if (!calls || display.pulse(570,hero,items,foes)) throw Error("Dano pendente no painel");
    }
    // A mensagem de coleta interrompe pulse(). O mesmo quadro deve apagar
    // o item e descartar o desenho pendente, mesmo com Dalva parada.
    var before=items.concat([{x:1,y:1}]), reading=JSON.parse(JSON.stringify(s));
    reading.mensagem="Item recolhido";
    display.update(s,800,hero,before,foes,true);
    hero.yaw+=72;
    display.pulse(910,hero,before,foes);
    display.pulse(930,hero,before,foes);
    var grabs=saved;
    display.update(reading,940,hero,items,foes,false);
    if (saved!==grabs+1 || display.pulse(960,hero,items,foes)) throw Error("Ponto antigo durante a coleta");
    game.roomTail=function(){return -1;};
    display.reset(r[1],view,"",game);
    calls=0;
    display.update(s,600,hero,items,foes,false);
    if (!calls || saved!==grabs+1 || restored!==1) throw Error("Sem espaco para o minimapa");

    // O fundo do direcional nunca ocupa a planta. Falha de restauracao
    // deve voltar ao desenho integral com as primitivas do Godot.
    var copies=0;
    game.roomTail=function(n){return n>140*138*2 ? 64 : 42000;};
    screen.nativeGrab=function(h,at,x,y,w,t){
        if (at===64) igual([x,y,w,t],[nav.layout.Direcional.x-68,nav.layout.Direcional.y-68,136,136],"Fundo do direcional");
        return true;
    };
    screen.nativeDraw=function(h,at){
        if (at!==64) throw Error("Area do direcional");
        return ++copies===1;
    };
    display.reset(r[1],view,"",game);
    var stick=JSON.parse(JSON.stringify(s));
    stick.ativo=true; stick.vetor=[0,0,0,0];
    display.update(stick,700,hero,items,foes,true);
    var right=JSON.parse(JSON.stringify(stick));
    right.vetor=[24,0,0,0];
    calls=0;
    display.update(right,720,hero,items,foes,false);
    var partial=calls;
    calls=0;
    display.update(stick,740,hero,items,foes,false);
    display.pulse(760,hero,items,foes);
    if (copies!==2 || !partial || calls<=partial) throw Error("Recomposicao do direcional");
}
if (typeof process!=="undefined") {
    var nav=require(process.argv[2]+"/navega.js");
    var rows=require("node:fs").readFileSync(process.argv[3],"utf8").trim().split("\n");
    rows.forEach(function(line){conferir(nav,line);});
    if (!rows.length || rows.length%167) throw Error("Cameras incompletas");
    console.log("OK: "+rows.length+" comparacoes de painel, minimapa e manche em "+rows.length/167+" cameras");
}
