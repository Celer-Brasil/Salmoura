    function hit(x, y, w, h) { var t = pad.tap; return t && t.x >= x && t.x < x + w && t.y >= y && t.y < y + h; }
    var titleAt = 0, saved, confirmNew = false;
    function screenTitle() {
        saved = slot.open(); titleAt = 0; confirmNew = false;
        if (g) { g.close(); g=null; mare=null; }
        title.open();
        titleButtons(); lastTime=S.millis();
    }

    function closeBag() {
        pauseHunt(false);
        clearPreview();
        g.only(null); g.light(5, g.data.lights[5]); g.current = -1;
        // Preserva o lado do corte nas zonas onde duas cameras se sobrepoem.
        frameRoom(menuView); resume();
    }
    function resume() { mode = "jogo"; frameRoom(); frameHud(true); lastTime = S.millis(); }

    // Enquanto a tela escurece, os eventos continuam sendo lidos pelo laco.
    var curtain = {}, passage, welcome, carried;
    function transition(kind,door,lines) {
        passage = door; welcome = lines; carried = pad.on;
        session.iniciar(curtain,kind);
        mode = "transicao";
        lastTime = S.millis();
    }
    function transitionFrame(ms) {
        var event = session.avancar(curtain,ms), kind = curtain.tipo;
        if (!pad.on) carried = false;
        if (event === "trocar") {
            enter(passage.to,passage.spawn[0],passage.spawn[1],passage.spawn[2]);
            save(); frameHud(false);
            lastTime = S.millis();
        }
        g.fade(curtain.brilho);
        if (!g.frame(ms)) throw new Error("Quadro de transicao recusado");
        if (event !== "concluir") return;
        if (kind === "fim" || kind === "morte") {
            if (session.persistencia(sessionMode(),state.life,kind==="fim")==="apagar") slot.finish();
            mode = kind; screenEnd(kind==="fim");
        } else {
            mode = "jogo";
            if (passage && carried) movement.arrive(pad,passage.spawn[2]*RAD);
            if (welcome && welcome.length) say(welcome);
        }
        passage = welcome = null;
        lastTime = S.millis();
    }
    function returnPage() {
        var target = session.anterior(mode,!!mapFromBag);
        if (target === "mapa") { mode = target; desk.map(state,objective(),path); }
        else if (target === "itens") { mode = target; screenBag(); }
        else closeBag();
    }
    function endInput() {
        var retry = slot.retry();
        var target = session.apos_resultado(sessionMode(),mode==="fim",!!retry,!!(pad.hitQuit || pad.back));
        if (target === "retomar") {
            retry.life = Math.max(perfil.vigor_retomada,retry.life);
            begin(retry);
        } else if (preview) return false;
        else { mode = "titulo"; screenTitle(); }
        return true;
    }
