    // Incluido apenas no pacote de ensaio. O ponto de retorno vive na RAM.
    function sessionStorage() { return preview; }
    var snapshot, solved = false;
    preview.write = function (s) { snapshot = JSON.stringify(s); };
    preview.retry = function () { return snapshot ? JSON.parse(snapshot) : null; };
    preview.start = function () {
        if (preview.room) {
            startSession("ensaio",preview.room);
            save();
        } else if (preview.board) {
            challenge(preview.board);
        } else if (preview.cabo !== undefined) {
            mode = "linha";
            watch = require("linha")(S,sfx,preview.cabo);
        } else if (preview.watch) {
            title.open();
            mode = "vigilia";
            watch = require("vigilia")(S,title,sfx);
        } else throw Error("Cena de ensaio desconhecida");
        lastTime = S.millis();
    };
    preview.input = function (ms) {
        if (pad.back || pad.hitQuit) return false;
        if (solved) {
            if (pad.tap || pad.reset || pad.hitAction) {
                solved = false;
                challenge(preview.board);
            } else S.delay(20);
            return true;
        }
        var result = desk.input(puzzle,pad,ms), id = puzzle.id;
        if (result === -1) return false;
        if (result === 2) {
            solved = true;
            if (id === "pedido") sfx(gd_painel(null,id,puzzle.lastOp,false));
            sfx(gd_premio(null,id,true));
            S.fillRect(0,452,1024,148,INK);
            text("Resolvido!    Toque para repetir",512,526,TEXT,2,4);
            S.present();
        } else if (result === -2) sfx("recusa");
        else if (result === 1) sfx(gd_painel(null,id,puzzle.lastOp,!!puzzle.error));
        return true;
    };
