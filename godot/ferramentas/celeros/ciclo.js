    // Uma volta do laco. Devolve false para sair do app.
    function step() {
        input();
        var now = S.millis(), ms = clamp(now - lastTime, 1, 100);
        lastTime = now;
        if (mode === "transicao") { transitionFrame(ms); return true; }
        if (mode === "jogo" && !message) movement.update(pad, g.data.views[g.current], ms);
        else movement.reset();
        if (preview && preview.board) return preview.input(ms);
        if (mode === "titulo") {
            title.frame(ms,pad.tap);
            return titleInput();
        } else if (mode === "reboque") {
            if (!watch.tick(ms,pad)) {
                var safe=watch.modelo.s.fase==="salvo";
                watch=null; pauseHunt(false); resume();
                if (safe) award("fim");
            }
        } else if (mode === "linha") {
            if (!watch.tick(ms,pad)) {
                if (preview) return false;
                watch=null; mode="titulo"; screenTitle();
            }
        } else if (mode === "vigilia") {
            if (!watch.tick(ms,pad)) {
                if (preview) return false;
                mode="titulo"; watch=null; titleAt=0; titleButtons();
            }
        } else if (mode === "torre") {
            puzzleInput(ms);
        } else if (mode === "mapa") {
            if (pad.back || pad.hitBag || UI.inside("Mapa","Voltar",pad.tap)) {
                returnPage();
            } else if (pad.reset || UI.inside("Mapa","Pistas",pad.tap)) { mode="pistas"; page=0; desk.notes(state,page); }
            else if (pad.tap || pad.dx || pad.dy || pad.hitAction) {
                var dest=desk.selectRoom(pad);
                if (dest) {
                    state.route = dest===state.route ? "" : dest;
                    updatePath(); sfx("tecla");
                }
                desk.map(state,objective(),path);
            }
            else S.delay(20);
        } else if (mode === "pistas") {
            if (pad.back || pad.hitBag || UI.inside("Pistas","Voltar",pad.tap)) returnPage();
            else if (pad.dx || pad.hitAction || UI.inside("Pistas","Anterior",pad.tap) || UI.inside("Pistas","Proxima",pad.tap)) {
                page+=pad.dx || (UI.inside("Pistas","Anterior",pad.tap) ? -1 : 1); desk.notes(state,page);
            } else S.delay(20);
        } else if (mode === "jogo") {
            if (message) { if (pad.tap || pad.hitAction) nextMessage(); if (mode === "jogo") { mare.update(); frameHud(false); g.frame(ms); } return true; }
            if (pad.hitQuit) { if (preview) return false; if (state.life > 0) save(); mode = "titulo"; screenTitle(); return true; }
            if (!state.practice && (pad.map || pad.reset) && !hero.busy && !dodge.active()) { openMap(false); return true; }
            if (pad.hitBag && !hero.busy && !dodge.active()) { menuView = g.current; mare.suspend(); pauseHunt(true); sfx("tecla"); mode = "itens"; screenBag(); return true; }
            // O mundo para por um instante no acerto. Guardar os toques desse intervalo.
            if (freeze>0) {
                freeze-=ms;
                kept.hitAction=kept.hitAction || pad.hitAction;
                kept.dodge=kept.dodge || pad.dodge;
                frameHud(false); g.frame(0);
                return true;
            }
            pad.hitAction=pad.hitAction || kept.hitAction; pad.dodge=pad.dodge || kept.dodge;
            kept.hitAction=kept.dodge=false;
            tick(ms);
            if (mode === "jogo") { frameHud(false); if (!g.frame(ms)) throw new Error("O painel recusou o quadro 3D"); }
        } else if (mode === "bilhete") {
            if (pad.back || pad.hitBag || pad.hitAction || UI.inside("Leitura","Voltar",pad.tap)) {
                returnPage();
            } else S.delay(20);
        } else if (mode === "itens") {
            bagInput(ms);
        } else if (mode === "quadro") {
            if (pad.tap || pad.hitAction || pad.back) resume(); else S.delay(20);
        } else if (pad.tap || pad.hitAction || pad.hitQuit || pad.back) return endInput();
        else S.delay(20);
        return true;
    }

    var frames = 0, slow = 0, draw = 0, since, logs = 0;
    try {
        if (!S.setNativeCanvas(true) || S.screenWidth() !== 1024 || S.screenHeight() !== 600) throw new Error("Requer painel de 1024 x 600");
        S.fillScreen(INK); text("Carregando...", 512, 300, DIM, 1, 5); S.present();
        // PSRAM contigua: motor + modelos + maior sala. test.js confere o limite.
        var files = require("models").rooms;
        files.alagada = files.bombas;
        S.keepAwake(true);
        if (preview) preview.start();
        else { mode = "titulo"; screenTitle(); }
        since = S.millis();
        while (step()) {
            if (mode !== "jogo") { frames = slow = draw = 0; since = S.millis(); continue; }
            frames++; draw += g.ms; if (S.millis() - lastTime > 25) slow++;
            if (S.millis() - since >= 4000) {
                if (logs++ < 40) { var q = g.stats(); S.print("SALMOURA " + state.room + "/" + g.current + " fps=" + (frames * 1000 / (S.millis() - since)).toFixed(1) + " tela=" + (draw / frames).toFixed(1) + " tris=" + q.tris + " blocos=" + q.tiles + " desc=" + q.dropped + " us=" + Math.round(q.cycles[0] / 320) + "/" + Math.round(q.cycles[1] / 320) + "/" + Math.round(q.cycles[2] / 320) + " js=" + ((S.millis() - since - draw) / frames).toFixed(1) + " lentos=" + slow); }
                frames = slow = draw = 0; since = S.millis();
            }
        }
    } catch (e) {
        if (e === "OS_EXIT" || (e && e.celerExit)) throw e;
        S.print("SALMOURA " + (e.stack || e));
        S.fillScreen(INK); text(String(e.message || e), 40, 100, TEXT); S.present(); S.delay(4000);
    } finally {
        title.close();
        if (g) g.close();
        S.keepAwake(false);
    }
    S.exitApp();
