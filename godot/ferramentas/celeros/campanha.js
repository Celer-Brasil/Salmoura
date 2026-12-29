    // Inventario e marcos sao referencias.
    var P = T.progress, perfil = P.perfil, dados = {};
    function restoreProgress() {
        var f = state.tower;
        dados.feitos = f;
        dados.mochila = state.bag;
        dados.visitados = f.seen;
    }
    function progress() {
        dados.sala = state.room;
        dados.municao = state.ammo;
        dados.vida = state.life;
        return dados;
    }
    function give(id,n) {
        P.coletar(perfil,progress(),id,n);
        state.ammo = dados.municao;
    }
    function drink() {
        if (!P.beber(perfil,progress())) return;
        state.life = dados.vida;
        sfx("cantil"); save(); screenBag();
    }
    function gate(d) {
        var s = progress(), local = d.lock || "";
        var block = P.bloqueio(perfil,s,d.to,local), key = P.chave(perfil,s,d.to,local);
        if (block) { sfx("recusa"); say(block); return; }
        if (!P.abrir(perfil,s,d.to,local)) return;
        // Na escotilha original ha uma confirmacao antes de atravessar.
        var messageKey = P.destrancar(perfil,d.to,key);
        if (messageKey) {
            state.unlocked = true; save(); sfx("coleta");
            say(messageKey); return;
        }
        pass(d);
    }
    var puzzle;
    function challenge(id) {
        mode="torre"; puzzle=T.create(id); desk.draw(puzzle);
    }
    function mechanism(lens) { challenge(lens ? "otica" : "reles"); }
    function puzzleInput() {
        var result=desk.input(puzzle,pad), id=puzzle.id;
        if (result===-1) resume();
        else if (result===-2) {
            resume(); sfx("recusa"); say("Não abriu. "+puzzle.tela.instrucao);
        } else if (result===2) {
            if (id==="pedido") sfx(gd_painel(null,id,puzzle.lastOp,false));
            S.delay(260); resume();
            if (!state.practice) { award(id); return; }
            sfx("mecanismo");
            if (id==="reles") { state.power=true; mechanism(true); }
            else { state.complete=true; say("Treino concluído. O farol voltou a brilhar. Use SAIR para voltar ao menu."); }
        } else if (result===1) sfx(gd_painel(null,id,puzzle.lastOp,!!puzzle.error));
    }
    function award(id) {
        var lines=P.premiar(perfil,progress(),id), i;
        if (!lines.length) return;
        if (!state.tower[id]) { sfx(gd_premio(null,id,false)); say(lines); return; }
        state.ammo=dados.municao;
        if (id==="fim") {
            sfx("mecanismo");
            say(lines, function () {
                transition("fim");
            });
            return;
        }
        if (id==="armario") state.opened=true;
        if (id==="reles") {
            state.power=true;
            for (i=0;i<foes.length;i++) foes[i].wake=true;
        }
        if (id==="luz") {
            bagAt=0;
            mare.ignite();
        }
        if (id==="tanques") {
            var view=g.current;
            g.room("bombas"); g.ambient(g.data.ambient + 0x202329);
            mare.drain();
            frameRoom(view);
        }
        refreshTargets(); save();
        sfx(gd_premio(null,id,true));
        say(lines);
    }
    function explore(id) {
        if (id==="quadro") {
            state.tower.quadro=true; refreshTargets(); save(); mode="quadro"; screenBoard(); return;
        }
        var lines=P.examinar(perfil,progress(),id);
        if (lines.length) {
            if (T.notes[id]) {
                state.tower[id]=true; refreshTargets(); save();
            }
            say(lines); return;
        }
        var block=P.requisito(perfil,progress(),id);
        if (block) { sfx("recusa"); say(block); return; }
        if (id==="bote") {
            pauseHunt(true);
            mode="reboque";
            watch=require("linha")(S,sfx,0,true);
            return;
        }
        if (id==="bau" || id==="luz" || T.drenos[id] || T.turno[id]) { award(id); return; }
        challenge(id);
    }
