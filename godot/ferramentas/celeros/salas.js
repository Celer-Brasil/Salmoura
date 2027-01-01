    // ---- salas
    // Sinalizar apenas as saidas visiveis neste corte, com o tamanho calculado no bake.
    var signs = [], syncProps;
    function frameRoom(restore) {
        if (!g.view(restore === undefined ? g.viewAt(hero.x, hero.y) : restore)) return;
        var view = g.data.views[g.current], r = view.right, yaw = Math.atan2(r[1], r[0]) / RAD;
        radar.reset(g.data,view,path[0],g);
        while (signs.length) signs.pop().remove();
        for (var i = 0; i < view.signs.length; i++) {
            var sign = view.signs[i], p = g.data.doors[sign[0]].at;
            signs.push(g.spawn(g.data.doors[sign[0]].to === path[0] ? "rota" : "saida", { x:p[0], y:p[1], z:g.data.signZ, yaw:yaw, scale:sign[1] }));
        }
    }
    function enter(name, x, y, yaw) {
        tensao={intervalo:0,nivel:0,restante:0,aviso:"",eco:3200};
        countered = freeze = lamps.fase = 0; kept.hitAction = kept.dodge = false;
        warning = ""; gatilho.ate = -1; gatilho.pronto = 0; sight = {}; movement.reset();
        g.clear(); signs = []; leak=null; pressure.tempo=0;
        haunt = {}; ghost = circle = null;
        A.assombrar(cfg,haunt,name,x,y,state.tower,sessionMode());
        if (name==="galpao" && state.took[6]) haunt.ativa=false;
        state.room = name; state.x = x; state.y = y; state.yaw = yaw;
        var wet = name==="bombas" && !state.tower.tanques;
        g.room(wet ? "alagada" : name);
        if (!state.practice) navPrepare(g.data.navigation,g.handle);
        g.data.name=name; state.tower.seen[name] = 1;
        arrival = state.route === name ? state.time + 1600 : 0;
        evaded = 0;
        updatePath();
        hero = g.spawn("dalva", { x: x, y: y, yaw: yaw, clip: "parada", shadow: 0.36 });
        gun = null; arm();
        mare.room(wet,hero,state.tower.luz && !state.practice,name==="lanterna");
        mare.lamps(cfg.energia_sala);
        support.clipe = "";
        foes = []; hints.length = 0; spin = 0;
        var i, f, tide=state.tower.luz && T.surge[name], roster=g.data.foes;
        // Na visita a equipe ja limpou o terreo. A mare de retorno ainda aparece.
        if (state.visit && !T.wings[name]) roster=[];
        if (tide) roster=roster.concat([tide]);
        for (i = 0; i < roster.length; i++) {
            f = roster[i]; var id = name + (f===tide ? g.data.foes.length : i), gone = state.dead[id];
            if (f[3] !== undefined && !state.took[f[3]]) continue;
            var slot = f===tide ? "surge" : i;
            var radius = g.data.perception && g.data.perception[slot];
            var route = !gone && !state.practice && g.data.patrol && g.data.patrol[slot];
            var ray = (f===tide ? g.data.surge_species : g.data.species[i]) === "arraia" || (state.practice && i === 1);
            if (state.practice && i===1) f = [perfil.arraia_treino[0],perfil.arraia_treino[1],180];
            f = { id: id, ray: ray, body: g.spawn(ray ? "arraia" : "crosta", { x: gone ? gone[0] : f[0], y: gone ? gone[1] : f[1], yaw: gone ? gone[2] : f[2], clip: gone ? "cai" : "parada", shadow: gone ? 0 : 0.38 })};
            A.nascer(cfg,f,ray,foes.length,radius || 0);
            if (!gone && !state.practice && g.data.navigation) f.agent = {cost:[]};
            if (route) { f.route = route; f.fase = 0; }
            if (gone) A.ferir(cfg,f,f.life);
            if (gone) f.body.finish();
            foes.push(f);
        }
        syncProps = c3dStateProps(g);
        refreshTargets();
        frameRoom();
    }
    function arm() { if (has("sinalizador") && !gun) gun = g.spawn("sinalizador", { slot: 1 }).attach(hero, "maoD"); }
    function pass(d) {
        sfx("porta");
        transition("porta",d);
    }

    // A faixa da mensagem ocupa a parte recortada do quadro 3D.
    function say(lines, then) {
        pauseHunt(true);
        message = typeof lines === "string" ? [lines] : lines.slice(); after = then || null; drawMessage();
    }
    function drawMessage() {
        g.crop(H - 126);
        radar.read(message[0]);
    }
    function nextMessage() {
        message.shift(); sfx("tecla");
        if (message.length) { drawMessage(); return; }
        message = null; g.crop(H); pauseHunt(false);
        var f = after; after = null; if (f) f();
    }
