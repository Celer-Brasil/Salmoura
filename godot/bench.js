// ES5. bench.py insere este ensaio no escopo do jogo, apenas no pacote de bancada.
// Dez quadros de aquecimento por cena. O tempo de desenho exclui a espera do painel.
function runBench(id,name,x,y,active,wet) {
    var t=0,n=0,slow=0,busy=0,js=0,max=0,z=0,faces=0,cost=0,maxTiles=0;
    if (name) {
        var visit=fresh();
        visit.visit=true; visit.power=visit.unlocked=visit.opened=true;
        visit.tower={seen:{maquinas:1},otica:1,tanques:wet?0:1}; visit.took={start:1,0:1,1:1,2:1,3:1,4:1,5:1,6:1,7:1};
        visit.room=name; visit.x=x; visit.y=y; visit.yaw=90;
        visit.bag=["sinalizador","cantil","bilhete"]; visit.ammo=32;
        begin(visit);
    } else { mode='titulo'; screenTitle(); }
    var start=S.millis(),prev=start,now,dt,seq=0;
    while(t<(name?5000:5200)) {
        input();
        now=S.millis(); dt=Math.max(1,Math.min(100,now-prev));prev=now;
        if (name) {
            if (active===1) { movement.read(pad,(seq%60 < 30 ? .58 : -.58),0); movement.update(pad,g.data.views[g.current]); }
            pad.aim=active===2; state.life=100;
            tick(dt); frameHud(false);
            if (!g.frame(dt)) throw new Error("Quadro recusado no ensaio");
        } else {
            title.frame(dt,null);
            t=S.millis()-start;
            continue;
        }
        var end=S.millis(),elapsed=end-start-t;
        seq++;
        if (seq<=10) { start=end; continue; }
        t=end-start; n++; if(elapsed>25)slow++; max=Math.max(max,elapsed);
        js+=elapsed-g.ms;
        z+=S.nativeCall(g.handle,1,4,0); cost+=S.nativeCall(g.handle,1,5,0);
        faces+=S.nativeCall(g.handle,1,0,0);
        busy+=S.nativeCall(g.handle,1,6,0);
        maxTiles=Math.max(maxTiles,S.nativeCall(g.handle,1,1,0));
    }
    if (!name) return;
    function rate(a){return (a/n).toFixed(2);}
    S.print("SALMOURA_BENCH "+id+" n="+n+" ms="+t+" fps="+(1000*n/t).toFixed(2)+" slow="+slow+" max="+max+" js="+rate(js)+" cpu="+rate(busy/320000)+" geo="+rate(z/320000)+" paint="+rate(cost/320000)+" tris="+Math.round(faces/n)+" tiles="+maxTiles+" flags="+g.flags);
}
runBench("farol",null);
runBench("andar","atrio",3.6,3.3,1);
runBench("luta","bombas",3.1,3.3,2,false);
runBench("agua","bombas",3.1,3.3,2,true);
runBench("passos","bombas",2.9,3.4,1,true);
runBench("repouso","atrio",4.7,.9,0);
