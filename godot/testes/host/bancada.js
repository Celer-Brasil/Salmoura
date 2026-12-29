        var cases=[["galpao",3.3,1.9],["atrio",8.55,3.3],["corredor",5.05,1.3],["bombas",3.6,3.5],
            ["maquinas",4,0.75],["arquivo",8.55,3.3],["alojamento",3,0.7],["cartas",8.55,3.3],
            ["oficina",0.85,3.3],["radio",4.7,0.9],["vigia",4.7,0.9],["lanterna",4.7,4.15],
            ["corredor",5.05,1.3,"disparos"],["galpao",3.3,1.9,"desvio"]];
        // Cronometrar o percurso, inclusive os tiros na ultima passagem. A troca de sala inclui leitura do microSD.
        var results=[], frame, samples=135;
        S.print("S31FPS inicio");
        for (var k=0;k<cases.length;k++) {
            var c=cases[k], s=fresh(), times=[], render=[], cuts=0;
            s.room=c[0]; s.x=c[1]; s.y=c[2]; s.took.start=1;
            s.ammo=8; s.bag=["sinalizador"]; frame=0;
            var detour=c[3]==="desvio", turns=0, nearest=99;
            samples=detour ? 450 : 135;
            if (detour) s.took[6]=1;
            begin(s);
            while (mode==="transicao") step();
            for (frame=0;frame<18;frame++) step();
            if (detour) foes[0].wake=true;
            var start=S.millis(), end=start;
            slow=0;
            for (frame=0;frame<samples;frame++) {
                var view=g.current;
                // Mesmo percurso com seis disparos na campanha isolada em memoria.
                if (c[3]==="disparos" && frame%23===0) shoot();
                if (!step() || mode!=="jogo") throw new Error("modo "+mode);
                var dt=S.millis()-end;
                end+=dt;
                // O contador nativo termina antes da espera pelo proximo VSYNC.
                // Guardar ciclos brutos. A frequencia vem da placa durante o ensaio.
                render.push(S.nativeCall(g.handle,1,6,0));
                if (detour) {
                    if (foes[0].agent.turn) turns++;
                    var foe=foes[0].body, dx=hero.x-foe.x, dy=hero.y-foe.y;
                    nearest=Math.min(nearest,dx*dx+dy*dy);
                }
                times.push(dt);
                if (dt>26) slow++;
                if (view!==g.current) cuts++;
            }
            times.sort(function(a,b){return a-b;});
            render.sort(function(a,b){return a-b;});
            results.push("S31FPS "+(c[3] || c[0])+" fps="+(1000*samples/(end-start)).toFixed(2)+
                " p95="+times[Math.ceil(.95*samples)-1]+" max="+times[samples-1]+
                " lentos="+slow+" cortes="+cuts+" vida="+state.life+
                " c50="+render[samples>>1]+" c95="+render[Math.ceil(.95*samples)-1]+
                (detour ? " curva="+turns+" cm="+Math.round(100*Math.sqrt(nearest)) : ""));
        }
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
            text(line.split(" c50=")[0]+(line.indexOf(" curva=")>0 ? " "+line.slice(line.indexOf("curva=")) : ""),4,10+41*i,TEXT,1,0);
        }
        S.present();
        for (i=0;i<160;++i) S.delay(100);
