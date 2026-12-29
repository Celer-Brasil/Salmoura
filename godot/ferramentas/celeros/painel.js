    var STICK = HUD.Direcional;
    var T = require("torre"), rooms = T.rooms, page = 0;
    var slot = sessionStorage(T.checkpoint);
    var path = [], mapFromBag = false, menuView, dodge, arrival = 0, evaded = 0;
    var radar = nav.create(S);
    function updatePath() {
        path = nav.route(require("models").rooms,state.room,state.route);
        if (!path.length) delete state.route;
    }
    function openMap(fromBag) {
        if (!fromBag) menuView = g.current;
        mapFromBag = fromBag; mode = "mapa";
        desk.map(state,objective(),path,true);
    }
    var desk = require("mesa").create({hit:hit,telas:UI});
    var KEYS = {action:HUD.Acao,aim:HUD.Mira,bag:HUD.Itens,quit:HUD.Sair};
    function insideKey(p, control) {
        var b = control.box;
        return p.x >= b[0] && p.y >= b[1] && p.x < b[2] && p.y < b[3];
    }
    function objective() {
        if (state.practice) return session.dica_treino("",!!state.complete);
        return P.objetivo(perfil,progress());
    }
    // O adaptador traduz o estado do jogo. O GDScript escolhe o texto e o desenho.
    var sides=[{},{}], side=0;
    var nextHud=0, preparing=false, shotAt=-1;
    function frameHud(all) {
        // Controles e simulacao seguem a cada quadro. Priorizar alertas e acoes.
        var prev=sides[1-side];
        if (!all && mode==="jogo" && !message && !prev.mensagem && prev.camera===g.current+1 &&
            prev.vida===state.life && prev.alerta===warning && prev.toque===!!pad.action &&
            prev.ativo===!!pad.on && prev.mira===!!(pad.aim && gun) && !pad.hitAction && !pad.dodge) {
            // Dividir o painel em leitura, composicao e desenho. O estado
            // ainda nao composto pode ser substituido por um alerta imediato.
            if (g.now===shotAt || (S.millis()-lastTime>=5 && g.now<nextHud+80)) return;
            if (gun && prev.municao!==state.ammo && radar.ammo(state.ammo,prev.municao)) {
                prev.municao=state.ammo;
                if (preparing) sides[side].municao=state.ammo;
                return;
            }
            if (preparing) {
                preparing=false;
                radar.update(sides[side],g.now,hero,hints,foes,false);
                side=1-side;
                return;
            }
            if (radar.pulse(g.now,hero,hints,foes) || (g.now<nextHud && !pad.aim)) return;
        }
        nextHud=g.now+64;
        var s=sides[side];
        if (all) S.fillScreen(nav.palette.noite);
        s.sala=rooms[state.room]; s.camera=g.current+1;
        s.ensaio=!!preview; s.treino=!!state.practice; s.visita=!!state.visit; s.resgate=!!state.tower.luz;
        s.vida=state.life; s.municao=gun ? state.ammo : -1; s.carga=dodge.charge(state.time);
        s.mensagem=message ? message[0] : "";
        s.sair=s.itens=s.atalho=s.esquiva=s.apontar=s.continuar="";
        s.mover="ARRASTE";
        s.mira=!!(pad.aim && gun && !message);
        s.alvo=s.mira && (pad.locked===undefined ? !!closest() : pad.locked);
        s.acao=message || s.mira ? "" : interact(true) || "";
        s.toque=!!pad.action; s.ativo=!!pad.on; s.correndo=!!pad.run;
        s.vetor=radar.stick(pad.x,pad.y,pad.wx||0,pad.wy||0,!!pad.guided && !message);
        s.desviou=state.time<evaded; s.chegou=state.time<arrival;
        s.rota=path.length ? rooms[path[0]] : "";
        s.destino=path.length>1 ? rooms[state.route] : "";
        s.outra=!!(path.length && pad.exit!==path[0]);
        s.porta=pad.destination || "";
        s.falha=!state.visit && !state.practice ? slot.warning || "" : "";
        s.alerta=warning;
        s.objetivo=message || s.mira || s.porta || s.rota || warning ? "" : objective();
        preparing=!all && !message && !prev.mensagem && prev.camera===s.camera && prev.vida===s.vida &&
            prev.alerta===s.alerta && prev.toque===s.toque && prev.ativo===s.ativo && !s.mira && !prev.mira && !pad.dodge;
        if (preparing) return;
        radar.update(s,g.now,hero,hints,foes,all);
        side=1-side;
    }
