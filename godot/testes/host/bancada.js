        var cases=[["galpao",3.3,1.9],["atrio",8.55,3.3],["corredor",5.05,1.3],["bombas",3.6,3.5],
            ["maquinas",4,0.75],["arquivo",8.55,3.3],["alojamento",3,0.7],["cartas",8.55,3.3],
            ["oficina",0.85,3.3],["radio",4.7,0.9],["vigia",4.7,0.9],["lanterna",4.7,4.15],
            ["doca",0.85,3.3],["fundicao",0.85,3.3],["estufa",0.85,3.3],
            ["aquario",0.85,3.3],["cupula",0.85,3.3],["telegrafo",0.85,3.3],
            ["salina",0.85,3.3],["sonar",0.85,3.3],
            ["sinos",3.42,3.3],["velorio",8.55,3.3],["cripta",5.8,3.3],
            ["corredor",5.05,1.3,"disparos"],["galpao",3.3,1.9,"desvio"],["lanterna",4.7,4.15,"maquete"]];
        if (bellsOnly) {
            cases=[];
            for (var angleCase=0;angleCase<2;angleCase++) {
                var benchX=angleCase ? 6.36 : 3.65;
                cases.push(["sinos",benchX,3.3,"sinos"],["velorio",benchX,3.3,"velorio"],["cripta",benchX,3.3,"cripta"]);
            }
        } else if (ghostOnly) {
            cases=[];
            for (var series=0;series<3;series++)
                cases.push(["cartas",3.45,3.64,"sozinha"],["cartas",3.45,3.64,"semhalo"],
                    ["cartas",3.45,3.64,"saltar"],["cartas",3.45,3.64,"ouvir"]);
            cases.push(["cartas",3.45,3.64,"perfeita"]);
        }
        if (walkOnly) {
            cases=[];
            for (var run=0;run<4;run++) cases.push(["corredor",5.05,1.3,"anda"]);
        }
        if (combatOnly) {
            cases=[];
            for (var pair=0;pair<3;pair++)
                cases.push(["corredor",5.05,1.3,movesOnly ? "corrida" : "disparos"],["corredor",5.05,1.3,"mira"]);
        }
        // Cronometrar o percurso, inclusive os tiros na ultima passagem. A troca de sala inclui leitura do microSD.
        var results=[], frame, samples=135;
        S.print("S31FPS inicio casos="+cases.length);
        for (var k=0;k<cases.length;k++) {
            var c=cases[k], s=fresh(), times=[], render=[], cuts=0;
            var noHalo=c[3]==="semhalo", perfect=bellsOnly ? c[0]!=="velorio" : c[3]==="perfeita";
            var maxTris=0, discarded=0, flashes=0, evades=0;
            s.room=c[0]; s.x=c[1]; s.y=c[2]; s.took.start=1;
            s.ammo=8; s.bag=["sinalizador"]; frame=0;
            var detour=c[3]==="desvio", turns=0, nearest=99;
            var aimTest=c[3]==="mira", firing=false;
            var walking=0, sprint=c[3]==="corrida", runs=0, dodges=0;
            samples=walkOnly ? 162 : detour ? 450 : 135;
            if (walkOnly || sprint) s.visit=true;
            if (detour) s.took[6]=1;
            var model=c[3]==="maquete", loadAt=S.millis();
            begin(s);
            var loadTime=S.millis()-loadAt;
            while (mode==="transicao") step();
            if (model) {
                state.tower.luz=true; bagAt=0; mare.suspend(); pauseHunt(true);
                mode="itens"; screenBag();
                if (!sea) throw new Error("Maquete ausente");
            }
            for (frame=0;frame<18;frame++) step();
            // Mesma câmera e pose de Dalva. Medir durante a subida e a preparação do bote.
            if (ghostOnly) {
                samples=bellsOnly ? (c[0]==="sinos" ? 510 : perfect ? 660 : 180) : perfect ? 370 : 50;
                if (perfect || c[3]!=="sozinha" && !bellsOnly) {
                    haunt.oy=2;
                    haunt.vez=c[3]==="ouvir" ? 1 : 0;
                    haunt.etapa=1; haunt.tempo=1250;
                    for (frame=0;frame<18;frame++) step();
                }
            }
            if (detour) foes[0].wake=true;
            var start=S.millis(), end=start;
            slow=0; firing=true;
            for (frame=0;frame<samples;frame++) {
                var view=g.current;
                // Mesmo percurso com seis disparos na campanha isolada em memoria.
                if (c[3]==="disparos" && frame%23===0) shoot();
                if (!step() || mode!==(model ? "itens" : "jogo")) throw new Error("modo "+mode);
                if (ghostOnly && !perfect && !bellsOnly && ((c[3]==="sozinha") !== !ghost || (ghost && ghost.clip!==(noHalo?"saltar":c[3]))))
                    throw new Error("Amostra fora do gesto "+c[3]);
                var dt=S.millis()-end;
                end+=dt;
                // O contador nativo termina antes da espera pelo proximo VSYNC.
                // Guardar ciclos brutos. A frequencia vem da placa durante o ensaio.
                render.push(S.nativeCall(g.handle,1,6,0));
                if (ghostOnly) {
                    maxTris=Math.max(maxTris,S.nativeCall(g.handle,1,0,0));
                    discarded+=S.nativeCall(g.handle,1,2,0);
                    if (haunt.etapa===2 && haunt.lampejo) ++flashes;
                    if (hero.clip==="esquiva") ++evades;
                }
                if (detour) {
                    if (foes[0].agent.turn) turns++;
                    var foe=foes[0].body, dx=hero.x-foe.x, dy=hero.y-foe.y;
                    nearest=Math.min(nearest,dx*dx+dy*dy);
                }
                if (walkOnly && hero.clip==="anda") walking++;
                if (sprint) {
                    if (hero.clip==="corre") runs++;
                    if (hero.clip==="esquiva") dodges++;
                }
                times.push(dt);
                if (dt>26) slow++;
                if (view!==g.current) cuts++;
            }
            if (perfect && !(haunt.precisa && state.tower["outra_"+c[0]] && state.ammo===10 &&
                state.life===100 && !ghost && flashes>0 && evades>0))
                throw new Error("Esquiva ou recompensa ausente");
            var stats=g.stats(), worst=0;
            for (var f=1;f<samples;f++) if (times[f]>times[worst]) worst=f;
            var peakCycles=render[worst];
            times.sort(function(a,b){return a-b;});
            render.sort(function(a,b){return a-b;});
            results.push("S31FPS "+(c[3] || c[0])+" fps="+(1000*samples/(end-start)).toFixed(2)+
                " p95="+times[Math.ceil(.95*samples)-1]+" max="+times[samples-1]+
                " lentos="+slow+" cortes="+cuts+" vida="+state.life+
                " c50="+render[samples>>1]+" c95="+render[Math.ceil(.95*samples)-1]+
                " n="+samples+" ms="+(end-start)+" entrada="+loadTime+" desc="+(ghostOnly ? discarded : stats.dropped)+
                (ghostOnly ? " tris="+maxTris+" luz="+flashes+" esquiva="+evades+" mun="+state.ammo : "")+
                (ghostOnly ? " pico="+worst+" cPico="+peakCycles : " paint="+stats.cycles[2]+" refl="+stats.reflected)+
                (sprint ? " corre="+runs+" esquiva="+dodges : "")+
                (walkOnly ? " passos="+walking : "")+
                (combatOnly ? " tiros="+(8-state.ammo) : "")+
                (detour ? " curva="+turns+" cm="+Math.round(100*Math.sqrt(nearest)) : ""));
        }
        // Cronometrar ate a primeira apresentacao. Depois exercitar o direcional e reiniciar.
        var boards=bellsOnly ? ["dobre","velas","lacres"] : ghostOnly || walkOnly || combatOnly ? [] : require("mesa").ids, openings=[];
        for (var b=0;b<boards.length;b++) {
            var id=boards[b], before=S.millis();
            challenge(id);
            openings.push(id+"="+(S.millis()-before));
            desk.input(puzzle,{dx:1,dy:0},22);
            desk.input(puzzle,{dx:0,dy:0,reset:true},22);
        }
        for (var j=0;j<openings.length;j+=8) { S.print("S31MESAS "+openings.slice(j,j+8).join(" ")); S.delay(100); }
        // O log circular tambem recebe as mensagens de Wi-Fi durante a leitura.
        // Espacar a saida apos a ultima amostra para nao saturar a ponte.
        for (var n=0;n<results.length;n++) {
            S.print(results[n]);
            S.delay(250);
        }
        S.print("S31FPS fim");
        // A ponte Wi-Fi pode descartar linhas. Exibir o resultado sem gravar no SD.
        g.close(); g=null;
        S.fillScreen(INK);
        for (var i=0;i<results.length;++i) {
            var line=results[i].slice(7).replace(" cortes=0","").replace(" lentos="," L=").replace(" vida="," V=");
            text(line.split(" c50=")[0]+(line.indexOf(" curva=")>0 ? " "+line.slice(line.indexOf("curva=")) : ""),4,6+Math.floor(570/results.length)*i,TEXT,1,0);
        }
        S.present();
        for (i=0;i<160;++i) S.delay(100);
