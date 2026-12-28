// Salmoura - terror de sobrevivencia com cameras fixas. ES5.
// Jogo original de teste da biblioteca Celer 3D (c3d.js).
(function (S) {
    "use strict";
    var C3D = require("c3d"), RAD = C3D.RAD;
    var movement = require("movimento").create();
    var INK = 0x0863, PANEL = 0x10c5, LINE = 0x3a4a, TEXT = 0xe71b, DIM = 0x8c92, SALT = 0xb71b, AMBER = 0xfd8a, RED = 0xd1c5;
    var X = 160, Y = 36, W = 704, H = 528;
    var g, mare, orbit, hero, gun, foes, props, flash, state, mode, pad, held = {}, padWas = 0, shown = {}, message = null, after = null;
    var title = require("abertura")(S);
    var ITEMS = {
        farol: ["Ilhéu Raso", "Lembrança da noite em que o farol voltou a girar.", "farol"],
        sinalizador: ["Sinalizador", "Pistola de sinais. Queima sal como papel.", "sinalizador"],
        cartuchos: ["Cartuchos", "Munição do sinalizador.", "cartuchos"],
        cantil: ["Cantil de água doce", "Lava o sal da pele. Toque em USAR para se recuperar.", "cantil"],
        resgate: ["Chave de socorro", "Para o baú ao lado dos beliches no alojamento.", "chave"],
        cobre: ["Chave de cobre", "Porta oeste do arquivo. Leva à sala de cartas.", "cobre"],
        ferro: ["Chave de ferro", "Abre a porta das bombas, no fundo da oficina.", "ferro"],
        vidro: ["Chave verde", "Abre a porta da vigia, junto ao rádio.", "vidro"],
        torre: ["Chave branca", "Destranca a lanterna no alto da torre.", "torre"],
        volante: ["Volante", "Roda de válvula para os tanques da casa de bombas.", "volante"],
        chave: ["Chave de latão", "Plaqueta gasta: CASA DE MÁQUINAS.", "chave"],
        fusivel: ["Fusível de vidro", "Trinta ampères. Serve no painel do gerador.", "fusivel"],
        bilhete: ["Bilhete do Anselmo", "\"Troquei o segredo do armário do galpão. São os dois números da maré mais alta e o dia da semana dela. Domingo é 1.\"", "bilhete"]
    };
    // Coisas para pegar: sala, ponto, item, quantidade.
    var LOOT = [
        ["galpao", "bancada", "sinalizador", 1], ["galpao", "caixas", "cantil", 1], ["galpao", "prateleira", "cartuchos", 5],
        ["corredor", "comoda", "cartuchos", 5], ["alojamento", "mesa", "bilhete", 1], ["alojamento", "bau", "cantil", 1],
        ["alojamento", "cama", "chave", 1], ["maquinas", "caixa", "cartuchos", 6],
        ["atrio","reserva","cartuchos",8], ["cartas","reserva","cantil",1], ["oficina","reserva","cartuchos",6],
        ["bombas","reserva","cantil",1], ["radio","reserva","cartuchos",8]
    ];

    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function sfx(m) { if (typeof S.sfx === "function") S.sfx(m); }
    var SOUND = {
        shot: [[2400, 20], [900, 30], [420, 60], [180, 90], [90, 120]], empty: [[1500, 15], [700, 20]], hit: [[220, 40], [140, 70], [95, 90]],
        moan: [[110, 160], [98, 180], [87, 260], [73, 300]], hurt: [[520, 60], [330, 90], [240, 120]], door: [[130, 60], [0, 60], [98, 140], [0, 90], [73, 220]],
        take: [[587, 60], [784, 60], [1175, 110]], ui: [[660, 25]], no: [[196, 90], [147, 140]], power: [[55, 200], [65, 200], [82, 200], [110, 300], [165, 400]],
        step: [[75, 18]], drink: [[392, 80], [494, 80], [587, 140]]
    };
    function text(s, x, y, color, size, datum) {
        S.setTextDatum(datum === undefined ? 0 : datum); S.setTextSize(size || 1); S.setTextColor(color); S.drawString(s, x, y, 2);
    }
    function wrap(s, max) {
        var out = [], line = "", words = s.split(" "), i;
        for (i = 0; i < words.length; i++) {
            if (line && (line + " " + words[i]).length > max) { out.push(line); line = words[i]; } else line += (line ? " " : "") + words[i];
        }
        if (line) out.push(line);
        return out;
    }

    // ---- estado
    function fresh() {
        return { room: "galpao", x: 3.3, y: 1.9, yaw: 20, life: 100, ammo: 0, bag: [], took: {}, dead: {}, opened: false, unlocked: false, power: false, time: 0 };
    }
    function save() {
        if (state.practice || state.visit) return;
        state.x = hero.x; state.y = hero.y; state.yaw = hero.yaw;
        if (Storage.set("jogo", JSON.stringify(state)) === false) say("Não foi possível salvar. Verifique o espaço livre.");
    }
    function load() { try { return JSON.parse(Storage.get("jogo", "")); } catch (e) { return null; } }
    function has(id) { return state.bag.indexOf(id) >= 0; }
    function give(id, n) {
        if (id === "cartuchos") state.ammo += n; else state.bag.push(id);
        if (id === "sinalizador") state.ammo += 8;
    }
    function drop(id) { var i = state.bag.indexOf(id); if (i >= 0) state.bag.splice(i, 1); }

    // ---- moldura e controles
    var STICK = { x: 80, y: 452 }, SEA = 0x3515, RIM = 0x226b, TEAL = 0x1229;
    var T = require("torre"), rooms = T.rooms, lockId = "", page = 0;
    var nav = require("navega"), path = [], mapFromBag = false, menuView, dodge, arrival = 0, evaded = 0;
    var radar = nav.create({text:text, stroke:stroke, ink:INK, panel:PANEL, teal:TEAL, salt:SALT,
        sea:SEA, gold:AMBER, dim:DIM, red:RED, rim:RIM});
    function updatePath() {
        path = nav.route(require("models").rooms,state.room,state.route);
        if (!path.length) delete state.route;
    }
    function openMap(fromBag) {
        if (!fromBag) menuView = g.current;
        mapFromBag = fromBag; mode = "mapa";
        desk.map(state,objective(),path,true);
    }
    var desk = require("mesa").create({text:text, stroke:stroke, hit:hit, sheet:sheet, button:button, wrap:wrap,
        ink:INK, salt:SALT, sea:SEA, dim:DIM, gold:AMBER, rim:RIM, panel:PANEL, teal:TEAL, note:ITEMS.bilhete[1]});
    var KEYS = { action: { x: 944, y: 500, r: 65, name: "AÇÃO" }, aim: { x: 944, y: 350, r: 57, name: "MIRA" },
        bag: { x: 944, y: 72, r: 55, name: "ITENS" }, quit: { x: 80, y: 72, r: 55, name: "SAIR" } };
    function stroke(x, y, a, b, w, c) { S.drawWideLine(x, y, a, b, w, c); }
    function icon(id, x, y, c, bg) {
        var i;
        if (id === "aim") {
            S.fillSmoothCircle(x, y, 18, c); S.fillSmoothCircle(x, y, 15, bg); S.fillSmoothCircle(x, y, 4, c);
            for (i = -1; i <= 1; i += 2) { stroke(x + i*12, y, x + i*23, y, 3, c); stroke(x, y + i*12, x, y + i*23, 3, c); }
        } else if (id === "bag") {
            S.fillSmoothRoundRect(x-11, y-22, 22, 16, 5, c); S.fillRoundRect(x-7, y-18, 14, 9, 3, bg);
            S.fillSmoothRoundRect(x-23, y-13, 46, 32, 5, c); S.fillRect(x-23, y-1, 46, 4, bg);
            S.fillRoundRect(x-5, y-5, 10, 11, 2, bg); S.fillRect(x-2, y-3, 4, 7, c);
        } else if (id === "quit") {
            S.fillSmoothRoundRect(x-6, y-20, 25, 40, 4, c); S.fillRect(x-7, y-16, 21, 32, bg);
            stroke(x+7, y, x-21, y, 4, c); stroke(x-21, y, x-11, y-10, 4, c); stroke(x-21, y, x-11, y+10, 4, c);
        } else if (id === "shot") {
            S.fillRoundRect(x-22,y-14,46,14,3,c); S.fillRect(x-15,y-3,11,7,c);
            stroke(x-14,y+2,x-19,y+17,11,c); S.fillRect(x-7,y+5,13,3,c); S.fillRect(x+3,y,3,6,c);
            S.fillRect(x+15,y-14,4,14,bg);
        } else {
            for (i = 0; i < 4; i++) stroke(x-10+i*8, y+1, x-10+i*8, y-[15,22,19,11][i], 6, c);
            S.fillSmoothRoundRect(x-13,y,30,21,9,c); stroke(x-10,y+13,x-22,y-1,8,c); S.fillRect(x-8,y+18,19,6,c);
        }
    }
    function key(id, on, label) {
        var k = KEYS[id], x = k.x, y = k.y, r = k.r, hot = id === "action" && label !== "AÇÃO" && label !== "SEM ALVO";
        var color = on ? INK : hot ? AMBER : SALT, bg = on ? AMBER : hot ? 0x41e5 : TEAL;
        if (label === "SEM ALVO") { on = false; bg = PANEL; }
        if (id === "bag" || id === "quit") {
            S.fillSmoothRoundRect(x-59,y-48,118,96,18,RIM); S.fillSmoothRoundRect(x-57,y-46,114,92,16,bg);
        } else {
            S.drawCircle(x,y,r,on || hot ? AMBER : SEA);
            S.drawCircle(x,y,r-1,on || hot ? AMBER : SEA);
            S.drawCircle(x,y,r-2,on || hot ? AMBER : SEA);
            S.fillSmoothCircle(x,y,r-7,bg);
        }
        if (label === "SEM ALVO") {
            icon("aim",x,y,DIM,PANEL);
            stroke(x-25,y+25,x+25,y-25,10,PANEL);
            stroke(x-25,y+25,x+25,y-25,4,DIM);
            return;
        }
        icon(id === "action" && pad.aim && gun ? "shot" : id, x, y - 13, color, bg);
        text(label || k.name, x, y + 25, color, 1, 5);
    }
    function objective() {
        if (state.practice) {
            if (state.complete) return "Treino concluído   /   Sair para voltar";
            if (state.clear) return "Ação para testar os mecanismos";
            return "Treino   /   Mire e dispare";
        }
        if (!gun) return "Procure a arma na bancada";
        if (state.power) return T.goal(state);
        if (!state.opened) return has("bilhete") ? "Abra o armário no galpão" : "Investigue o alojamento";
        if (!state.unlocked && !has("chave")) return "Procure a chave no alojamento";
        return "Restaure a energia nas máquinas";
    }
    function frameHud(all) {
        var i, c, x, y;
        if (all) {
            shown = {};
            S.fillScreen(INK);
            S.fillRect(X-2,Y-2,W+4,H+4,RIM);
            S.fillRect(X,Y,W,H,INK);
            key("quit", false); key("bag", false);
            S.fillRect(X,12,7,13,AMBER); S.fillRect(X+12,7,6,18,AMBER); S.fillRect(X+23,16,6,9,AMBER);
            text(state.visit ? "VISITA SEM SAVE" : state.tower.luz ? "RESGATE" : "ILHÉU RASO", X+42, 18, SALT, 1, 4);
        }
        if (shown.view !== g.current || shown.room !== state.room) {
            shown.view = g.current; shown.room = state.room;
            S.fillRect(460,0,404,33,INK);
            text(rooms[state.room] + "    /    CÂM. 0" + (g.current + 1), 860, 18, TEXT, 1, 6);
        }
        if (shown.life !== state.life) {
            shown.life = state.life; c = state.life > 60 ? SEA : state.life > 25 ? AMBER : RED;
            S.fillRect(12,129,134,58,INK);
            S.fillCircle(34,145,8,c); S.fillCircle(48,145,8,c); S.fillTriangle(26,148,56,148,41,163,c);
            text("" + state.life,99,149,TEXT,1,5);
            for (i = 0; i < 10; i++) S.fillRoundRect(21+i*12,172,9,9,2,state.life > 10*i ? c : RIM);
        }
        radar.update(g.now,hero,props,foes,all,state.practice);
        var ammo = gun ? state.ammo : -1;
        if (shown.ammo !== ammo) {
            shown.ammo = ammo; S.fillRect(874,129,142,58,INK);
            for (i = 0; i < 3; i++) {
                x = 885 + i*13; c = ammo > i ? AMBER : RIM;
                S.fillRoundRect(x,138,10,25,4,c); S.fillRect(x,165,10,5,c);
            }
            text(ammo < 0 ? "-" : "" + ammo,978,154,ammo ? TEXT : RED,2,5);
        }
        var charge = dodge.charge(state.time);
        if (shown.charge !== charge) {
            shown.charge = charge;
            var ready = charge === 12;
            c = ready ? SALT : DIM;
            S.fillSmoothRoundRect(881,192,126,84,16,ready ? SEA : RIM);
            S.fillSmoothRoundRect(883,194,122,80,14,ready ? TEAL : PANEL);
            for (i=-1; i<2; i++) {
                x = 940 + i*12;
                stroke(x-4,203,x+5,212,3,c); stroke(x+5,212,x-4,221,3,c);
            }
            text("ESQUIVA",944,242,c,1,5);
            S.fillRoundRect(895,262,98,5,2,RIM);
            if (charge) S.fillRoundRect(895,262,Math.round(98*charge/12),5,2,SEA);
        }
        var gait = !pad.on ? "ARRASTE" : pad.aim && gun ? "MIRA" : pad.run ? "CORRER" : "ANDAR";
        if (shown.gait !== gait) {
            shown.gait = gait;
            S.fillRect(8,534,144,36,INK);
            text(gait,80,552,pad.on ? AMBER : DIM,1,5);
        }
        var kx = Math.round(pad.x*6)*6, ky = Math.round(pad.y*6)*6, k = kx + 100*ky + (pad.on ? 1 : 0);
        // Indica o rumo efetivo no novo plano sem deslocar o ponto do dedo.
        var guideX = 0, guideY = 0;
        if (pad.guided && !message) {
            var r = g.data.views[g.current].right;
            guideX = Math.round(10*(pad.wx*r[0]+pad.wy*r[1]));
            guideY = Math.round(10*(pad.wx*r[1]-pad.wy*r[0]));
            k += (guideX + 24*guideY)*10000;
        }
        if (shown.stick !== k) {
            shown.stick = k; x = STICK.x; y = STICK.y;
            S.fillSmoothCircle(x,y,69,pad.on ? SEA : RIM); S.fillSmoothCircle(x,y,66,PANEL);
            for (i = -1; i <= 1; i += 2) {
                S.fillTriangle(x-9,y+46*i,x+9,y+46*i,x,y+58*i,SALT);
                S.fillTriangle(x+46*i,y-9,x+46*i,y+9,x+58*i,y,SALT);
            }
            S.fillSmoothCircle(x+kx,y+ky,29,pad.on ? AMBER : SEA);
            S.fillSmoothCircle(x+kx,y+ky,24,pad.on ? 0xc362 : 0x1aaf);
            S.fillCircle(x+kx,y+ky,6,pad.on ? TEXT : SALT);
            if (guideX || guideY) {
                var gx = x+guideX*5, gy = y+guideY*5;
                S.fillTriangle(gx+guideX,gy+guideY,gx-guideY,gy+guideX,gx+guideY,gy-guideX,AMBER);
            }
        }
        // O recuo interrompe o disparo, mas nao deve piscar SEM ALVO a cada golpe.
        if (pad.aim && gun && hero.busy==="dor" && pad.locked===undefined) pad.locked=!!closest();
        var label = message ? "LER" : pad.aim && gun ? (pad.locked ? "ATIRAR" : "SEM ALVO") : interact(true) || "AÇÃO";
        var pressed = label!=="SEM ALVO" && pad.action;
        if (shown.action !== pressed || shown.label !== label) { shown.action = pressed; shown.label = label; key("action", pressed, label); }
        if (shown.aim !== pad.aim) { shown.aim = pad.aim; key("aim", pad.aim); }
        var guide = path.length ? "Rota   /   " + rooms[path[0]] + (path.length>1 ? "   >   " + rooms[state.route] : "") : "";
        if (pad.destination && path.length && pad.exit !== path[0]) pad.destination += "    |    Rota > " + rooms[path[0]];
        var notice = state.time < evaded ? "Esquiva no tempo certo!" :
            state.time < arrival ? "Você chegou   /   " + rooms[state.room] : "";
        var hint = message ? "Toque para continuar" : warning || notice || (pad.aim && gun ? (!ammo ? "Sem cartuchos" : pad.locked ? "Na mira   /   Mova-se para desviar" : "Sem alvo   /   Mude de posição") : pad.destination || guide || objective());
        var hintColor = warning ? AMBER : notice || (path.length && !pad.aim && !message) ? SALT : TEXT;
        if (shown.hint !== hint || shown.hintColor !== hintColor) {
            shown.hintColor = hintColor;
            shown.hint = hint; S.fillRect(X,568,W,32,INK);
            S.fillTriangle(X,576,X+12,583,X,590,warning ? RED : AMBER);
            text(hint, X+26,583,hintColor,1,4);
        }
    }
    var warning = "", latched = false, aimAt = 0, fireUntil = 0, navX = 0, navY = 0;
    var fingers = [];
    pad = {};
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
                if (mode === "jogo" && p.x < X && p.y >= 376) own = "stick";
                if (mode === "jogo" && p.x < X && p.y >= 192 && p.y <= 368) pad.map = true;
                if (mode === "jogo" && p.x >= 874 && p.y >= 188 && p.y <= 279) pad.dodge = true;
                if (mode === "jogo") for (k in KEYS) if (Math.abs(p.x - KEYS[k].x) < 74 && Math.abs(p.y - KEYS[k].y) < KEYS[k].r + 10) own = k;
                if (own === "aim") { aimAt = S.millis(); latched = !latched; }
                if (own === "bag") pad.hitBag = true;
                if (own === "quit") pad.hitQuit = true;
            }
            now[p.id] = own;
            if (own==="inspect") fingers.push(p);
            if (own === "stick") movement.read(pad, (p.x - STICK.x)/59, (p.y - STICK.y)/59);
            if (own === "action") pad.action = true;
            if (own === "aim") pad.aim = pad.touchAim = true;
        }
        held = now;
        if (pad.action && pad.touchAim) latched = false;
        if (was.touchAim && !pad.touchAim && S.millis() - aimAt > 240) latched = false;
        if (mode !== "jogo" || message || !gun || pad.hitBag || pad.hitQuit) latched = false;
        if (latched) pad.aim = true;
        pad.dx = pad.dy = 0;
        if (typeof Input !== "undefined" && Input.padState) {
            var j = Input.padState(), down = j.buttons & ~padWas;
            if (j.seq) {
                padWas = j.buttons;
                var jx = j.lx / 127, jy = j.ly / 127;
                if (j.dpad) { jx = (j.dpad & 2 ? 1 : 0) - (j.dpad & 8 ? 1 : 0); jy = (j.dpad & 4 ? 1 : 0) - (j.dpad & 1 ? 1 : 0); }
                var ax = Math.abs(jx) > .48 ? (jx > 0 ? 1 : -1) : 0, ay = Math.abs(jy) > .48 ? (jy > 0 ? 1 : -1) : 0;
                if (ax !== navX) pad.dx = ax;
                if (ay !== navY) pad.dy = ay;
                navX = ax; navY = ay;
                pad.back = down & 2; pad.reset = down & 4;
                if (down & 16) pad.dodge = true;
                movement.read(pad, jx, jy, j.dpad ? (j.buttons & 2 ? 1 : .68) : 0);
                if (j.buttons & 1) pad.action = true;
                if (j.buttons & (32 | 128)) pad.aim = true;
                if (down & (8 | 512)) pad.hitBag = true;
                if (down & 256) pad.hitQuit = true;
            }
        }
        pad.hitAction = pad.action && !was.action;
    }

    // ---- salas
    // Sinalizar apenas as saidas visiveis neste corte, com o tamanho calculado no bake.
    var signs = [];
    function frameRoom(restore) {
        if (!g.view(restore === undefined ? g.viewAt(hero.x, hero.y) : restore)) return;
        var view = g.data.views[g.current], r = view.right, yaw = Math.atan2(r[1], r[0]) / RAD;
        radar.reset(g.data,view,path[0]);
        while (signs.length) signs.pop().remove();
        for (var i = 0; i < view.signs.length; i++) {
            var sign = view.signs[i], p = g.data.doors[sign[0]].at;
            signs.push(g.spawn(g.data.doors[sign[0]].to === path[0] ? "rota" : "saida", { x:p[0], y:p[1], z:g.data.signZ, yaw:yaw, scale:sign[1] }));
        }
    }
    function enter(name, x, y, yaw) {
        warning = ""; fireUntil = 0; latched = false; movement.reset();
        g.clear(); signs = [];
        state.room = name; state.x = x; state.y = y; state.yaw = yaw;
        var wet = name==="bombas" && !state.tower.tanques;
        g.room(wet ? "alagada" : name);
        g.data.name=name; state.tower.seen[name] = 1;
        arrival = state.route === name ? state.time + 1600 : 0;
        evaded = 0;
        updatePath();
        // Luz difusa do ceu sobre as faces que ficam de costas para as lampadas.
        g.ambient(g.data.ambient + 0x202329);
        hero = g.spawn("dalva", { x: x, y: y, yaw: yaw, clip: "parada", shadow: 0.36 });
        gun = null; arm();
        mare.room(wet,hero);
        foes = []; props = []; flash = null;
        var i, f, p, tide=state.tower.luz && T.surge[name], roster=g.data.foes;
        // Na visita a equipe ja limpou o terreo. A mare de retorno ainda aparece.
        if (state.visit && !T.wings[name]) roster=[];
        if (tide) roster=roster.concat([tide]);
        for (i = 0; i < roster.length; i++) {
            f = roster[i]; var id = name + i, gone = state.dead[id];
            if (f[3] !== undefined && !state.took[f[3]]) continue;
            var ray = (f===tide && i===0) || id === "oficina0" || id === "bombas1" || id === "vigia0" || id === "alojamento0" || id === "maquinas0" || (state.practice && i === 1);
            if (state.practice && ray) f = [6.9, .51, 180];
            f = { id: id, ray: ray, body: g.spawn(ray ? "arraia" : "crosta", { x: gone ? gone[0] : f[0], y: gone ? gone[1] : f[1], yaw: gone ? gone[2] : f[2], clip: gone ? "cai" : "parada", shadow: gone ? 0 : 0.38 }), life: gone ? 0 : ray ? 2 : 3, does: gone ? "morta" : "espera", hit: false, wake: false, wait: 400 + i * 300 };
            if (gone) f.body.finish();
            foes.push(f);
        }
        for (i = 0; i < LOOT.length; i++) if (!state.practice && LOOT[i][0] === name && !state.took[i]) {
            p = g.data.spots[LOOT[i][1]];
            props.push({ loot: i, x: p[0], y: p[1], star: g.spawn("brilho", { x: p[0], y: p[1], z: p[2] + 0.12 }) });
        }
        if (name === "maquinas") props.lever = g.spawn("alavanca", { x: g.data.spots.console[0], y: 7.46, z: 1.08 }).tilt(state.tower.otica ? 40 : -35);
        if (state.tower.otica && !state.practice) {
            if (name==="galpao" && state.tower.portao) mark("bote",[4.2,2.44,1.15]);
            var mission=T.rescue[name];
            if (mission && state.tower[mission[2]] && !state.tower[mission[0]]) {
                var where=mission[1];
                mark(mission[0],typeof where==="string" ? g.data.spots[where] : where);
            }
            if (state.tower.luz) g.light(4,{at:[hero.x,hero.y,2.5],color:0xFF8850,power:4});
            if (T.wings[name]) {
                for (var key in g.data.spots) if (key !== "reserva") {
                    var role = key === "cofre" && name === "atrio" ? "socorro" : key;
                    if (!state.tower[role]) mark(role,g.data.spots[key]);
                }
            }
        }
        frameRoom();
    }
    function mark(role,p) {
        props.push({role:role,x:p[0],y:p[1],star:g.spawn("brilho",{x:p[0],y:p[1],z:p[2]+.12}).scale(1.65)});
    }
    function unmark(role) {
        for(var i=0;i<props.length;i++) if(props[i].role===role) {
            props[i].star.remove(); props.splice(i,1); return;
        }
    }
    function arm() { if (has("sinalizador") && !gun) gun = g.spawn("sinalizador", { slot: 1 }).attach(hero, "maoD"); }
    function fadeTo(from, to, ms) {
        var t = S.millis(), k = 0, last = t;
        while (k < 1) {
            var now = S.millis(); k = Math.min(1, (now - t) / ms);
            g.fade(from + (to - from) * k); g.frame(now - last); last = now;
            S.getTouches();
        }
    }
    function pass(d) {
        sfx(SOUND.door); fadeTo(1, 0, 260);
        enter(d.to, d.spawn[0], d.spawn[1], d.spawn[2]);
        movement.arrive(pad, d.spawn[2]*RAD); save();
        S.delay(260); fadeTo(0, 1, 320); lastTime = S.millis();
    }

    // ---- mensagens: o texto ocupa as 116 linhas de baixo da imagem
    function say(lines, then) {
        message = typeof lines === "string" ? [lines] : lines.slice(); after = then || null; drawMessage();
    }
    function drawMessage() {
        var y = Y + H - 126;
        g.crop(H - 126);
        S.fillRect(X, y, W, 126, PANEL); S.fillRect(X, y, W, 3, SEA);
        var l = wrap(message[0], 43);
        for (var i = 0; i < l.length && i < 4; i++) text(l[i], X + 22, y + 7 + i * 29, TEXT);
    }
    function nextMessage() {
        message.shift(); sfx(SOUND.ui);
        if (message.length) { drawMessage(); return; }
        message = null; g.crop(H);
        var f = after; after = null; if (f) f();
    }

    // ---- interacao
    function near(x, y, r) {
        var dx = x - hero.x, dy = y - hero.y, d = Math.sqrt(dx * dx + dy * dy);
        return d < r && (d < 0.75 || Math.abs(C3D.delta(hero.yaw, C3D.heading(hero.x, hero.y, x, y))) < 105);
    }
    // As portas consomem uma chave so na primeira travessia. A volta e livre.
    function gate(d,check) {
        var f=state.tower, key=T.keys[d.to], block="";
        if (d.to==="atrio" && !f.otica) block="O portão da escada está preso. Ligue o gerador e alinhe os espelhos no console.";
        else if (d.to==="radio" && !f.tanques) block="A escada está inundada. Drene a passagem na casa de bombas.";
        else if (key && !f.seen[d.to] && !has(key)) block=T.hints[d.to];
        if (check) return block ? "TRAVA" : key && !f.seen[d.to] ? "CHAVE" : d.to==="atrio" && state.room==="maquinas" ? "SUBIR" : "ABRIR";
        if (block) { sfx(SOUND.no); say(block); return; }
        if (key && !f.seen[d.to]) drop(key);
        pass(d);
    }
    function startLock(id) {
        lockId=id; mode="segredo"; dialAt=0; dial=[0,0,0]; screenDial();
    }
    function award(id) {
        var spec=T.games[id] || T.locks[id];
        state.tower[id]=1;
        if (spec[4]) give(spec[4]);
        if (id==="socorro") { give("cartuchos",8); give("cantil"); }
        if (id==="portao") mark("bote",[4.2,2.44,1.15]);
        if (id==="tanques") {
            drop("volante"); mare.drain();
            // A troca de fundo preserva os atores e a camera no meio do corte.
            var view=g.current;
            g.room("bombas"); g.ambient(g.data.ambient + 0x202329);
            frameRoom(view);
        }
        unmark(id); save(); sfx(SOUND.take); say(spec[3]);
    }
    function explore(id,check) {
        var f=state.tower;
        if (check) return T.notes[id] ? "LER" : T.locks[id] ? "COFRE" : id==="luz" ? "LUZ" : id==="bote" ? "PARTIR" : "USAR";
        if (id==="bau") {
            if (!has("resgate")) return;
            drop("resgate"); f.bau=1; unmark(id); save(); sfx(SOUND.take);
            say("O baú se abre. Dois coletes e uma corda de reboque. Há dois sobreviventes lá fora. Abra o portão do cais no galpão."); return;
        }
        if (id==="bote") {
            sfx(SOUND.power);
            say(["Você lança a corda. Anselmo ergue uma menina do convés coberto de sal. Os dois sobem no bote.",
                 "Na volta, o feixe corta a névoa. Desta vez, as três sombras no casco se movem juntas."], function () {
                fadeTo(1,0,900); if (!state.visit) Storage.remove("jogo"); mode="fim"; screenEnd(true);
            });
            return;
        }
        if (T.notes[id]) {
            f[id]=1; unmark(id); save(); say(T.notes[id].slice(1)); return;
        }
        if (id==="luz") {
            if (!f.aneis) say("O eixo parou. Reorganize os anéis no painel junto à entrada.");
            else lightBeacon();
            return;
        }
        if (id==="tanques" && !has("volante")) { say("Falta o volante vermelho. Procure no painel de tubos da oficina."); return; }
        if (id==="lacre" && !f.estrelas) { say("O cadeado está coberto. Trace a constelação no painel da vigia."); return; }
        if (T.locks[id]) { startLock(id); return; }
        mode="torre"; puzzle=T.create(id); desk.draw(puzzle);
    }
    function interact(check) {
        var i, d, s = g.data.spots;
        if (state.practice && state.clear && !state.complete) {
            if (check) return state.power ? "LENTE" : "RELÉS";
            mechanism(state.power); return;
        }
        for (i = 0; i < props.length; i++) if (near(props[i].x, props[i].y, 0.95)) {
            if (props[i].role) return explore(props[i].role,check);
            if (check) return "PEGAR";
            take(props[i]); return;
        }
        for (i = 0; i < g.data.doors.length; i++) {
            d = g.data.doors[i];
            var x = d.at[0], y = d.at[1], dx = x - hero.x, dy = y - hero.y;
            if (dx*dx + dy*dy > 1.9*1.9 || !g.clearLine(hero.x, hero.y, x, y)) continue;
            var stairs = (state.room === "maquinas" && d.to === "atrio") || (state.room === "atrio" && d.to === "maquinas");
            if (check && !state.practice) {
                pad.exit = d.to;
                pad.destination = (stairs ? "Escada" : "Porta") + "   /   " + rooms[d.to];
            }
            // Junto ao batente basta a proximidade, mesmo de costas ao chegar.
            if (dx*dx + dy*dy > 1 && !near(x, y, 1.2)) continue;
            if (!state.practice && (T.wings[state.room] || d.to==="atrio")) {
                return gate(d,check);
            }
            if (check) return state.practice ? "SAIR" : d.lock && !state.unlocked ? "CHAVE" : "ABRIR";
            if (state.practice) { mode = "titulo"; screenTitle(); return; }
            if (d.lock && !state.unlocked) {
                if (!has(d.lock)) { sfx(SOUND.no); say("Escotilha trancada. A fechadura de latão ainda gira, mas falta a chave."); return; }
                state.unlocked = true; drop(d.lock); sfx(SOUND.take);
                say("A chave de latão gira com um estalo. A escotilha está aberta."); return;
            }
            pass(d); return;
        }
        if (state.room === "corredor" && near(s.quadro[0], s.quadro[1] + 0.2, 1.0)) { if (check) return "LER"; mode = "quadro"; screenBoard(); return; }
        if (state.room === "galpao" && near(s.armario[0], s.armario[1] + 0.2, 1.05)) {
            if (check) return "ABRIR";
            if (state.opened) say("O armário está vazio. Só restou cheiro de graxa."); else startLock("");
            return;
        }
        if (state.room === "alojamento" && near(s.radio[0], s.radio[1] + 0.2, 0.9)) { if (check) return "RÁDIO"; say(["Só chiado. Por baixo dele, algo respira no ritmo das ondas.", "Sem a luz do farol, nenhum barco vai se aproximar."]); return; }
        if (state.room === "maquinas") {
            if (near(s.painel[0] - 0.3, s.painel[1], 1.0)) { if (check) return "RELÉS"; panel(); return; }
            if (near(s.console[0], s.console[1] + 0.3, 1.05)) { if (check) return "LENTE"; lever(); return; }
        }
        for (i = 0; i < foes.length; i++) if (foes[i].does === "morta" && near(foes[i].body.x, foes[i].body.y, 0.8)) { if (check) return "OLHAR"; say("O sal já está secando. Não vai se levantar... por enquanto."); return; }
    }
    function take(p) {
        var l = LOOT[p.loot], id = l[2];
        hero.play("pega", { restart: true, fade: 90 }); hero.busy = "pega";
        state.took[p.loot] = 1; give(id, l[3]); arm(); sfx(SOUND.take);
        p.star.remove(); props.splice(props.indexOf(p), 1);
        var n = id === "cartuchos" ? l[3] + " cartuchos" : ITEMS[id][0];
        say(id === "bilhete" ? [n + ".", ITEMS[id][1]] : id === "sinalizador" ? [n + ", com 8 cartuchos.", "Toque em MIRA para travar ou segure para mirar. Use ATIRAR para disparar."] : n + ".");
    }
    function panel() {
        if (state.power) { say("O gerador ronca. Os ponteiros tremem no verde."); return; }
        if (!has("fusivel")) { sfx(SOUND.no); say("Painel do gerador. Um dos soquetes está vazio: falta um fusível de vidro."); return; }
        mechanism(false);
    }
    function powerOn() {
        drop("fusivel"); state.power = true; sfx(SOUND.power); save();
        for (var i = 0; i < foes.length; i++) foes[i].wake = true;
        say(["O fusível encaixa. O gerador tosse, engasga e pega.", "Alinhe os espelhos no console do farol. O barulho acordou alguma coisa."]);
    }
    function lever() {
        if (!state.power) { sfx(SOUND.no); say("A alavanca do farol não responde. O gerador está parado."); return; }
        if (state.tower.otica) { say("Os espelhos estão alinhados. A escada de caracol leva ao átrio."); return; }
        mechanism(true);
    }
    function lightBeacon() {
        if (state.room==="maquinas") {
            state.tower.otica=1; props.lever.tilt(40); save(); sfx(SOUND.power);
            say("O feixe sobe, mas a lente não gira. A escada de caracol está livre. Veja o mapa em ITENS."); return;
        }
        bagAt=0; state.tower.luz=1; unmark("luz"); sfx(SOUND.power);
        g.light(4,{at:[4.7,4.15,2.4],color:0xFFD794,power:6});
        give("cartuchos",16); save();
        say(["A luz varre o recife. Duas pessoas acenam num barco encalhado! Corpos de sal se arrastam para dentro da estação.",
             "Você guarda os 16 cartuchos de emergência da torre. Volte à sala de rádio e envie um SOS."]);
    }

    // ---- telas de papel (sem 3D)
    function sheet(title) {
        S.fillScreen(INK);
        S.fillRect(0, 0, 1024, 84, PANEL); S.fillRect(0, 83, 1024, 2, RIM);
        for (var i = 0; i < 3; i++) {
            var d = 16*i;
            S.fillRect(48+d,31+d/4,7,26-d/2,SEA);
            S.fillRect(969-d,31+d/4,7,26-d/2,SEA);
        }
        text(title, 512, 44, SALT, 2, 5);
    }
    function button(x, y, w, label, hot) {
        var bg = hot ? AMBER : TEAL, c = hot ? INK : SALT;
        S.fillSmoothRoundRect(x,y,w,54,12,hot ? 0xff38 : RIM);
        S.fillSmoothRoundRect(x+2,y+2,w-4,50,10,bg);
        var a = x+30, b = y+27, shift = 0;
        if (label === "CONTINUAR") {
            S.fillTriangle(a-5,b-11,a-5,b+11,a+10,b,c); shift = 10;
        } else if (label === "NOVO JOGO") {
            stroke(a-9,b,a+9,b,4,c); stroke(a,b-9,a,b+9,4,c); shift = 10;
        } else if (label === "TREINO") {
            icon("aim",a+8,b,c,bg); shift = 16;
        } else if (label === "VOLTAR") {
            stroke(a-7,b,a+2,b-9,3,c); stroke(a-7,b,a+2,b+9,3,c); shift = 11;
        }
        text(label,x+w/2+shift,b,c,1,5);
    }
    function hit(x, y, w, h) { var t = pad.tap; return t && t.x >= x && t.x < x + w && t.y >= y && t.y < y + h; }
    var Panel = require("painel"), puzzle, dialAt = 0;
    function mechanism(lens) {
        mode = "mecanismo"; puzzle = Panel.create(lens);
        drawPuzzle();
    }
    function cell(i) {
        var p = Panel.mirrors[i];
        return puzzle.lens ? [250 + p[0] * 112, 190 + p[1] * 100] : [172 + i * 136, 285];
    }
    function drawPuzzle() {
        var m = puzzle, i, x, y, a, b, on, edge;
        sheet(m.lens ? "ÓTICA DO FAROL" : "RELÉS DO GERADOR");
        text(m.lens ? "Gire os espelhos para levar a luz até a lente." : "Acenda as seis lâmpadas. Cada chave inverte", 512, 108, TEXT, 1, 5);
        if (m.lens) {
            var beam = Panel.beam(m.bits), ray = beam.line;
            S.fillSmoothCircle(250,390,22,0x6286); S.fillSmoothCircle(250,390,14,AMBER);
            S.fillSmoothCircle(810,290,28,SEA); S.fillSmoothCircle(810,290,24,INK);
            S.fillSmoothCircle(810,290,18,beam.lit ? AMBER : TEAL);
            text("LENTE", 810, 342, SALT, 1, 5);
        } else text("sua lâmpada e as vizinhas imediatas.", 512, 141, TEXT, 1, 5);
        for (i = 0; i < m.count; i++) {
            a = cell(i); x = a[0]; y = a[1]; on = m.bits & (1 << i); edge = i === m.cursor ? AMBER : LINE;
            if (m.lens) {
                S.fillSmoothCircle(x,y,42,edge); S.fillSmoothCircle(x,y,39,TEAL);
                stroke(x-23, y + (on ? -23 : 23), x+23, y + (on ? 23 : -23), 6, SALT);
                text("" + (i + 1), x - 55, y - 29, i === m.cursor ? AMBER : SALT, 1, 5);
            } else {
                S.fillRoundRect(x - 54, y - 82, 108, 164, 8, PANEL); S.drawRoundRect(x - 54, y - 82, 108, 164, 8, edge);
                S.fillSmoothCircle(x, y - 39, 24, on ? 0x8343 : LINE);
                S.fillSmoothCircle(x, y - 39, 19, on ? AMBER : INK);
                if (on) S.fillSmoothCircle(x-5, y-45, 6, 0xffba);
                S.fillRect(x - 14, y + 1, 28, 51, INK); S.fillRect(x - 21, y + (on ? 0 : 36), 42, 18, on ? SALT : DIM);
                text("" + (i + 1), x, y + 68, TEXT, 1, 5);
            }
        }
        if (m.lens) {
            for (i = 1; i < ray.length; i++) {
                a = ray[i-1]; b = ray[i];
                x = 250 + 112*a[0]; y = 190 + 100*a[1];
                var endX = clamp(250 + 112*b[0], 193, 810), endY = clamp(190 + 100*b[1], 143, 444);
                stroke(x,y,endX,endY,7,AMBER); stroke(x,y,endX,endY,2,0xffdb);
            }
        }
        text("Direcional   A muda   X reinicia   B volta", 512, 468, DIM, 1, 5);
        button(292, 508, 202, "VOLTAR"); button(530, 508, 202, "REINICIAR"); S.present();
    }
    function puzzleInput() {
        var m = puzzle, i, a, at = -1, d = pad.dx || pad.dy;
        if (pad.back || hit(292, 508, 202, 54)) { resume(); return; }
        if (d) m.cursor = (m.cursor + d + m.count) % m.count;
        if (pad.reset || hit(530, 508, 202, 54)) m.reset();
        else if (pad.hitAction) at = m.cursor;
        else for (i = 0; i < m.count; i++) {
            a = cell(i);
            if (hit(a[0] - 52, a[1] - (m.lens ? 48 : 86), 104, m.lens ? 96 : 172)) at = i;
        }
        if (at >= 0 && m.turn(at)) {
            drawPuzzle(); S.delay(270); resume();
            if (state.practice) {
                sfx(SOUND.power);
                if (!m.lens) { state.power = true; mechanism(true); }
                else { state.complete = true; say("Treino concluído. O farol voltou a brilhar. Use SAIR para voltar ao menu."); }
            } else if (m.lens) lightBeacon(); else powerOn();
        } else if (at >= 0 || d || pad.reset || pad.tap) { sfx(SOUND.ui); drawPuzzle(); }
        else S.delay(20);
    }

    var titleAt = 0, saved, confirmNew = false;
    function screenTitle() {
        saved = load(); titleAt = 0; confirmNew = false;
        if (g) { g.close(); g=null; mare=null; }
        title.open();
        titleButtons(); lastTime=S.millis();
    }
    function titleButtons() {
        S.fillScreen(1);
        S.fillSmoothRoundRect(26,24,127,52,12,INK);
        stroke(42,50,54,40,3,SALT); stroke(42,50,54,60,3,SALT); text("SAIR",101,50,SALT,1,5);
        text("ILHÉU RASO  /  INVERNO DE 1963",47,116,INK,1,4);
        text("ILHÉU RASO  /  INVERNO DE 1963",45,114,SALT,1,4);
        text("SALMOURA",43,179,INK,3,4); text("SALMOURA",40,174,0xff98,3,4);
        S.fillRect(46,228,65,5,AMBER);
        text("ESTAÇÃO DE MARÉS",126,233,INK,1,4);
        text("ESTAÇÃO DE MARÉS",124,231,TEXT,1,4);
        if (confirmNew) {
            S.fillRoundRect(38,395,536,143,15,INK);
            text("Substituir a partida salva?",60,428,TEXT,1,4);
            button(52,464,240,"VOLTAR",!titleAt); button(316,464,244,"RECOMEÇAR",!!titleAt);
        } else {
            button(46,412,244,saved ? "CONTINUAR" : "NOVO JOGO",!titleAt);
            if (saved) button(46,484,244,"NOVO JOGO",!!titleAt);
            button(303,412,232,"VISITAR TORRE",false);
            button(303,484,232,"TREINO",false);
            var legend = saved ? "SAVE   /   "+rooms[saved.room]+"   /   Vigor "+saved.life : "Uma história de Dalva Reis";
            text(legend,49,567,INK,1,4); text(legend,47,565,TEXT,1,4);
        }
        title.menu();
    }
    function titleInput() {
        if (pad.hitQuit || hit(26,24,127,52)) return false;
        if (saved && (pad.dx || pad.dy)) { titleAt = 1 - titleAt; titleButtons(); }
        if (confirmNew) {
            if (pad.back || hit(52,464,240,54) || (pad.hitAction && !titleAt)) { confirmNew = false; titleAt = 0; titleButtons(); }
            else if (hit(316,464,244,54) || (pad.hitAction && titleAt)) begin(fresh());
        } else if (hit(303,412,232,54) || pad.hitBag) {
            var visit=fresh();
            visit.visit=true; visit.power=visit.unlocked=visit.opened=true;
            visit.tower={seen:{maquinas:1},otica:1}; visit.took={start:1,0:1,1:1,2:1,3:1,4:1,5:1,6:1,7:1};
            visit.room="atrio"; visit.x=4.7; visit.y=.9; visit.yaw=90;
            visit.bag=["sinalizador","cantil","bilhete"]; visit.ammo=32;
            begin(visit);
            say("Visita sem salvar. Toque no minimapa e marque uma sala. Siga as setas turquesa. SAIR volta ao título.");
        } else if (hit(303,484,232,54) || pad.reset) {
            var demo = fresh();
            demo.practice = true; demo.took.start = 1; demo.bag = ["sinalizador", "cantil"];
            demo.ammo = 24; demo.room = "corredor"; demo.x = 3.1; demo.y = 1.25; demo.yaw = 0;
            begin(demo);
            say("Treino sem salvar. Use MIRA e ATIRAR. Quando a criatura atacar, toque em ESQUIVA. Mova o direcional para escolher o lado.");
        } else if (hit(46,412,244,54) || (pad.hitAction && !titleAt)) begin(saved || fresh());
        else if (saved && (hit(46,484,244,54) || (pad.hitAction && titleAt))) { confirmNew = true; titleAt = 0; titleButtons(); }
        return true;
    }
    function screenBoard() {
        sheet("QUADRO DE MARÉS");
        var d = [["SEGUNDA", "2,1 m"], ["TERÇA", "2,4 m"], ["QUARTA", "2,9 m"], ["QUINTA", "3,2 m"], ["SEXTA", "2,7 m"]];
        for (var i = 0; i < 5; i++) { text(d[i][0], 340, 130 + i * 62, TEXT, 2, 4); text(d[i][1], 684, 130 + i * 62, AMBER, 2, 5); S.drawLine(320, 162 + i * 62, 724, 162 + i * 62, LINE); }
        text("Preamar da semana. Medido por Anselmo.", 512, 462, DIM, 1, 5); button(432, 510, 160, "VOLTAR", true); S.present();
    }
    var dial = [0, 0, 0];
    function screenDial() {
        var spec=T.locks[lockId];
        sheet(spec ? spec[0] : "ARMÁRIO COM SEGREDO");
        if (lockId==="canal") {
            for (var q=0;q<3;q++) for(var j=0;j<5;j++) {
                var u=337+q*130+j*22;
                if (j<[3,5,2][q]) S.fillCircle(u,109,5,AMBER);
                else S.fillRoundRect(u-8,106,16,6,2,SALT);
            }
        } else if(spec) text("CADEADO   /   3 DÍGITOS",512,111,SEA,1,5);
        for (var i = 0; i < 3; i++) {
            var x = 332 + i * 130;
            button(x, 140, 100, "+"); button(x, 330, 100, "-"); S.fillGradient(x, 210, 100, 104, RIM, PANEL, 8); if (i === dialAt) S.fillRect(x, 314, 100, 4, SEA); text("" + dial[i], x + 50, 262, AMBER, 4, 5);
        }
        text(spec ? spec[2] : "Direcional ajusta   A abre   B volta", 512, 424, DIM, 1, 5); button(342, 470, 160, "VOLTAR"); button(522, 470, 160, "ABRIR", true); S.present();
    }
    function screenEnd(won) {
        S.fillScreen(won ? 0x18e5 : 0x1000);
        if (won) { S.fillTriangle(512, 120, 1023, 10, 1023, 230, 0xce93); S.fillTriangle(512, 120, 0, 10, 0, 230, 0xce93); S.fillCircle(512, 120, 22, 0xffff); }
        text(won ? "A LUZ VOLTOU" : "O SAL VENCEU", 512, 300, won ? 0xffd5 : RED, 3, 5);
        var t = Math.round(state.time / 1000);
        text(won ? "Dois resgatados. Tempo total   " + Math.floor(t / 60) + " min " + t % 60 + " s" : state.practice || state.visit ? "A partida salva está intacta." : "Você volta ao último ponto salvo.", 512, 370, TEXT, 1, 5);
        button(412, 440, 200, "CONTINUAR", true); S.present();
    }
    // Inventario: a peca escolhida gira em 3D num alvo menor.
    var bagAt = 0, bagItem = null, sea = null, BAG = { x: 560, y: 120, w: 384, h: 288 }, spin = 0;
    function bagList() {
        var l=[];
        for(var i=0;i<state.bag.length;i++) if(l.indexOf(state.bag[i])<0) l.push(state.bag[i]);
        if (state.ammo>0) l.push("cartuchos");
        if (state.tower.luz) l.unshift("farol");
        return l;
    }
    function amount(item) {
        var n=0;
        for(var i=0;i<state.bag.length;i++) if(state.bag[i]===item) n++;
        return n>1 ? " x"+n : "";
    }
    // A pista tem o proprio espaco, sem o rodape nem os gestos da miniatura.
    function letter(large) {
        var x = large ? 56 : 532, w = large ? 912 : 432, y = 110;
        var lines = wrap(ITEMS.bilhete[1], 25);
        var i, left = x + (large ? 54 : 34), step = large ? 54 : 38;
        S.fillRoundRect(x+5,y+5,w,382,9,0x4983);
        S.fillRoundRect(x,y,w,382,9,0xff13);
        S.fillRect(left-13,y+12,2,358,0xcaa7);
        for (i=0;i<lines.length;i++) {
            var top = y + 26 + i*step;
            S.fillRect(left-8,top+step-6,w-(left-x)-12,1,0xb551);
            text(lines[i],left,top,INK,large ? 2 : 1);
        }
        text("Anselmo",x+w-26,y+350,0x7265,1,6);
        if (large) { button(388,520,248,"VOLTAR",true); S.present(); }
        else button(80,520,200,"LER",true);
    }
    function bagStep(n) { return n <= 7 ? 56 : Math.floor(402/n); }
    function clearPreview() {
        if (sea) { sea.remove(); sea = null; g.light(3,g.data.lights[3]); }
        if (bagItem) { bagItem.remove(); bagItem = null; }
    }
    function disturb(x,y) {
        var point = g.plane(x,y,0);
        if (point) sea.ripple(point.x,point.y,.12);
    }
    function screenBag() {
        var l = bagList(), i;
        bagAt = clamp(bagAt, 0, Math.max(0, l.length - 1));
        var row = bagStep(l.length);
        sheet("PERTENCES");
        mare.aim(hero,false);
        for (i = 0; i < l.length; i++) {
            S.fillRoundRect(80, 110 + i * row, 420, row-8, 6, i === bagAt ? 0x2a49 : PANEL);
            var yy = 106 + i*row + Math.floor(row/2), color = i === bagAt ? AMBER : SEA;
            if (l[i] === "sinalizador") icon("shot", 113, yy, color, PANEL);
            else if (l[i] === "cantil") {
                S.fillTriangle(104,yy,122,yy,113,yy-15,color); S.fillCircle(113,yy+3,9,color);
            } else if (l[i] === "chave" || l[i]==="cobre" || l[i]==="ferro" || l[i]==="vidro" || l[i]==="torre" || l[i]==="resgate") {
                S.drawCircle(105,yy,7,color); stroke(113,yy,129,yy,4,color); S.fillRect(123,yy,5,7,color);
            } else if (l[i]==="volante") {
                S.drawCircle(113,yy,13,color); S.drawCircle(113,yy,14,color);
                stroke(101,yy,125,yy,3,color); stroke(113,yy-12,113,yy+12,3,color);
                S.fillCircle(113,yy,4,color);
            } else if (l[i] === "cartuchos") {
                for (var n = 0; n < 3; n++) S.fillRoundRect(101+n*9,yy-10,6,21,3,color);
            } else {
                S.drawRoundRect(103,yy-13,20,26,3,color);
                for (var k = -1; k <= 1; k++) S.fillRect(107,yy+6*k,12,2,color);
            }
            text(ITEMS[l[i]][0] + (l[i] === "cartuchos" ? "  x" + state.ammo : amount(l[i])), 151, yy, i === bagAt ? AMBER : TEXT, 1, 4);
        }
        if (!l.length) text("Bolsos vazios.", 104, 134, DIM, 1, 4);
        clearPreview();
        if (l[bagAt] === "bilhete") letter(false);
        else if (l.length) {
            var t = wrap(ITEMS[l[bagAt]][1], 25);
            for (i = 0; i < t.length; i++) text(t[i], 560, 420 + i * 28, TEXT);
            bagItem = g.spawn(ITEMS[l[bagAt]][2], { slot: 20, x: 0, y: 0, z: 0 });
            if (l[bagAt] === "farol") {
                bagItem.reflectionMesh("espelho").play("facho",{mode:"repeat",fade:0});
                sea = g.spawn("mar",{slot:22,scale:4}).shader("water",
                    {color:0x071b35,accent:0x188992,height:.055,frequency:1.3,foam:.65}).reflection(.8);
                g.light(3,{type:"directional",direction:[.5,1,-1],color:0xffe2c2,power:1.35});
            }
            if (l[bagAt] === "sinalizador") bagItem.move(-.12,0).tilt(-65).lift(.07);
            S.drawRoundRect(550,110,404,308,8,RIM);
            if (sea) g.sky(0x101d42,0xffad74); else g.sky(0x0a1720, 0x224553);
            orbit = require("orbit")({w:BAG.w,h:BAG.h,camera:g.camera}, sea ? {
                yaw:-90, pitch:10, distance:8.4, minDistance:5, maxDistance:18, minPitch:3,
                target:[0,0,1.1], focal:1.25, autoRotate:14, onHold:disturb
            } : {
                yaw:-90, pitch:14, distance:.79, minDistance:.64, maxDistance:1.4,
                target:[0,0,-.01], focal:1.25, autoRotate:26
            });
            text("Arraste para girar",866,536,SALT,1,5);
            text(sea ? "Segure no mar" : "Pinça para zoom",866,565,DIM,1,5);
            g.light(5, { at: [-1.2, -1.6, 1.8], color: 0xfff2dc, power: 6 }); g.only(sea ? [bagItem,sea] : bagItem);
            if (l[bagAt] === "cantil") {
                if (state.life < 100) button(80, 520, 200, "USAR", true);
                else text("Vigor cheio", 180, 547, SALT, 1, 5);
            }
        }
        if (!state.practice) button(520, 524, 200, "MAPA");
        button(300, 520, 200, "VOLTAR", l[bagAt] !== "cantil" && l[bagAt] !== "bilhete"); S.present();
    }
    function closeBag() {
        clearPreview();
        g.only(null); g.light(5, g.data.lights[5]); g.current = -1;
        // Preserva o lado do corte nas zonas onde duas cameras se sobrepoem.
        frameRoom(menuView); resume();
    }
    function resume() { mode = "jogo"; frameRoom(); frameHud(true); lastTime = S.millis(); }

    // ---- jogo
    var RADIUS = 0.27, lastTime = 0, stepAt = 0;
    function walk(dt) {
        if (hero.busy) { if (hero.done()) hero.busy = null; else return; }
        if (pad.dodge && !dodge.active()) {
            var threat = pad.on ? null : closest();
            var dir = pad.on ? Math.atan2(pad.wy,pad.wx) : threat ?
                Math.atan2(hero.y-threat.y,hero.x-threat.x) : hero.yaw*RAD + Math.PI;
            if (dodge.start(state.time,dir)) {
                hero.move(hero.x,hero.y,dir/RAD);
                hero.play("esquiva",{restart:true,fade:45});
                fireUntil=0; sfx(SOUND.step); mare.step(hero);
            }
        }
        if (dodge.move(dt*1000,advance)) return;
        var aiming = pad.aim && gun, yaw = hero.yaw, speed = 0, clip = "parada";
        if (pad.on) {
            // Translacao imediata. Apenas o corpo interpola o giro pelo menor arco.
            var direction = Math.atan2(pad.wy, pad.wx) / RAD;
            yaw += clamp(C3D.delta(yaw, direction), -1080*dt, 1080*dt);
            speed = aiming ? 1.18 : pad.run ? 2.75 : .46 + 1.36*pad.radius;
            if (state.life <= 25) speed *= .72;
            clip = !aiming && pad.run ? "corre" : "anda";
        }
        advance(pad.on ? pad.wx*speed*dt : 0, pad.on ? pad.wy*speed*dt : 0);
        if (aiming) {
            var target = closest();
            pad.locked = !!target;
            if (target) yaw = C3D.heading(hero.x, hero.y, target.x, target.y);
            hero.move(hero.x, hero.y, yaw);
            if (hero.clip !== "atira" || hero.done()) {
                clip = "mira";
                if (pad.on) {
                    var rel = C3D.delta(yaw, direction);
                    clip = Math.abs(rel) < 45 ? "avanca" : Math.abs(rel) > 135 ? "cobertura" : rel > 0 ? "ladoE" : "ladoD";
                }
                hero.play(clip, { fade: 100 });
            }
            if (!target) fireUntil = 0;
            else if (pad.hitAction) fireUntil = g.now + 145;
            if (target && fireUntil > g.now && (hero.clip !== "atira" || hero.elapsed() > 420)) { shoot(); fireUntil = 0; }
            return;
        }
        fireUntil = 0;
        hero.move(hero.x, hero.y, yaw);
        hero.play(clip);
        if (speed && g.now - stepAt > (clip === "corre" ? 330 : 500)) { stepAt = g.now; sfx(SOUND.step); mare.step(hero); }
        if (pad.hitAction) interact(false);
    }
    function advance(moveX, moveY) {
        var p = g.slide(hero.x + moveX, hero.y + moveY, RADIUS);
        for (var i = 0; i < foes.length; i++) if (foes[i].does !== "morta") {
            var dx = p.x - foes[i].body.x, dy = p.y - foes[i].body.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < 0.5 && d > 0.01) p = g.slide(foes[i].body.x + dx * 0.5 / d, foes[i].body.y + dy * 0.5 / d, RADIUS);
        }
        hero.move(p.x, p.y);
    }
    // Sem depender de para onde Dalva olhava ao terminar o ultimo passo.
    function closest() {
        var best = null, range = Infinity;
        for (var i = 0; i < foes.length; i++) {
            if (foes[i].does === "morta") continue;
            var b = foes[i].body, dx = b.x - hero.x, dy = b.y - hero.y, d = dx*dx + dy*dy;
            if (d < range && g.clearLine(hero.x, hero.y, b.x, b.y)) { best = b; range = d; }
        }
        return best;
    }
    function shoot() {
        if (state.ammo < 1) { sfx(SOUND.empty); return; }
        state.ammo--; sfx(SOUND.shot); hero.play("atira", { restart: true, fade: 0 });
        var c = Math.cos(hero.yaw * RAD), s = Math.sin(hero.yaw * RAD), i, best = null;
        if (flash) flash.remove();
        flash = g.spawn("clarao", { slot: 21, x: hero.x + c * 0.78, y: hero.y + s * 0.78, z: 1.32, yaw: hero.yaw }); flash.until = g.now + 90;
        g.light(5, { at: [hero.x + c * 0.8, hero.y + s * 0.8, 1.5], color: 0xffb860, power: 7 });
        for (i = 0; i < foes.length; i++) {
            var f = foes[i], dx = f.body.x - hero.x, dy = f.body.y - hero.y, along = dx * c + dy * s, off = Math.abs(dx * s - dy * c);
            f.wake = f.wake || f.does !== "morta";
            if (f.does === "morta" || along < 0 || off > 0.34 + along * 0.045 || !g.clearLine(hero.x, hero.y, f.body.x, f.body.y)) continue;
            if (!best || along < best.d) best = { f: f, d: along };
        }
        if (best) wound(best.f, best.d < 1.6 ? 2 : 1);
    }
    function wound(f, n) {
        f.life -= n; f.body.tint(0xa05018); f.glow = g.now + 140; sfx(SOUND.hit);
        if (f.life > 0) { f.does = "dor"; f.body.play("dor", { restart: true, fade: 60 }); return; }
        f.does = "morta"; f.body.play("cai", { restart: true, fade: 80 }); f.body.shadow(0);
        state.dead[f.id] = [f.body.x, f.body.y, f.body.yaw];
        if (state.practice && state.dead.corredor0 && state.dead.corredor1) {
            state.clear = true; latched = false; fireUntil = 0;
        }
    }
    function hunt(f, dt) {
        var b = f.body, dx = hero.x - b.x, dy = hero.y - b.y, d = Math.sqrt(dx * dx + dy * dy), way = C3D.heading(b.x, b.y, hero.x, hero.y), k;
        if (f.glow && g.now > f.glow) { f.glow = 0; b.tint(0); }
        if (f.does === "morta") return;
        if (f.does === "dor") { if (b.done()) f.does = "anda"; return; }
        if (f.does === "ataca") {
            var elapsed = b.elapsed();
            if (elapsed < 550 && !warning) warning = f.ray ? "Bote da Arraia! Esquive" : "Golpe do Crosta! Esquive";
            if (f.ray && elapsed >= 550 && elapsed < 870 && d > .56) {
                var step = Math.min(d - .56, 4.8 * dt), angle = b.yaw * RAD;
                var q = g.slide(b.x + step*Math.cos(angle), b.y + step*Math.sin(angle), .28);
                b.move(q.x, q.y, b.yaw);
            }
            if (!f.hit && elapsed > 560 && (!f.ray || elapsed < 940)) {
                if (d < (f.ray ? .86 : 1.25) && Math.abs(C3D.delta(b.yaw, way)) < 60 && g.clearLine(b.x, b.y, hero.x, hero.y)) {
                    struck(way); f.hit = true;
                }
                if (!f.ray) f.hit = true;
            }
            if (b.done()) { f.does = "anda"; f.wait = f.ray ? 900 : 350; }
            return;
        }
        if (f.does === "espera") {
            b.play("parada");
            if (f.wake || (d < 4.2 && g.clearLine(b.x, b.y, hero.x, hero.y))) { f.wait -= dt * 1000; if (f.wait < 0) { f.does = "anda"; f.wait = 0; sfx(SOUND.moan); } }
            return;
        }
        f.wait = Math.max(0, f.wait - dt * 1000);
        if (d < (f.ray ? 2.1 : .98) && f.wait === 0 && Math.abs(C3D.delta(b.yaw, way)) < 35 && g.clearLine(b.x, b.y, hero.x, hero.y)) { f.does = "ataca"; f.hit = false; b.play("ataca", { restart: true, fade: 120 }); return; }
        // Sem linha livre, contorna pelo lado que abre primeiro.
        if (!g.clearLine(b.x, b.y, hero.x, hero.y)) for (k = 30; k <= 150; k += 30) {
            var a = (way + k * (f.side || 1)) * RAD, e = (way - k * (f.side || 1)) * RAD;
            if (g.clearLine(b.x, b.y, b.x + Math.cos(a) * 1.1, b.y + Math.sin(a) * 1.1)) { way += k * (f.side || 1); f.side = f.side || 1; break; }
            if (g.clearLine(b.x, b.y, b.x + Math.cos(e) * 1.1, b.y + Math.sin(e) * 1.1)) { way -= k * (f.side || 1); f.side = -(f.side || 1); break; }
        } else f.side = 0;
        var yaw = b.yaw + clamp(C3D.delta(b.yaw, way), -110 * dt, 110 * dt), v = d > 0.8 ? (f.ray ? 1.12 : .62) * dt : 0;
        var p = g.slide(b.x + Math.cos(yaw * RAD) * v, b.y + Math.sin(yaw * RAD) * v, 0.28);
        for (var i = 0; i < foes.length; i++) if (foes[i] !== f && foes[i].does !== "morta") {
            var ex = p.x - foes[i].body.x, ey = p.y - foes[i].body.y, m = Math.sqrt(ex * ex + ey * ey);
            if (m < 0.6 && m > 0.01) p = g.slide(p.x + ex / m * 0.02, p.y + ey / m * 0.02, 0.28);
        }
        b.move(p.x, p.y, yaw); b.play("anda");
    }
    function struck(way) {
        if (hero.busy === "dor" || hero.busy === "cai") return;
        if (dodge.safe()) { evaded = state.time + 850; return; }
        state.life = Math.max(0, state.life - 22); sfx(SOUND.hurt);
        var p = g.slide(hero.x + Math.cos(way * RAD) * 0.25, hero.y + Math.sin(way * RAD) * 0.25, RADIUS);
        hero.move(p.x, p.y); hero.busy = state.life > 0 ? "dor" : "cai"; hero.play(hero.busy, { restart: true, fade: 60 });
    }
    function tick(ms) {
        var dt = ms / 1000, i;
        state.time += ms; warning = "";
        if (hero.busy === "cai") { if (hero.elapsed() > 2300) { fadeTo(1, 0, 500); mode = "morte"; screenEnd(false); return; } }
        else walk(dt);
        if (mode !== "jogo") return;
        for (i = 0; i < foes.length; i++) hunt(foes[i], dt);
        mare.wake(hero);
        mare.aim(hero,!!(pad.aim && gun && !hero.busy && !dodge.active()));
        spin = (spin + 150 * dt) % 360;
        for (i = 0; i < props.length; i++) props[i].star.move(props[i].x, props[i].y, spin);
        if (flash && g.now > flash.until) { flash.remove(); flash = null; g.light(5, g.data.lights[5]); }
        frameRoom();
    }
    function begin(s) {
        if (!g) {
            title.close();
            g = C3D.open({ dir: S.appDir(), pack: "models", kb: 2688, x: X, y: Y, w: W, h: H, gain: 0.66 });
            mare = require("mare")(g);
        }
        state = s; dodge = require("movimento").createDodge();
        if (!state.tower) state.tower={seen:{}};
        mode = "jogo"; S.fillScreen(INK); g.fade(0); g.crop(H);
        enter(state.room, state.x, state.y, state.yaw); frameHud(true); fadeTo(0, 1, 500); lastTime = S.millis();
        if (!state.took.start) { state.took.start = 1; save(); say(["O farol apagou há três noites. A capitania mandou você, Dalva Reis, mecânica, descobrir por quê.", "O bote raspou em algo duro ao entrar no galpão. Não era pedra. Era sal."]); }
    }
    // Uma volta do laco. Devolve false para sair do app.
    function step() {
        input();
        var now = S.millis(), ms = clamp(now - lastTime, 1, 100);
        lastTime = now;
        if (mode === "jogo" && !message) movement.update(pad, g.data.views[g.current], ms);
        else movement.reset();
        if (mode === "titulo") {
            title.frame(ms,pad.tap);
            return titleInput();
        } else if (mode === "torre") {
            var result=desk.input(puzzle,pad);
            if (result===-1) resume();
            else if (result===2) { S.delay(260); resume(); award(puzzle.id); }
            else if (result===1) sfx(puzzle.error ? SOUND.no : puzzle.id==="pedido" ? [[830,puzzle.cursor ? 270 : 85]] : SOUND.ui);
        } else if (mode === "mapa") {
            if (pad.back || pad.hitBag || hit(793,515,183,54)) {
                if (mapFromBag) { mode="itens"; screenBag(); }
                else closeBag();
            } else if (pad.reset || hit(611,515,166,54)) { mode="pistas"; page=0; desk.notes(state,page); }
            else if (pad.tap || pad.dx || pad.dy || pad.hitAction) {
                var dest=desk.selectRoom(pad);
                if (dest) {
                    state.route = dest===state.route ? "" : dest;
                    updatePath(); sfx(SOUND.ui);
                }
                desk.map(state,objective(),path);
            }
            else S.delay(20);
        } else if (mode === "pistas") {
            if (pad.back || hit(144,511,220,54)) { mode="mapa"; desk.map(state,objective(),path); }
            else if (pad.dx || pad.hitAction || hit(402,511,220,54) || hit(660,511,220,54)) {
                page+=pad.dx || (hit(402,511,220,54) ? -1 : 1); desk.notes(state,page);
            } else S.delay(20);
        } else if (mode === "mecanismo") {
            puzzleInput();
        } else if (mode === "jogo") {
            if (message) { if (pad.tap || pad.hitAction) nextMessage(); if (mode === "jogo") { frameHud(false); g.frame(ms); } return true; }
            if (pad.hitQuit) { if (state.life > 0) save(); mode = "titulo"; screenTitle(); return true; }
            if (!state.practice && (pad.map || pad.reset) && !hero.busy && !dodge.active()) { openMap(false); return true; }
            if (pad.hitBag && !hero.busy && !dodge.active()) { menuView = g.current; sfx(SOUND.ui); mode = "itens"; screenBag(); return true; }
            tick(ms);
            if (mode === "jogo") { frameHud(false); if (!g.frame(ms)) throw new Error("O painel recusou o quadro 3D"); }
        } else if (mode === "bilhete") {
            if (pad.back || pad.hitBag || pad.hitAction || hit(388,520,248,54)) {
                mode = "itens"; screenBag();
            } else S.delay(20);
        } else if (mode === "itens") {
            var l = bagList(), i, row = bagStep(l.length);
            if (!state.practice && (pad.reset || hit(520,524,200,54))) {
                clearPreview();
                openMap(true); return true;
            }
            if (pad.dy && l.length) { bagAt = (bagAt + pad.dy + l.length) % l.length; screenBag(); }
            if (hit(300, 520, 200, 54) || pad.hitBag || pad.back) { closeBag(); return true; }
            if (l[bagAt] === "bilhete" && (pad.hitAction || hit(80,520,200,54) ||
                hit(532,110,432,382) || hit(80,110+bagAt*row,420,row-8))) {
                sfx(SOUND.ui); mode = "bilhete"; sheet("BILHETE DO ANSELMO"); letter(true); return true;
            }
            if (l[bagAt] === "cantil" && (hit(80, 520, 200, 54) || pad.hitAction) && state.life < 100) { state.life = 100; drop("cantil"); sfx(SOUND.drink); screenBag(); }
            for (i = 0; i < l.length; i++) if (hit(80, 110 + i * row, 420, row-8)) { bagAt = i; sfx(SOUND.ui); screenBag(); }
            if (bagItem) {
                orbit.update(fingers,ms);
                if (!g.frame(ms,BAG)) throw new Error("O painel recusou o item");
            } else S.delay(20);
        } else if (mode === "quadro") {
            if (pad.tap || pad.hitAction || pad.back) resume(); else S.delay(20);
        } else if (mode === "segredo") {
            var j, moved = pad.dx || pad.dy;
            dialAt = (dialAt + pad.dx + 3) % 3;
            if (pad.dy) dial[dialAt] = (dial[dialAt] + 10 - pad.dy) % 10;
            for (j = 0; j < 3; j++) { if (hit(332 + j * 130, 140, 100, 54)) { dial[j] = (dial[j] + 1) % 10; dialAt = j; moved = true; } if (hit(332 + j * 130, 330, 100, 54)) { dial[j] = (dial[j] + 9) % 10; dialAt = j; moved = true; } }
            if (moved) { sfx(SOUND.ui); screenDial(); }
            if (pad.back || hit(342, 470, 160, 54)) resume();
            else if (pad.hitAction || hit(522, 470, 160, 54)) {
                resume();
                if (lockId && dial.join("")===T.locks[lockId][1]) award(lockId);
                else if (!lockId && dial.join("") === "325") { state.opened = true; give("fusivel", 1); sfx(SOUND.take); save(); say(["Clique. A porta cede.", "Fusível de vidro, embrulhado em estopa."]); }
                else { sfx(SOUND.no); say(lockId ? "Não abriu. "+T.locks[lockId][2] : "Não abre. Alguém deve ter anotado o segredo."); }
            } else S.delay(20);
        } else if (pad.tap || pad.hitAction) {
            if (mode === "morte" && !state.practice && !state.visit) { var s = load() || fresh(); s.life = Math.max(60, s.life); begin(s); }
            else { mode = "titulo"; screenTitle(); }
        } else S.delay(20);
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
        mode = "titulo"; screenTitle(); since = S.millis();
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
})(System);
