    var warning = "", gatilho = {ate:-1,pronto:0};
    var controls = A.entrada, joystick = {}, sight = {};
    var fingers = [];
    // A cena pode desenhar o manche antes da primeira leitura de entrada.
    pad = {x:0,y:0};
    // Cada dedo pertence ao controle em que desceu, ate levantar.
    function input() {
        var t = S.getTouches(), now = {}, was = pad, i, p, own, k;
        fingers.length=0;
        pad = { x: 0, y: 0, on: false, action: false, aim: false, hitAction: false, hitBag: false, hitQuit: false, tap: null };
        for (i = 0; i < t.length; i++) {
            p = t[i]; own = held[p.id];
            if (!own) {
                pad.tap = p; own = "nada";
                if (mode === "itens" && p.x>=BAG.x && p.x<BAG.x+BAG.w && p.y>=BAG.y && p.y<BAG.y+BAG.h) own="inspect";
                if (mode === "transicao" && curtain.tipo === "porta" && insideKey(p,STICK)) own = "stick";
                if (mode === "jogo") {
                    if (insideKey(p,STICK)) own = "stick";
                    else if (insideKey(p,HUD.Mapa)) pad.map = true;
                    else if (insideKey(p,HUD.Esquiva)) pad.dodge = true;
                    else for (k in KEYS) if (insideKey(p,KEYS[k])) own = k;
                }
                if (own === "bag") pad.hitBag = true;
                if (own === "quit") pad.hitQuit = true;
            }
            now[p.id] = own;
            if (own==="inspect") fingers.push(p);
            if (own === "stick") movement.read(pad, (p.x - STICK.x)/STICK.alcance, (p.y - STICK.y)/STICK.alcance);
            if (own === "action") pad.action = true;
            if (own === "aim") pad.touchAim = true;
        }
        held = now;
        var j = typeof Input !== "undefined" && Input.padState ? Input.padState() : null;
        if (j && j.seq) controls.ler_pad(controls.perfil,joystick,controls.botoes,j.buttons,j.dpad,j.lx/127,j.ly/127);
        else if (joystick.anterior || joystick.ax || joystick.ay) joystick = {};
        pad.dx = joystick.dx || 0; pad.dy = joystick.dy || 0;
        pad.back = !!joystick.voltar; pad.reset = !!joystick.mapa;
        if (joystick.esquiva) pad.dodge = true;
        if (joystick.itens) pad.hitBag = true;
        if (joystick.sair) pad.hitQuit = true;
        if (joystick.acao) pad.action = true;
        if (j && j.seq && !pad.on) movement.read(pad,joystick.lx,joystick.ly,joystick.digital);
        pad.hitAction = pad.action && !was.action;
        pad.aim = controls.apontar(controls.perfil,sight,S.millis(),!!pad.touchAim,pad.action,!!joystick.mira,
            mode === "jogo" && !message && !!gun && !(state.practice && state.clear) && !pad.hitBag && !pad.hitQuit && !pad.map && !pad.reset);
    }
